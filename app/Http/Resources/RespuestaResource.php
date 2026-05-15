<?php

namespace App\Http\Resources;

use Carbon\Carbon;
use Illuminate\Http\Resources\Json\JsonResource;

class RespuestaResource extends BaseResource
{
    public function toArray($request)
    {
        return [
            'idRespuesta' => $this->entero($this->id),
            'preguntas' =>
            $this->when(
                $this->hasRole(['Admin', 'Docente', 'Estudiante']),
                $this->belongsToRelation('pregunta', PreguntaResource::class),
            ),
            'respuestaTexto' => $this->tipoPregunta,
            'esCorrecta' => $this->boolean($this->esCorrecta),
            'puntaje' => $this->flotante($this->puntaje),
            'fechaHoraRespuesta' => $this->fechaHora($this->fechaHoraRespuesta),

        ];
    }
}
