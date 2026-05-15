<?php

namespace App\Http\Resources;

class ActividadResource extends BaseResource
{
    public function toArray($request)
    {
        return [
            'idActividad' => $this->entero($this->id),
            'nombreActividad' => $this->nombreActividad,
            'descripcion' => $this->descripcion ?? '',
            'tiempoMinutos' => $this->entero($this->tiempoMinutos),
            'intentoMaximo' => $this->entero($this->intentoMaximo),
            'puntajeActividad' => $this->decimal($this->puntajeActividad, 2),
            'estadoTexto' => $this->enum($this->estadoActividad),
            'fechaHoraInicio' => $this->fechaHora($this->fechaHoraInicio),
            'fechaHoraFin' => $this->fechaHora($this->fechaHoraFin),
            'codigoActividad' => $this->codigoActividad,

            // Solo Docente / Admin
            'preguntasAleatorias' => $this->when(
                $this->hasRole(['Admin', 'Docente']),
                $this->boolean($this->preguntasAleatorias),
            ),
            'respuestasAleatorias' => $this->when(
                $this->hasRole(['Admin', 'Docente']),
                $this->boolean($this->respuestasAleatorias),
            ),

            'tipoActividad' => [
                'idTipoActividad' => optional($this->tipoActividad)->id,
                'nombreTipoActividad' => optional($this->tipoActividad)->nombreTipoActividad,
            ],

            // Preguntas solo para Docente / Admin
            'preguntas' => $this->when(
                $this->hasRole(['Admin', 'Docente']),
                $this->hasManyRelation('pregunta', PreguntaResource::class),
            ),

            'totalPreguntas' => $this->entero($this->total_preguntas),

            // Total participantes solo Docente / Admin
            'totalParticipantes' => $this->when(
                $this->hasRole(['Admin', 'Docente']),
                $this->entero($this->total_participantes),
            ),

            // Ya realizó la actividad — visible para todos
            'yaRealice' => $this->boolean($this->ya_realice > 0),
        ];
    }
}