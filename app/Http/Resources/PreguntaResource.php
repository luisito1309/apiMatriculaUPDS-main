<?php

namespace App\Http\Resources;

use Carbon\Carbon;
use Illuminate\Http\Resources\Json\JsonResource;

class PreguntaResource extends BaseResource
{
    public function toArray($request)
    {
        return [
            'idPregunta' => $this->entero($this->id),
            'tipoPregunta' => $this->tipoPregunta,
            'enunciado' => $this->enunciado,
            'puntaje' => $this->entero($this->puntaje),
            'respuestaTexto' => $this->respuestaTexto,
            'opciones' => $this->hasManyRelation('opcion', OpcionResource::class),
        ];
    }
}
