<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;
use Carbon\Carbon;

class CertificadoEstudianteResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->estudiante->id,

            // 👤 relación correcta
            'usuario' => $this->estudiante->usuario ?? null,

            // 📌 datos directos (NO pivot)
            'codigoCertificadoEstudiante' => $this->codigoCertificadoEstudiante,

            'fechaRecibido' => $this->fechaRecibido,
            //? \Carbon\Carbon::parse($this->fechaRecibido)->format('d/m/Y')
            //: null,

            'horaRecibido' => $this->horaRecibido,
            //? \Carbon\Carbon::parse($this->horaRecibido)->format('H:i')
            //: null,

            // 🔗 URLs
            'pdfURL' => url("api/certificados/VerPdf/{$this->codigoCertificadoEstudiante}"),
            'qrIMG' => url("api/certificados/VerQR/{$this->codigoCertificadoEstudiante}"),

            'estado' => $this->certificado->estado ?? null,
        ];
    }
}
