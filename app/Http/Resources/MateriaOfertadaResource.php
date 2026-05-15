<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;
use Carbon\Carbon;
use App\Http\Resources\EstudianteResources;

class MateriaOfertadaResource extends BaseResource
{
    public function toArray(Request $request): array
    {
        return [
            'idMateriaOfertada' => $this->entero($this->id),
            'idMateria' => $this->entero($this->idMateria),
            'nombreMateria' => optional($this->materia)->nombreMateria ?? null,
            'codigoMateriaOfertada' => $this->codigoMateriaOfertada ?? null,
            'turno' => $this->enum($this->turno ?? null),
            'fechaInicio' => $this->soloFecha($this->fechaInicio),
            'fechaFin' => $this->soloFecha($this->fechaFin),
            'capacidad' => $this->entero($this->capacidad ?? null),
            //'estadoTexto' => $this->estadoTexto ?? null,
            'totalEstudiantes' => $this->total_participantes,
            'estudiantes' => $this->hasManyRelation('inscripcionMateria', EstudianteResources::class),
            'docentes' => $this->hasManyRelation('asignacionDocente', AsignacionDocenteResource::class),
        ];
    }
}
