<?php

namespace App\Http\Controllers\Api;

use App\Http\Resources\IslaResource;
use App\Http\Resources\TipoActividadResource;
use App\Models\Isla;
use App\Models\TipoActividad;
use Illuminate\Http\Request;

class IslaController extends BaseController
{
    /**
     * Devuelve una lista de todos los tipos de actividades disponibles.
     *
     * @return \Illuminate\Http\JsonResponse
     */
    public function indexIsla()
    {
        return $this->handle(function () {
            $isla = Isla::all();

            return $this->success(
                'Mostrando Islas',
                IslaResource::collection($isla)
            );
        });
    }
    public function verImagenIsla($codigoIsla)
    {
        return $this->handle(function () use ($codigoIsla) {
            $fileName = $codigoIsla . '.png';
            $path = storage_path('app/public/image/islas/' . $fileName);

            if (!file_exists($path)) {
                return $this->responseNotFound('La imagen no existe.');
            }

            return response()->file($path, [
                'Content-Type' => 'image/png',
                'Content-Disposition' => 'inline; filename="' . $fileName . '"'
            ]);
        });
    }
}
