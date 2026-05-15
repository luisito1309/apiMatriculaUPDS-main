<?php

namespace App\Http\Resources;

use Illuminate\Http\Resources\Json\JsonResource;

class MisionUsuarioResource extends BaseResource
{
    public function toArray($request)
    {
        return [
            'idMision' => $this->entero($this->idMision),
            'idUsuario' => $this->entero($this->idUsuario),
            'fechaHoraRealizado' => $this->fechaHora($this->fechaHoraRealizado),
            'estadoTexto' => $this->estadoTexto,
        ];
    }
}
