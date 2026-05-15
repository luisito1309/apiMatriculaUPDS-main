<?php

namespace App\Http\Resources;

use Illuminate\Http\Resources\Json\JsonResource;

class MateriaResource extends BaseResource
{
    public function toArray($request)
    {
        return [
            'idMateria' => $this->entero($this->id),
            'nombreMateria' => $this->nombreMateria,
            'descripcion' => $this->descripcion,
            'estado' => $this->boolean($this->estado),

        ];
    }
}
