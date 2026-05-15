<?php

namespace App\Enums\Certificado;

enum TipoCertificado: string
{
    case RECONOCIMIENTO = 'Reconocimiento';
    case PARTICIPACION = 'Participación';
    case FINALIZACION = 'Finalización';
}
