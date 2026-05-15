<?php

namespace App\Http\Controllers\Api;

use App\Http\Resources\TipoActividadResource;
use App\Models\TipoActividad;
use Illuminate\Http\Request;

class TipoActividadesController extends BaseController
{
    /**
     * Devuelve una lista de todos los tipos de actividades disponibles.
     *
     * @return \Illuminate\Http\JsonResponse
     */
    public function indexTipoActividad()
    {
        return $this->handle(function () {
            $tipos = TipoActividad::all();
            
            return $this->success(
                'Tipos de actividades recuperados',
                TipoActividadResource::collection($tipos)
            );
        });
    }
}
