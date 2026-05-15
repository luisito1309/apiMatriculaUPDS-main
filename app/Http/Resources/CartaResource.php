<?php

namespace App\Http\Resources;

class CartaResource extends BaseResource
{
    public function toArray($request): array
    {
        return [
            'id'          => $this->entero($this->id),
            'nombreCarta'  => $this->nombreCarta,
            'codigoCarta'  => $this->codigoCarta,
            'tipoCarta'  => $this->enum($this->tipoCarta),
            'costoElixir'  => $this->entero($this->costoElixir),
            'damnificacion'  => $this->entero($this->damnificacion),
            'damnificacionTiempo'  => $this->entero($this->damnificacionTiempo),
            'damnificacionProtegido'  => $this->entero($this->damnificacionProtegido),
            'duracion'  => $this->entero($this->duracion),
        ];
    }
}
