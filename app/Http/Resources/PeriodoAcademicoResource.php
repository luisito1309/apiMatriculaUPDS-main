<?php

namespace App\Http\Resources;

use Illuminate\Http\Resources\Json\JsonResource;

class PeriodoAcademicoResource extends BaseResource
{
    public function toArray($request)
    {
        return [
            'idPeriodoAcademico' => $this->entero($this->id),
            'nombrePeriodo' => $this->nombrePeriodo,
            'mes' => $this->mes,
            'sistema' => $this->sistema,
            'temporada' => $this->temporada,
            'estado' => $this->boolean($this->estado),

        ];
    }
}
