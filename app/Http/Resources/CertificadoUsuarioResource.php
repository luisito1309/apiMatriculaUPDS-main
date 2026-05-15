<?php

namespace App\Http\Resources;

class CertificadoUsuarioResource extends BaseResource
{
    public function toArray($request): array
    {
        return [
            'idCertificadoUsuario' => $this->entero($this->id),
            'codigoCertificadoUsuario' => $this->codigoCertificadoUsuario,
            'fechaHoraRecibido' => $this->fechaHora($this->fechaHoraRecibido),
            'pdfURL' => url("api/certificados/VerPdf/{$this->codigoCertificadoUsuario}"),
            'qrIMG' => url("api/certificados/VerQR/{$this->codigoCertificadoUsuario}"),
            'certificado' => $this->belongsToRelation('certificado', CertificadoResource::class),
        ];
    }
}