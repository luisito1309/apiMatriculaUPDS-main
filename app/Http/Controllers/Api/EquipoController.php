<?php

namespace App\Http\Controllers\Api;

use App\Enums\Equipo\Estado as EstadoEquipo;
use App\Enums\ParticipacionActividades\EstadoProceso;
use App\Events\Actividad\EquiposCreadosEvento;
use App\Http\Resources\EquipoResource;
use App\Http\Resources\IslaEquipoResource;
use App\Models\Actividad;
use App\Models\Equipo;
use App\Models\EquipoUsuario;
use App\Models\Isla;
use App\Models\ParticipacionActividad;
use App\Models\SalaUsuario;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\DB;
use Illuminate\Http\Exceptions\HttpResponseException;

class EquipoController extends BaseController
{
    public function indexEquipo($codigoActividad)
    {
        return $this->handle(function () use ($codigoActividad) {
            $actividad = Actividad::where('codigoActividad', $codigoActividad)->firstOrFail();

            $equipos = Equipo::where('idActividad', $actividad->id)
                ->with([
                    'isla:id,nombreIsla,codigoIsla',
                    'equipoUsuario.usuario:id,usuario,nombreCompleto',
                ])
                ->get();

            return $this->success('Lista de equipos', [
                'codigoActividad' => $codigoActividad,
                'totalEquipos' => $equipos->count(),
                'equipos' => EquipoResource::collection($equipos),
            ]);
        });
    }
    public function islasEquipo($codigoActividad)
    {
        return $this->handle(function () use ($codigoActividad) {
            $actividad = Actividad::where('codigoActividad', $codigoActividad)->firstOrFail();

            $equipos = Equipo::where('idActividad', $actividad->id)
                ->with([
                    'grupo:id,numeroGrupo,posicionX,posicionY',
                    'isla:id,nombreIsla,codigoIsla',
                    'jugadorPartida.actividadEstudiante.estudiante:id,usuario,nombreCompleto',
                    'jugadorPartida.jugadorCarta:id,idJugadorPartida,idCarta',
                    'jugadorPartida.jugadorCarta.carta:id,nombreCarta,codigoCarta',
                ])
                ->get();

            return $this->success('Lista de islas de equipos', [
                'codigoActividad' => $codigoActividad,
                'totalEquipos' => $equipos->count(),
                'vidaMaxima' => $equipos->count() * 1000,
                'equipos' => IslaEquipoResource::collection($equipos),
            ]);
        });
    }

