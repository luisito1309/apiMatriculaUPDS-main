<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class InscripcionMateriaResource extends BaseResource
{
    /**
     * Transform the resource into an array.
     *
     * @return array<string, mixed>
     */
    public function toArray(Request $request): array
    {
        $inscripcionMateria = $this->inscripcionMateria->first();

        return [
            'idMateriaOfertada' => $this->entero($this->id),
            'codigoMateria' => $this->codigoMateriaOfertada,
            'idInscripcionMateria' => optional($inscripcionMateria)->id,
            'idUsuario' => $this->entero(optional($inscripcionMateria)->idUsuario),

            'idMateria' => $this->entero($this->idMateria),
            'nombreMateria' => optional($this->materia)->nombreMateria,
            'turno' => $this->enum($this->turno ?? null),

            'fechaInicio' => $this->soloFecha($this->fechaInicio),
            'fechaFin' => $this->soloFecha($this->fechaFin),

            'puntajeObtenido' => optional($inscripcionMateria)->puntajeObtenido,
            'estadoInscripcion' => $this->enum($this->inscripcionMateria->first()?->estado),
            'estadoInscripcionRaw' => $this->inscripcionMateria->first()?->estado?->value,
            'docentes' => AsignacionDocenteResource::collection($this->asignacionDocente),
        ];
    }
}
