<?php

namespace App\Http\Resources;

use Illuminate\Http\Resources\Json\JsonResource;

class MisionResource extends BaseResource
{
    public function toArray($request)
    {
        return [
            'idMision' => $this->entero($this->id),
            'nombreMision' => $this->nombreMision,
            'puntajeMision' => $this->entero($this->puntajeMision),
            'estado' => $this->boolean($this->estado),

        ];
    }
}
