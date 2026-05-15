<?php

namespace App\Http\Resources;

use Illuminate\Http\Resources\Json\JsonResource;

class MinijuegoResource extends BaseResource
{
    public function toArray($request)
    {
        return [
            'id' => $this->entero($this->id),
            'nombreMinijuego' => $this->nombreMinijuego,
            'estado' => $this->boolean($this->estado),
        ];
    }
}
