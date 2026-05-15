<?php

namespace App\Http\Controllers\Api;

use App\Models\CertificadoUsuario;
use App\Http\Resources\CertificadoUsuarioResource;
use Illuminate\Support\Facades\Auth;

class CertificadoUsuarioController extends BaseController
{ 
    public function misCertificados()
    {
        return $this->handle(function () {
            $idUsuario = Auth::id();
            $certificados = CertificadoUsuario::with('certificado')
                ->where('idUsuario', $idUsuario)
                ->orderByDesc('fechaHoraRecibido')
                ->get();

            return $this->collection(
                CertificadoUsuarioResource::collection($certificados),
                'Certificados del usuario obtenidos'
            );
        });
    }
}