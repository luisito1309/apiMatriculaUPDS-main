<?php

namespace App\Enums\InscripcionMateria;

enum Estado: string
{
    case EN_ESPERA = 'en_espera';
    case INSCRITO = 'inscrito';
    case APROBADO = 'aprobado';
    case REPROBADO  = 'reprobado';
}
