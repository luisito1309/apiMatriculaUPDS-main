<?php

namespace App\Http\Resources\MateriaOfertada;

use App\Http\Resources\BaseResource;

class PeriodoSimpleResource extends BaseResource
{
    public function toArray($request): array
    {
        return [
            'id' => $this->entero('id'),
            'nombrePeriodo' => $this->string('nombrePeriodo'),
            'mes' => $this->enum('mes'),
            'sistema' => $this->enum('sistema'),
            'temporada' => $this->enum('temporada'),
        ];
    }
}