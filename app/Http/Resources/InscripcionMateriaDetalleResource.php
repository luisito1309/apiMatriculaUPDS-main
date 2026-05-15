<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class InscripcionMateriaDetalleResource extends JsonResource
{
    /**
     * Transform the resource into an array.
     *
     * @return array<string, mixed>
     */
    public function toArray(Request $request): array
    {
        return [
            'idUsuario' => $this->idUsuario,
            'usuarioEstudiante' => $this->estudiante->usuario ?? 'N/A',
            'puntajeObtenido' => $this->puntajeObtenido,
            'estado' => (bool)$this->estado,

        ];
    }
}
