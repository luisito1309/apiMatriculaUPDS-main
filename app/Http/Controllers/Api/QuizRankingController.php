<?php

namespace App\Http\Controllers\Api;

use App\Enums\ParticipacionActividades\EstadoProceso;
use App\Events\Actividad\QuizIniciadoEvento;
use App\Events\Actividad\RankingActualizadoEvento;
use App\Http\Resources\QuizClasicoResource;
use App\Models\Actividad;
use App\Models\ParticipacionActividad;
use App\Models\Ranking;
use App\Models\RespuestaUsuario;
use Carbon\Carbon;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;

class QuizRankingController extends BaseController
{
    /**
     * Docente inicia el quiz ranking → dispara evento WebSocket.
     * POST /api/quiz-ranking/{codigoActividad}/iniciar-sala
     */
    public function iniciarSala(Request $request, string $codigoActividad)
    {
        return $this->handle(function () use ($codigoActividad) {
            $usuario = Auth::user();

            if (!$usuario->hasRole('Docente') && !$usuario->hasRole('Admin')) {
                return $this->error('Solo el docente puede iniciar el quiz.', 403);
            }

            $actividad = Actividad::where('codigoActividad', $codigoActividad)->firstOrFail();

            event(new QuizIniciadoEvento($actividad->id, 'ranking'));

            return $this->updated(['idActividad' => $actividad->id]);
        });
    }

    /**
     * Estudiante obtiene info del quiz SIN preguntas.
     * GET /api/quiz-ranking/{codigoActividad}
     */
    public function showQuizRanking(Request $request, string $codigoActividad)
    {
        return $this->handle(function () use ($request, $codigoActividad) {
            $usuario = $request->user();

            $actividad = Actividad::with(['tipoActividad', 'pregunta'])
                ->where('codigoActividad', $codigoActividad)
                ->firstOrFail();

            $intentosUsados = ParticipacionActividad::where('idActividad', $actividad->id)
                ->where('idUsuario', $usuario->id)
                ->where('estadoProceso', EstadoProceso::FINALIZADO)
                ->count();

            $intentosRestantes = $actividad->intentoMaximo - $intentosUsados;

            $participacionEnCurso = ParticipacionActividad::where('idActividad', $actividad->id)
                ->where('idUsuario', $usuario->id)
                ->where('estadoProceso', EstadoProceso::EN_EJECUCION)
                ->latest('fechaHoraInicio')
                ->first();

            $ultimaParticipacion = $intentosUsados > 0
                ? ParticipacionActividad::with('respuestaUsuario.pregunta')
                    ->where('idActividad', $actividad->id)
                    ->where('idUsuario', $usuario->id)
                    ->where('estadoProceso', EstadoProceso::FINALIZADO)
                    ->latest('fechaHoraInicio')
                    ->first()
                : null;

            return $this->item(
                new QuizClasicoResource(
                    $actividad,
                    $intentosUsados,
                    $intentosRestantes,
                    $ultimaParticipacion,
                    false,
                    $participacionEnCurso?->id
                )
            );
        });
    }

    /**
     * Estudiante inicia su participación → devuelve preguntas.
     * POST /api/quiz-ranking/{codigoActividad}/iniciar
     */
    public function iniciarQuiz(Request $request, string $codigoActividad)
    {
        return $this->handle(function () use ($request, $codigoActividad) {
            $usuario = $request->user();

            $actividad = Actividad::with([
                'pregunta' => fn($q) => $q->orderBy('orden')->with('opcion'),
            ])
                ->where('codigoActividad', $codigoActividad)
                ->firstOrFail();

            $intentosUsados = ParticipacionActividad::where('idActividad', $actividad->id)
                ->where('idUsuario', $usuario->id)
                ->where('estadoProceso', EstadoProceso::FINALIZADO)
                ->count();

            if ($intentosUsados >= $actividad->intentoMaximo) {
                return $this->error('Has agotado todos tus intentos.', 403);
            }

            // Reusar participación en curso si existe
            $participacion = ParticipacionActividad::where('idActividad', $actividad->id)
                ->where('idUsuario', $usuario->id)
                ->where('estadoProceso', EstadoProceso::EN_EJECUCION)
                ->first();

            if (!$participacion) {
                $participacion = ParticipacionActividad::create([
                    'idActividad' => $actividad->id,
                    'idUsuario' => $usuario->id,
                    'fechaHoraInicio' => Carbon::now(),
                    'numeroIntento' => $intentosUsados + 1,
                    'estadoProceso' => EstadoProceso::EN_EJECUCION,
                ]);
            }

            return $this->stored([
                'idParticipacionActividad' => $participacion->id,
                'quiz' => new QuizClasicoResource(
                    $actividad,
                    $intentosUsados + 1,
                    $actividad->intentoMaximo - ($intentosUsados + 1),
                    null,
                    true
                ),
            ]);
        });
    }

