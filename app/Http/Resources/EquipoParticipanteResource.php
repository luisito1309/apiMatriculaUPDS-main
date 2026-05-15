<?php

namespace App\Http\Resources;

class EquipoParticipanteResource extends BaseResource
{
    public function toArray($request): array
    {
        $estudiante = $this->actividadEstudiante?->estudiante;

        return [
            'id'             => $this->entero($estudiante?->id),
            'usuario'        => $estudiante?->usuario,
            'nombreCompleto' => $estudiante?->nombreCompleto,
        ];
    }
}
