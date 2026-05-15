<?php

namespace App\Http\Controllers\Api;

use App\Http\Resources\MinijuegoResource;
use App\Http\Resources\TipoActividadResource;
use App\Models\Actividad;
use App\Models\Minijuego;
use App\Models\TipoActividad;
use Illuminate\Http\Request;

class MinijuegoController extends BaseController
{
     
    public function indexMinijuego()
    {
        return $this->handle(function () {
            $minijuego = Minijuego::all();

            return $this->success(
                'Minijuego Disponibles',
                MinijuegoResource::collection($minijuego)
            );
        });
    }
    public function minijuegoInfo(string $codigoActividad)
    {
        return $this->handle(function () use ($codigoActividad) {

            $actividad = Actividad::with('minijuego')
                ->where('codigoActividad', $codigoActividad)
                ->firstOrFail();

            if (is_null($actividad->idMinijuego)) {
                return $this->error('Esta actividad no tiene un minijuego asignado', 422);
            }

            return $this->item(
                new MinijuegoResource($actividad->minijuego),
                'Información del minijuego obtenida'
            );
        });
    }
}
