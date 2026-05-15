<?php

namespace App\Http\Controllers\Api;

use App\Events\RespuestaRecibida;
use App\Models\Actividad;
use App\Models\ParticipacionActividad;
use App\Models\Opcion;
use App\Models\Pregunta;
use App\Models\Respuesta;
use Illuminate\Http\Request;
use Illuminate\Support\Carbon;

class RespuestasController extends BaseController
{
    /**
     * Guardar respuesta del estudiante y broadcast al docente si es necesario.
     */
    public function guardar(Request $request)
    {
        return $this->handle(function () use ($request) {
            $user = auth()->user();

            $validated = $this->validateRequest($request->all(), [
                'idPregunta' => 'required|exists:preguntas,id',
                'idOpcion' => 'nullable|exists:opciones,id',
                'idParticipacionActividad' => 'required|exists:actividad_estudiantes,id',
                'respuestaTexto' => 'nullable|string',
            ]);

            $participacionActividad = ParticipacionActividad::findOrFail($validated['idParticipacionActividad']);

            if ($participacionActividad->idUsuario != $user->id) {
                return $this->error('No tiene permisos para guardar esta respuesta', 403);
            }

            // Verificar si ya respondió a esta pregunta
            if (Respuesta::where('idPregunta', $validated['idPregunta'])->where('idParticipacionActividad', $participacionActividad->id)->exists()) {
                return $this->error('Ya respondió esta pregunta', 400);
            }

            $pregunta = Pregunta::with('opciones')->findOrFail($validated['idPregunta']);
            
            $esCorrecta = false;
            $puntajeObtenido = 0;
            $textoOpcion = null;

            if (in_array($pregunta->tipoPregunta, ['opcion_multiple', 'verdadero_falso'])) {
                if ($validated['idOpcion']) {
                    $opcion = $pregunta->opciones->where('id', $validated['idOpcion'])->first();
                    if ($opcion) {
                        $esCorrecta = (bool) $opcion->esCorrecta;
                        $puntajeObtenido = $esCorrecta ? $pregunta->puntaje : 0;
                        $textoOpcion = $opcion->textoOpcion;
                        
                        // Determinar letra (A, B, C...) si hay orden
                        if ($pregunta->tipoPregunta === 'opcion_multiple') {
                             $index = $pregunta->opciones->values()->search(fn($o) => $o->id == $opcion->id);
                             $textoOpcion = chr(65 + $index); // A, B, C...
                        } else {
                             $textoOpcion = strtoupper(substr($opcion->textoOpcion, 0, 1)); // V o F
                        }
                    }
                }
            } else {
                // Abierta / Agregada
                $textoOpcion = $validated['respuestaTexto'] ?? '';
            }

            $respuesta = Respuesta::create([
                'idPregunta' => $validated['idPregunta'],
                'idParticipacionActividad' => $participacionActividad->id,
                'idOpcion' => $validated['idOpcion'] ?? null,
                'respuestaTexto' => $validated['respuestaTexto'] ?? null,
                'esCorrecta' => $esCorrecta,
                'puntaje' => $puntajeObtenido,
                'fechaHoraRespuesta' => now()
            ]);

            // BroadCast para el docente (Ranking Panel)
            event(new RespuestaRecibida(
                $participacionActividad->idActividad,
                $pregunta->id,
                $esCorrecta,
                $textoOpcion,
                $user->id
            ));

            return $this->stored($respuesta, 'Respuesta guardada correctamente');
        });
    }

    /**
     * Finalizar el quiz para el estudiante.
     */
    public function finalizar(Request $request)
    {
        return $this->handle(function () use ($request) {
            $user = auth()->user();
            $validated = $this->validateRequest($request->all(), [
                'idParticipacionActividad' => 'required|exists:actividad_estudiantes,id',
            ]);

            $participacionActividad = ParticipacionActividad::with(['respuestas', 'actividad.preguntas'])
                ->findOrFail($validated['idParticipacionActividad']);

            if ($participacionActividad->idUsuario != $user->id) {
                return $this->error('No tiene permisos', 403);
            }

            if ($participacionActividad->estado) {
                return $this->error('El quiz ya fue finalizado', 400);
            }

            $actividad = $participacionActividad->actividad;
            $puntajeMaximo = $actividad->preguntas->sum('puntaje');
            $puntajeObtenido = $participacionActividad->respuestas->sum('puntaje');

            $notaPorcentaje = $puntajeMaximo > 0 ? ($puntajeObtenido / $puntajeMaximo) * 100 : 0;
            $notaFinal = ($notaPorcentaje * ($actividad-> puntajeActividad ?? 0)) / 100;

            $participacionActividad->update([
                'puntajeActividad' => round($notaFinal, 2),
                'estado' => true,
                'fechaHoraFinEntrega' => now()
            ]);

            // Lógica de racha si es actividad global (sin materia)
            if (is_null($actividad->idMateriaOfertada)) {
                $hoy = Carbon::today();
                $yaRacha = ParticipacionActividad::where('idUsuario', $user->id)
                    ->where('cuentaParaRacha', true)
                    ->whereDate('fechaRacha', $hoy)
                    ->where('id', '!=', $participacionActividad->id)
                    ->exists();

                if (!$yaRacha) {
                    $participacionActividad->update([
                        'cuentaParaRacha' => true,
                        'fechaRacha' => $hoy
                    ]);
                    // Aquí se llamaría al RachaController si está puerto
                }
            }

            return $this->success('Quiz finalizado correctamente', [
                'notaFinal' => round($notaFinal, 2),
                'puntajeObtenido' => $puntajeObtenido,
                'puntajeMaximo' => $puntajeMaximo,
            ]);
        });
    }

    /**
     * Obtener respuestas de un estudiante en una actividad.
     */
    public function obtenerRespuestasEstudiante($idParticipacionActividad)
    {
        return $this->handle(function () use ($idParticipacionActividad) {
            $user = auth()->user();
            $ae = ParticipacionActividad::findOrFail($idParticipacionActividad);

            $esPropio = $ae->idUsuario == $user->id;
            $esDocente = $user->hasRole('Docente');

            if (!$esPropio && !$esDocente) {
                return $this->error('No tiene permisos', 403);
            }

            $respuestas = Respuesta::where('idParticipacionActividad', $idParticipacionActividad)
                ->with(['pregunta', 'opcion'])
                ->get()
                ->map(fn($r) => [
                    'id' => $r->id,
                    'pregunta' => $r->pregunta->enunciado,
                    'respuesta' => $r->opcion->textoOpcion ?? $r->respuestaTexto,
                    'esCorrecta' => (bool)$r->esCorrecta,
                    'puntaje' => $r->puntaje,
                ]);

            return $this->collection($respuestas);
        });
    }
}
