<?php

namespace App\Http\Resources;

class CertificadoResource extends BaseResource
{
    public function toArray($request): array
    {
        return [
            'idCertificado' => $this->entero($this->id),
            'tipoCertificado' => $this->enum($this->tipoCertificado),
            'tituloCertificado' => $this->tituloCertificado,
            'codigoCertificado' => $this->codigoCertificado,
            'descripcion' => $this->descripcion,
            'estado' => $this->boolean($this->estado),
        ];
    }
}