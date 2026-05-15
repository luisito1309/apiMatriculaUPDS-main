<?php

namespace App\Http\Resources;

use Illuminate\Http\Resources\Json\JsonResource;

class UsersResource extends BaseResource
{
    public function toArray($request)
    {
        return [
            'idUsuario' => $this->entero($this->id),
            'usuario' => $this->usuario,
            'nombreCompleto' => $this->nombreCompleto,
            'correo' => $this->correo,
            'puntajeGlobal' => $this->entero($this->puntajeGlobal),
            'estado' => $this->estado,
            'isOnline' => $this->boolean($this->isOnline),
            'perfilEstado' => $this->boolean($this->perfilEstado),

        ];
    }
}
