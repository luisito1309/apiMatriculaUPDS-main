<?php

namespace App\Http\Resources\Minijuego;

use App\Http\Resources\BaseResource;

class MinijuegoUsuarioResource extends BaseResource
{
    public function toArray($request): array
    {
        return [
            'idMinijuegoUsuario' => $this->entero($this->idMinijuegoUsuario),
            'idMinijuego' => $this->entero($this->idMinijuego),
            'idActividad' => $this->entero($this->idActividad),
            'idUsuario' => $this->entero($this->idUsuario),
            'puntaje' => $this->entero($this->puntaje),
            'isCompletado' => $this->boolean($this->isCompletado),
            'fechaHoraInicio' => $this->fechaHora($this->fechaHoraInicio),
            'fechaHoraFin' => $this->fechaHora($this->fechaHoraFin),
        ];
    }
}