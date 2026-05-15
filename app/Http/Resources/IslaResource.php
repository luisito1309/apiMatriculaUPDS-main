<?php

namespace App\Http\Resources;

class IslaResource extends BaseResource
{
    public function toArray($request): array
    {
        return [
            'id'          => $this->entero($this->id),
            'nombreIsla'  => $this->nombreIsla,
            'codigoIsla'  => $this->codigoIsla,
            //'urlIsla' => url('api/islas/imagen/' . $this->codigoIsla),
        ];
    }
}