    /**
     * Estudiante responde una pregunta → actualiza ranking en tiempo real.
     * POST /api/quiz-ranking/{idParticipacion}/responder
     */
    public function responderPregunta(Request $request, int $idParticipacion)
    {
        return $this->handle(function () use ($request, $idParticipacion) {
            $usuario = $request->user();

            $data = $this->validateRequest($request->all(), [
                'idPregunta' => 'required|integer|exists:preguntas,id',
                'respuestaTexto' => 'required|string',
            ]);

            $participacion = ParticipacionActividad::with('actividad.pregunta.opcion')
                ->where('id', $idParticipacion)
                ->where('idUsuario', $usuario->id)
                ->firstOrFail();

            $estadoActual = $participacion->estadoProceso->value ?? $participacion->estadoProceso;
            if ($estadoActual !== EstadoProceso::EN_EJECUCION->value) {
                return $this->error('Esta participación ya fue finalizada.', 422);
            }

            // Verificar que no haya respondido ya esta pregunta
            $yaRespondio = RespuestaUsuario::where('idParticipacionActividad', $idParticipacion)
                ->where('idPregunta', $data['idPregunta'])
                ->exists();

            if ($yaRespondio) {
                return $this->error('Ya respondiste esta pregunta.', 422);
            }

            $pregunta = $participacion->actividad->pregunta->firstWhere('id', $data['idPregunta']);
            $esCorrecta = $this->evaluarRespuesta($pregunta, $data['respuestaTexto']);
            $puntaje = $esCorrecta ? $pregunta->puntaje : 0;
            $now = Carbon::now();

            RespuestaUsuario::create([
                'idPregunta' => $data['idPregunta'],
                'idParticipacionActividad' => $idParticipacion,
                'respuestaTexto' => $data['respuestaTexto'],
                'esCorrecta' => $esCorrecta,
                'puntaje' => $puntaje,
                'fechaHoraRespuesta' => $now,
            ]);

            // Recalcular puntaje total acumulado
            $puntajeAcumulado = RespuestaUsuario::where('idParticipacionActividad', $idParticipacion)
                ->sum('puntaje');

            // Actualizar nota parcial en participación
            $participacion->update(['puntajeActividad' => $puntajeAcumulado]);

            // Verificar si respondió todas las preguntas
            $totalPreguntas = $participacion->actividad->pregunta->count();
            $totalRespondidas = RespuestaUsuario::where('idParticipacionActividad', $idParticipacion)->count();
            $finalizado = $totalRespondidas >= $totalPreguntas;

            if ($finalizado) {
                $participacion->update([
                    'fechaHoraFinEntrega' => $now,
                    'estadoProceso' => EstadoProceso::FINALIZADO,
                ]);
            }

            // Actualizar Ranking
            $posicion = $this->calcularPosicion($participacion->actividad->id, $puntajeAcumulado);

            Ranking::updateOrCreate(
                [
                    'idActividad' => $participacion->actividad->id,
                    'idUsuario' => $usuario->id,
                ],
                [
                    'puntaje' => $puntajeAcumulado,
                    'posicion' => $posicion,
                ]
            );

            // Disparar evento con ranking actualizado
            $rankingActualizado = $this->buildRanking($participacion->actividad->id);
            event(new RankingActualizadoEvento($participacion->actividad->id, $rankingActualizado));

            return $this->stored([
                'esCorrecta' => $esCorrecta,
                'puntaje' => $puntaje,
                'puntajeAcumulado' => $puntajeAcumulado,
                'finalizado' => $finalizado,
            ]);
        });
    }

    // ─── PRIVADOS ─────────────────────────────────────────────────────────────

    private function calcularPosicion(int $idActividad, int $puntaje): int
    {
        return Ranking::where('idActividad', $idActividad)
            ->where('puntaje', '>', $puntaje)
            ->count() + 1;
    }

    private function buildRanking(int $idActividad): array
    {
        return Ranking::with('usuario:id,usuario,nombreCompleto')
            ->where('idActividad', $idActividad)
            ->orderBy('puntaje', 'desc')
            ->orderBy('updated_at', 'asc')
            ->take(20)
            ->get()
            ->map(fn($r) => [
                'posicion' => $r->posicion,
                'idUsuario' => $r->idUsuario,
                'usuario' => $r->usuario?->usuario,
                'nombreCompleto' => $r->usuario?->nombreCompleto,
                'puntaje' => $r->puntaje,
            ])
            ->values()
            ->toArray();
    }

    private function evaluarRespuesta($pregunta, string $respuestaTexto): bool
    {
        $tipo = $pregunta->tipoPregunta->value ?? $pregunta->tipoPregunta;

        if (in_array($tipo, ['verdadero_falso', 'opcion_multiple'])) {
            return $pregunta->opcion
                ->where('esCorrecta', true)
                ->pluck('textoOpcion')
                ->map(fn($t) => strtolower(trim($t)))
                ->contains(strtolower(trim($respuestaTexto)));
        }

        return strtolower(trim($pregunta->respuestaCorrectaTexto ?? ''))
            === strtolower(trim($respuestaTexto));
    }
}