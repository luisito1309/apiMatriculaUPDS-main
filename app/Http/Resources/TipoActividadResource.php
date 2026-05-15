<?php

namespace App\Http\Resources;

use Illuminate\Http\Resources\Json\JsonResource;

class TipoActividadResource extends JsonResource
{
    public function toArray($request)
    {
        return [
            'id' => $this->id,
            'nombreTipoActividad' => $this->nombreTipoActividad,
            'descripcion' => $this->descripcion,
            'estado' => $this->estado,
        ];
    }
}
