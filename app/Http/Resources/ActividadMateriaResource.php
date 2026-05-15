<?php

namespace App\Http\Resources;

use Carbon\Carbon;
use Illuminate\Http\Resources\Json\JsonResource;

class ActividadMateriaResource extends BaseResource
{
    public function toArray($request)
    {

        return [
            'idActividad' => $this->entero($this->id),
            'nombreActividad' => $this->nombreActividad,
            'descripcion' => $this->descripcion ?? '',
            'puntajeActividad' => $this->decimal($this->puntajeActividad, 2),
            'estadoTexto' => $this->enum($this->estadoActividad),
            'fechaHoraInicio' => $this->fechaHora($this->fechaHoraInicio),
            'fechaHoraFin' => $this->fechaHora($this->fechaHoraFin),
            'codigoActividad' => $this->codigoActividad,

 
            'tipoActividad' => [
                'idTipoActividad' => optional($this->tipoActividad)->id,
                'nombreTipoActividad' => optional($this->tipoActividad)->nombreTipoActividad,
            ],
            'materiaOfertada' => $this->whenLoaded('materiaOfertada', function () {
                $materia = $this->materiaOfertada;
                $inscripcion = $materia?->inscripcionMateria?->first();

                return [
                    'idMateriaOfertada' => $materia->id,
                    'codigoMateriaOfertada' => $materia->codigoMateriaOfertada,
                    'nombreMateria' => optional($materia->materia)->nombreMateria,
                    'turno' => $this->enum($materia->turno),
                    'puntajeObtenidoEstudiante' => $inscripcion?->puntajeObtenido ?? 0,
                ];
            }),


        ];
    }
}
