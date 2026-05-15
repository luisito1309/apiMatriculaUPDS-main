<?php

namespace App\Http\Resources;

use Illuminate\Http\Resources\Json\JsonResource;

class FacultadResource extends BaseResource
{
    public function toArray($request)
    {
        return [
            'idFacultad' => $this->entero($this->id),
            'nombreFacultad' => $this->nombreFacultad,
            'estado' => $this->boolean($this->estado),

        ];
    }
}
