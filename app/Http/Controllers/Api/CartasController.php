<?php

namespace App\Http\Controllers\Api;

use App\Http\Resources\CartaResource;
use App\Http\Resources\IslaResource;
use App\Http\Resources\TipoActividadResource;
use App\Models\Carta;
use App\Models\Isla;
use App\Models\TipoActividad;
use Illuminate\Http\Request;

class CartasController extends BaseController
{
    /**
     * Devuelve una lista de todos los tipos de actividades disponibles.
     *
     * @return \Illuminate\Http\JsonResponse
     */
    public function indexCarta()
    {
        return $this->handle(function () {
            $carta = Carta::all();

            return $this->success(
                'Mostrando Cartas',
                CartaResource::collection($carta)
            );
        });
    }
}
