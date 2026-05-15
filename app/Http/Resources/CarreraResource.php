<?php

namespace App\Http\Resources;

class CarreraResource extends BaseResource
{
    public function toArray($request): array
    {
        return [
            'idCarrera' => $this->entero($this->id),
            'idFacultad' => $this->entero($this->idFacultad),
            'nombreCarrera' => $this->nombreCarrera,
            'descripcion' => $this->descripcion,
            'estado' => $this->boolean($this->estado),

            // Relación belongsTo (si viene cargada con ->with('facultad'))
            'facultad' => $this->belongsToRelation('facultad', FacultadResource::class),
        ];
    }
}