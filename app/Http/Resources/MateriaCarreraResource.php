<?php

namespace App\Http\Resources;

use Illuminate\Http\Resources\Json\JsonResource;

class MateriaCarreraResource extends BaseResource
{
    public function toArray($request)
    {
        return [
            'idCarrera' => $this->entero($this->idCarrera),
            'idMateria' => $this->entero($this->idMateria),


        ];
    }
}
