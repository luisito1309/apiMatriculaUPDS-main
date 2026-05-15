<?php

namespace App\Http\Resources;

use Carbon\Carbon;
use Illuminate\Http\Resources\Json\JsonResource;

class OpcionResource extends BaseResource
{
    public function toArray($request)
    {
        return [
            'idOpcion' => $this->entero($this->id),
            'textoOpcion' => $this->textoOpcion,
            'esCorrecta' => $this->boolean($this->esCorrecta),
        ];
    }
}