    public function storeEquipo($codigoActividad)
    {
        return $this->handle(function () use ($codigoActividad) {

            $resultado = null; // 👈 variable compartida

            DB::transaction(function () use ($codigoActividad, &$resultado) {

                $actividad = Actividad::where('codigoActividad', $codigoActividad)->firstOrFail();
                $idActividad = $actividad->id;

                $totalEstudiantes = SalaUsuario::where('idActividad', $idActividad)
                    ->distinct('idUsuario')
                    ->count('idUsuario');

                if ($totalEstudiantes < 20) {
                    throw new HttpResponseException(
                        $this->error("No se pueden crear equipos. Se requieren mínimo 20 estudiantes. Actualmente hay {$totalEstudiantes}.")
                    );
                }

                $cantidadEquipos = match (true) {
                    $totalEstudiantes > 40 => 6,
                    $totalEstudiantes >= 30 => 5,
                    default => 4,
                };

                if (Equipo::where('idActividad', $idActividad)->exists()) {
                    // ✅ Después — lanza HttpResponseException que handle() re-lanza sin capturar
                    throw new HttpResponseException(
                        $this->error('Ya existen equipos creados para esta actividad.')
                    );
                }

                $islas = Isla::where('estado', true)->take($cantidadEquipos)->get();

                if ($islas->count() < $cantidadEquipos) {
                    throw new HttpResponseException(
                        $this->error("No hay suficientes islas activas. Se necesitan {$cantidadEquipos} y hay {$islas->count()}.")
                    );
                }

                $vidaEquipo = match ($cantidadEquipos) {
                    6 => 6000,
                    5 => 5000,
                    default => 4000,
                };

                $equiposCreados = collect();

                foreach ($islas as $index => $isla) {
                    $equipo = Equipo::create([
                        'idActividad' => $idActividad,
                        'idIsla' => $isla->id,
                        'nombreEquipo' => 'Equipo ' . ($index + 1),
                        'vidaEquipo' => $vidaEquipo,
                        'elixir' => 0,
                        'posicion' => $index + 1,
                        'estado' => EstadoEquipo::ACTIVO,
                    ]);
                    $equiposCreados->push($equipo);
                }

                $idUsuarios = SalaUsuario::where('idActividad', $idActividad)
                    ->distinct('idUsuario')
                    ->pluck('idUsuario')
                    ->shuffle();

                $participaciones = $idUsuarios->map(
                    fn($idUsuario) =>
                    ParticipacionActividad::firstOrCreate(
                        ['idActividad' => $idActividad, 'idUsuario' => $idUsuario],
                        [
                            'estadoProceso' => EstadoProceso::EN_EJECUCION,
                            'numeroIntento' => 1,
                            'fechaHoraInicio' => now(),
                        ]
                    )
                );

                $lideres = $participaciones->take($cantidadEquipos);
                $jugadores = $participaciones->slice($cantidadEquipos)->values();

                $equipoUsuariosData = collect();

                foreach ($lideres as $index => $participacion) {
                    $equipoUsuariosData->push([
                        'idEquipo' => $equiposCreados[$index]->id,
                        'idUsuario' => $participacion->idUsuario,
                        'esLider' => true,
                        'numeroIntento' => 1,
                        'created_at' => now(),
                        'updated_at' => now(),
                    ]);
                }

                foreach ($jugadores as $index => $participacion) {
                    $equipoUsuariosData->push([
                        'idEquipo' => $equiposCreados[$index % $cantidadEquipos]->id,
                        'idUsuario' => $participacion->idUsuario,
                        'esLider' => false,
                        'numeroIntento' => 1,
                        'created_at' => now(),
                        'updated_at' => now(),
                    ]);
                }

                EquipoUsuario::insert($equipoUsuariosData->toArray());

                $equiposCreados->each(fn($e) => $e->load(['isla', 'equipoUsuario.usuario']));

                $equiposMapeados = $equiposCreados->map(fn($e) => [
                    'id' => $e->id,
                    'nombreEquipo' => $e->nombreEquipo,
                    'codigoEquipo' => $e->codigoEquipo,
                    'vidaEquipo' => $e->vidaEquipo,
                    'isla' => [
                        'id' => $e->isla->id,
                        'nombreIsla' => $e->isla->nombreIsla,
                        'codigoIsla' => $e->isla->codigoIsla,
                    ],
                    'lider' => $e->equipoUsuario->firstWhere('esLider', true)?->usuario?->only(['id', 'usuario', 'nombreCompleto']),
                    'totalMiembros' => $e->equipoUsuario->count(),
                ])->toArray();

                // ✅ Guardamos resultado para usar fuera de la transacción
                $resultado = [
                    'idActividad' => $idActividad,
                    'cantidadEquipos' => $cantidadEquipos,
                    'equiposMapeados' => $equiposMapeados,
                    'codigoActividad' => $codigoActividad,
                    'totalEstudiantes' => $totalEstudiantes,
                ];
            });

            // ✅ Evento FUERA de la transacción — BD ya commiteada
            event(new EquiposCreadosEvento(
                $resultado['idActividad'],
                $resultado['cantidadEquipos'],
                $resultado['equiposMapeados']
            ));

            return $this->responseCreated('Equipos creados y estudiantes distribuidos correctamente.', [
                'codigoActividad' => $resultado['codigoActividad'],
                'totalEstudiantes' => $resultado['totalEstudiantes'],
                'cantidadEquipos' => $resultado['cantidadEquipos'],
                'equipos' => $resultado['equiposMapeados'],
            ]);
        });
    }

    public function configurarEquipo(Request $request, string $codigoEquipo)
    {
        return $this->handle(function () use ($request, $codigoEquipo) {
            $request->validate([
                'nombre' => 'sometimes|string|max:50',
                'idIsla' => 'sometimes|integer|exists:islas,id',
            ]);

            $equipo = Equipo::where('codigoEquipo', $codigoEquipo)->firstOrFail();

            // ✅ Verificar líder: jugadorPartida → actividadEstudiante → idUsuario
            $usuario = Auth::user();
            $esLider = $equipo->jugadorPartida()
                ->where('rolJugador', 'lider')
                ->whereHas('actividadEstudiante', function ($q) use ($usuario) {
                    $q->where('idUsuario', $usuario->id);
                })
                ->exists();

            if (!$esLider) {
                return $this->error('No tienes permiso para modificar este equipo', 403);
            }

            if ($request->has('nombre')) {
                $equipo->nombreEquipo = $request->nombre;
            }

            if ($request->has('idIsla')) {
                $equipo->idIsla = $request->idIsla;
            }

            $equipo->save();

            return $this->success(
                'Equipo actualizado',
                new EquipoResource($equipo->load('isla', 'jugadorPartida.actividadEstudiante.estudiante'))
            );
        });
    }
}
