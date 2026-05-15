<?php

namespace App\Http\Controllers\Api;

use App\Enums\InscripcionMateria\Estado;
use App\Http\Resources\ActividadResource;
use App\Http\Resources\MateriaOfertadaResource;
use App\Models\Actividad;
use App\Models\InscripcionMateria;
use App\Models\MateriaOfertada;
use Illuminate\Http\Request;
use Illuminate\Support\Str;

use App\Models\AsignacionDocente;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Validator;
use Illuminate\Support\Facades\DB;

class MateriaOfertadaController extends BaseController
{

    public function indexMateriaOfertada(Request $request)
    {
        return $this->handle(function () use ($request) {

            $user = Auth::user();

            $query = MateriaOfertada::select([
                'id',
                'idMateria',
                'codigoMateriaOfertada',
                'turno',
                'fechaInicio',
                'fechaFin',
                'capacidad',
                'estado',
            ])
                ->with([
                    'materia:id,nombreMateria',
                    'inscripcionMateria:id,idMateriaOfertada,idUsuario,puntajeObtenido,estado',
                    'inscripcionMateria.usuario:id,usuario,nombreCompleto',
                    'asignacionDocente:id,idMateriaOfertada,idUsuario,fechaInicio,fechaFin',
                    'asignacionDocente.usuario:id,usuario,nombreCompleto,correo',
                ])
                ->withCount([
                    'inscripcionMateria as total_participantes'
                ])
                ->filter([
                    'search' => $request->search ?? null,
                    //'estadoTexto' => $request->estadoTexto ?? null,
                ]);


            // 🔥 CONTROL DE ACCESO
            if (!$user->hasRole('Admin')) {

                if ($user->hasRole('Docente')) {

                    $query->whereHas('asignacionDocente', function ($q) use ($user) {
                        $q->where('idUsuario', $user->id);
                    });
                } else {
                    // si no es admin ni docente → no ve nada
                    $query->whereRaw('1 = 0');
                }
            }

            $query->orderBy('id', 'desc');

            $paginator = $query->paginate($request->per_page ?? 10);

            return $this->paginated(
                $paginator,
                MateriaOfertadaResource::class,
                'Lista de materias habilitadas'
            );
        });
    }
    

    public function storeMateriaOfertada(Request $request)
    {
        return $this->handle(function () use ($request) {
            $data = $this->validateRequest($request->all(), [
                'idMateria' => 'required|integer|exists:materias,id',
                'idPeriodo' => 'required|integer|exists:periodo_academicos,id',
                'gestion' => 'required|string|max:10',
                'turno' => 'required|string|in:mañana,medio_dia,tarde,noche',
                'fechaInicio' => 'required|date|after_or_equal:today', // ✅ no menor al día actual
                'fechaFin' => 'required|date|after:fechaInicio',
                'capacidad' => 'required|integer|min:1',
                'estado' => 'boolean',
            ]);

            $user = Auth::user();

            $materia = MateriaOfertada::create($data);

            // ✅ Crear asignación docente automática
            AsignacionDocente::create([
                'idMateriaOfertada' => $materia->id,
                'idUsuario' => $user->id,
                'fechaInicio' => now()->toDateString(),
                'fechaFin' => null,
            ]);

            return $this->stored([
                'idMateriaOfertada' => $materia->id,
                'codigoMateriaOfertada' => $materia->codigoMateriaOfertada,
                'gestion' => $materia->gestion,
                'turno' => $materia->turno->value,
                'fechaInicio' => $materia->fechaInicio,
                'fechaFin' => $materia->fechaFin,
                'capacidad' => $materia->capacidad,
                'estado' => $materia->estado,
            ]);
        });
    }
}

