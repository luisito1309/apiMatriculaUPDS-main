<?php

namespace App\Http\Controllers\Api;

use App\Http\Resources\FacultadResource;
use App\Models\Facultad;
use Illuminate\Http\Request;

class FacultadController extends BaseController
{
    /**
     * Listar todas las facultades.
     */
    public function indexFacultades()
    {
        return $this->handle(function () {
            $facultad = Facultad::all();

            return $this->success(
                'Mostrando facultades',
                FacultadResource::collection($facultad)
            );
        });
    }
 
}
