<?php

namespace App\Http\Controllers\Api;

use App\Enums\ParticipacionActividades\EstadoProceso;
use App\Http\Controllers\Api\BaseController;
use App\Http\Resources\QuizClasicoResource;
use App\Models\Actividad;
use App\Models\ParticipacionActividad;
use App\Models\RespuestaUsuario;
use Carbon\Carbon;
use Illuminate\Http\Request;

class QuizClasicoController extends BaseController
{
    /**
     * Pantalla de inicio: info de la actividad SIN preguntas.
     * GET /api/quiz-clasico/{codigoActividad}
     */
    public function showQuizClasico(Request $request, string $codigoActividad)
    {
        return $this->handle(function () use ($request, $codigoActividad) {
            $usuario = $request->user();

            $actividad = Actividad::with(['tipoActividad', 'pregunta'])
                ->where('codigoActividad', $codigoActividad)
                ->firstOrFail();

            // Todas las participaciones completadas del usuario
            $todasParticipaciones = ParticipacionActividad::where('idActividad', $actividad->id)
                ->where('idUsuario', $usuario->id)
                ->whereNotNull('fechaHoraFinEntrega')
                ->orderBy('numeroIntento')
                ->get();

            $intentosUsados = $todasParticipaciones->count();
            $intentosRestantes = $actividad->intentoMaximo - $intentosUsados;

            $ultimaParticipacion = $todasParticipaciones->last();

            // Participación en curso (sin fechaHoraFinEntrega)
            $participacionEnCurso = ParticipacionActividad::where('idActividad', $actividad->id)
                ->where('idUsuario', $usuario->id)
                ->whereNull('fechaHoraFinEntrega')
                ->latest()
                ->first();

            return $this->item(
                new QuizClasicoResource(
                    $actividad,
                    $intentosUsados,
                    $intentosRestantes,
                    $ultimaParticipacion,
                    false,
                    $participacionEnCurso?->id,
                    $todasParticipaciones   // ← NUEVO
                )
            );
        });
    }
    
    /**
     * Iniciar quiz: crea participación y devuelve preguntas.
     * POST /api/quiz-clasico/{codigoActividad}/iniciar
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

            $intentosUsados = $this->contarIntentos($actividad->id, $usuario->id);

            if ($intentosUsados >= $actividad->intentoMaximo) {
                return $this->error('Has agotado todos tus intentos para esta actividad.', 403);
            }

            $participacion = ParticipacionActividad::create([
                'idActividad' => $actividad->id,
                'idUsuario' => $usuario->id,
                'fechaHoraInicio' => Carbon::now(),
                'numeroIntento' => $intentosUsados + 1,
                'estadoProceso' => EstadoProceso::EN_EJECUCION,
            ]);

            $intentosRestantes = $actividad->intentoMaximo - ($intentosUsados + 1);

            return $this->stored([
                'idParticipacionActividad' => $participacion->id,
                'quiz' => new QuizClasicoResource(
                    $actividad,
                    $intentosUsados + 1,
                    $intentosRestantes,
                    null,
                    true
                ),
            ]);
        });
    }

    /**
     * Entregar respuestas al finalizar.
     * POST /api/quiz-clasico/{idParticipacion}/entregar
     */
    public function entregarQuiz(Request $request, int $idParticipacion)
    {
        return $this->handle(function () use ($request, $idParticipacion) {
            $usuario = $request->user();

            $data = $this->validateRequest($request->all(), [
                'respuestas' => 'required|array|min:1',
                'respuestas.*.idPregunta' => 'required|integer|exists:preguntas,id',
                'respuestas.*.respuestaTexto' => 'required|string',
            ]);

            $participacion = ParticipacionActividad::with('actividad.pregunta.opcion')
                ->where('id', $idParticipacion)
                ->where('idUsuario', $usuario->id)
                ->firstOrFail();

            $estadoActual = $participacion->estadoProceso->value ?? $participacion->estadoProceso;
            if ($estadoActual !== EstadoProceso::EN_EJECUCION->value) {
                return $this->error('Esta participación ya fue entregada.', 422);
            }

            $preguntas = $participacion->actividad->pregunta->keyBy('id');
            $puntajeTotal = 0;
            $inserts = [];

            foreach ($data['respuestas'] as $respuesta) {
                $pregunta = $preguntas->get($respuesta['idPregunta']);
                if (!$pregunta)
                    continue;

                $esCorrecta = $this->evaluarRespuesta($pregunta, $respuesta['respuestaTexto']);
                $puntaje = $esCorrecta ? $pregunta->puntaje : 0;
                $puntajeTotal += $puntaje;

                $inserts[] = [
                    'idPregunta' => $pregunta->id,
                    'idParticipacionActividad' => $idParticipacion,
                    'respuestaTexto' => $respuesta['respuestaTexto'],
                    'esCorrecta' => $esCorrecta,
                    'puntaje' => $puntaje,
                    'fechaHoraRespuesta' => Carbon::now(),
                    'created_at' => Carbon::now(),  
                    'updated_at' => Carbon::now(),
                ];
            }

            RespuestaUsuario::insert($inserts);

            $participacion->update([
                'fechaHoraFinEntrega' => Carbon::now(),
                'puntajeActividad' => $puntajeTotal,
                'estadoProceso' => EstadoProceso::FINALIZADO,
            ]);

            return $this->updated([
                'puntajeActividad' => $puntajeTotal,
                'puntajeMaximo' => $participacion->actividad->puntajeActividad,
            ]);
        });
    }

    // ─── PRIVADOS ─────────────────────────────────────────────────────────────

    private function contarIntentos(int $idActividad, int $idUsuario): int
    {
        return ParticipacionActividad::where('idActividad', $idActividad)
            ->where('idUsuario', $idUsuario)
            ->where('estadoProceso', EstadoProceso::FINALIZADO)  // ← solo finalizadas
            ->count();
    }

    private function ultimaParticipacion(int $idActividad, int $idUsuario)
    {
        return ParticipacionActividad::with('respuestaUsuario.pregunta')
            ->where('idActividad', $idActividad)
            ->where('idUsuario', $idUsuario)
            ->latest('fechaHoraInicio')
            ->first();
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

        // ── emparejar3D ───────────────────────────────────────────────────────
        if ($tipo === 'emparejar3D') {
            // Parsear "pinId:opcion,pinId:opcion" → [pinId => opcion]
            $respuestasPorPin = collect(explode(',', $respuestaTexto))
                ->mapWithKeys(function ($par) {
                    [$pinId, $opcion] = array_pad(explode(':', $par, 2), 2, '');
                    return [trim($pinId) => strtolower(trim($opcion))];
                });

            // Opciones correctas agrupadas por idPin
            $correctasPorPin = $pregunta->opcion
                ->where('esCorrecta', true)
                ->groupBy('idPin')
                ->map(fn($ops) => strtolower(trim($ops->first()->textoOpcion)));

            // Verificar que TODOS los pines tienen la respuesta correcta
            foreach ($correctasPorPin as $pinId => $textoCorrecto) {
                $respuestaDada = $respuestasPorPin->get((string) $pinId, '');
                if ($respuestaDada !== $textoCorrecto) {
                    return false;
                }
            }

            return true;
        }
        // ─────────────────────────────────────────────────────────────────────

        return strtolower(trim($pregunta->respuestaCorrectaTexto ?? ''))
            === strtolower(trim($respuestaTexto));
    }

    
}