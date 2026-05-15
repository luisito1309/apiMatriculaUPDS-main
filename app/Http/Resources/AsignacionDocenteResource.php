<?php

namespace App\Http\Resources;

use Illuminate\Http\Resources\Json\JsonResource;

class AsignacionDocenteResource extends BaseResource
{
    public function toArray($request)
    {
        return [

            'id' => $this->entero($this->id),
            'idUsuario' => $this->entero($this->idUsuario),
            'usuarioDocente' => $this->usuario->usuario ?? null, // Ajusta 'name' según tu tabla users
            'nombreCompleto' => $this->usuario->nombreCompleto ?? null,
            'correo' => $this->usuario->correo ?? null,
           
            'fechaInicio' => $this->soloFecha($this->fechaInicio),
            'fechaFin' => $this->soloFecha($this->fechaFin),
        ];
    }
}
