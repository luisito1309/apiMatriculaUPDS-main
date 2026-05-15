<?php

namespace App\Http\Resources;
 

class MateriaSimpleResource extends BaseResource
{
    public function toArray($request)
    {
        return [
            'idMateria' => $this->entero($this->id),
            'nombreMateria' => $this->nombreMateria, 

        ];
    }
}