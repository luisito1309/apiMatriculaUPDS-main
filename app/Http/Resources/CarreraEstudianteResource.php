<?php

namespace App\Http\Resources;

use Illuminate\Http\Resources\Json\JsonResource;

class CarreraEstudianteResource extends BaseResource
{
    public function toArray($request)
    {
        return [
            'idCarrera' => $this->entero($this->idCarrera),
            'idUsuario' => $this->entero($this->idUsuario),
            'fechaInscripcion' => $this->fecha($this->fechaInscripcion),
            'estado' => $this->boolean($this->estado),

        ];
    }
}
