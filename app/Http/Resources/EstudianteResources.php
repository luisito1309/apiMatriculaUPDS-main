<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class EstudianteResources extends BaseResource
{
    /**
     * Transform the resource into an array.
     *
     * @return array<string, mixed>
     */
    public function toArray(Request $request): array
    {
        return [
            'idInscripcionMateria' => $this->entero($this->id),
            'idUsuario' => $this->entero($this->idUsuario),
            'usuarioEstudiante' => $this->usuario->usuario ?? null,
            'nombreCompleto' => $this->usuario->nombreCompleto ?? null,
            'puntajeObtenido' => $this->entero($this->puntajeObtenido),
            'estado' => $this->enum($this->estado), 
            'estadoRaw' => $this->estado?->value,
        ];
    }
}
