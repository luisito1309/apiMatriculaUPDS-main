<?php

namespace App\Http\Controllers\Api;

use App\Enums\InscripcionMateria\Estado;
use App\Http\Resources\InscripcionMateriaDetalleResource;
use App\Http\Resources\InscripcionMateriaResource;
use App\Models\InscripcionMateria;
use App\Models\MateriaOfertada; // Importante añadir esta
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Auth;

class InscripcionMateriaController extends BaseController
{
     
    public function indexInscripcionMateria(Request $request)
    {
        return $this->handle(function () use ($request) {
            $user = $request->user();

            $query = MateriaOfertada::select([
                'id',
                'idMateria',
                'turno',
                'fechaInicio',
                'fechaFin',
                'codigoMateriaOfertada',
                'estado',
            ])
                ->with([
                    'materia:id,nombreMateria',
                    'inscripcionMateria' => function ($q) use ($user) {
                        $q->where('idUsuario', $user->id)
                            ->select('id', 'idMateriaOfertada', 'idUsuario', 'puntajeObtenido', 'estado');
                    },
                    'asignacionDocente:id,idMateriaOfertada,idUsuario,fechaInicio,fechaFin',
                    'asignacionDocente.usuario:id,usuario,nombreCompleto,correo',
                ])
                ->filter([
                    'search' => $request->search ?? null,
                    'estadoTexto' => $request->estadoTexto ?? null,
                ]);

            if (!$user->hasRole('Admin')) {

                if ($user->hasRole('Estudiante')) {

                    $query->whereHas('inscripcionMateria', function ($q) use ($user) {
                        $q->where('idUsuario', $user->id);
                    });
                } else {
                    // si no es admin ni docente → no ve nada
                    $query->whereRaw('1 = 0');
                }
            }
            $query->orderByDesc(
                InscripcionMateria::select('id')
                    ->whereColumn('idMateriaOfertada', 'materia_ofertadas.id')
                    ->where('idUsuario', $user->id)
                    ->orderByDesc('id')
                    ->limit(1)
            );

            $paginator = $query->paginate($request->per_page ?? 10);

            return $this->paginated(
                $paginator,
                InscripcionMateriaResource::class,
                'Lista de materias del estudiante'
            );
        });
    }

    public function info($codigoMateria)
    {
        return $this->handle(function () use ($codigoMateria) {
            $materia = MateriaOfertada::where('codigoMateriaOfertada', $codigoMateria)
                ->with('materia:id,nombreMateria')
                ->firstOrFail();

            return $this->item([
                'codigoMateriaOfertada' => $materia->codigoMateriaOfertada,
                'nombreMateria' => optional($materia->materia)->nombreMateria,
                'turno' => ucwords(str_replace('_', ' ', $materia->turno->value)),
                'fechaInicio' => $materia->fechaInicio?->format('d-m-Y'),
                'fechaFin' => $materia->fechaFin?->format('d-m-Y'),
                'capacidad' => $materia->capacidad,
            ]);
        });
    }

    // Estudiante se inscribe
    public function inscribir(Request $request, $codigoMateria)
    {
        return $this->handle(function () use ($codigoMateria) {
            $user = Auth::user();

            $materia = MateriaOfertada::where('codigoMateriaOfertada', $codigoMateria)
                ->firstOrFail();

            // Ya inscrito
            $yaInscrito = InscripcionMateria::where('idMateriaOfertada', $materia->id)
                ->where('idUsuario', $user->id)
                ->first();

            if ($yaInscrito) {
                return $this->error('Ya estás inscrito en esta materia.', 409);
            }

            // Capacidad llena (solo inscritos confirmados)
            $inscritos = InscripcionMateria::where('idMateriaOfertada', $materia->id)
                ->where('estado', Estado::INSCRITO)
                ->count();

            if ($inscritos >= $materia->capacidad) {
                return $this->error('La materia ha alcanzado su capacidad máxima.', 422);
            }

            $inscripcion = InscripcionMateria::create([
                'idMateriaOfertada' => $materia->id,
                'idUsuario' => $user->id,
                'puntajeObtenido' => 0,
                'estado' => Estado::EN_ESPERA,
            ]);

            return $this->stored([
                'idInscripcionMateria' => $inscripcion->id,
                'estado' => $inscripcion->estado->value,
                'mensaje' => 'Inscripción enviada. Espera la confirmación del docente.',
            ]);
        });
    }

    // Docente acepta la inscripción
    public function aceptar($idInscripcion)
    {
        return $this->handle(function () use ($idInscripcion) {
            $user = Auth::user();

            $inscripcion = InscripcionMateria::with('materiaOfertada')->findOrFail($idInscripcion);

            // Verificar que el usuario es docente de esa materia
            $esDocente = $inscripcion->materiaOfertada
                ->asignacionDocente()
                ->where('idUsuario', $user->id)
                ->exists();

            if (!$esDocente && !$user->hasRole('Admin')) {
                return $this->responseForbidden('No tienes permiso para aceptar esta inscripción.');
            }

            if ($inscripcion->estado !== Estado::EN_ESPERA) {
                return $this->error('Esta inscripción no está en espera.', 422);
            }

            $inscripcion->update(['estado' => Estado::INSCRITO]);

            return $this->updated([
                'idInscripcionMateria' => $inscripcion->id,
                'estado' => $inscripcion->estado->value,
            ]);
        });
    }

    /*

    // InscripcionMateriaController.php
    public function cambiarEstado(Request $request, $idInscripcion)
    {
        return $this->handle(function () use ($request, $idInscripcion) {
            $data = $this->validateRequest($request->all(), [
                'estado' => 'required|string|in:en_espera,inscrito',
            ]);

            $user = Auth::user();
            $inscripcion = InscripcionMateria::with('materiaOfertada')->findOrFail($idInscripcion);

            $esDocente = $inscripcion->materiaOfertada
                ->asignacionDocente()
                ->where('idUsuario', $user->id)
                ->exists();

            if (!$esDocente && !$user->hasRole('Admin')) {
                return $this->responseForbidden();
            }

            $inscripcion->update(['estado' => $data['estado']]);

            return $this->updated([
                'idInscripcionMateria' => $inscripcion->id,
                'estado' => $inscripcion->estado->value,
            ]);
        });
    }
*/

}


/*

  
    public function show(Request $request, $codigoMateria)
    {
        return $this->handle(function () use ($request, $codigoMateria) {
            $user = $request->user();

            $inscripcionMateria = InscripcionMateria::with([
                'estudiante',
                'materiaOfertada.turno',
                'materiaOfertada.materia',
            ])
                ->where('idUsuario', $user->id)
                ->whereHas('materiaOfertada', function ($q) use ($codigoMateria) {
                    $q->where('codigoMateria', $codigoMateria);
                })
                ->first();

            if (!$inscripcionMateria) {
                return $this->responseNotFound('No estás inscrito en esta materia o el código es inválido');
            }

            return $this->success(
                'Detalle de la materia obtenido correctamente',
                new InscripcionMateriaResource($inscripcionMateria)
            );
        });
    }
*/