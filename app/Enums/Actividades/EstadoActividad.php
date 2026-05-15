<?php

namespace App\Enums\Actividades;

enum EstadoActividad: string
{
    case BORRADOR = 'borrador'; 
    case PROGRAMADA = 'programada';
    case EN_CURSO = 'en_curso';
    case FINALIZADA = 'finalizada';
    case CANCELADA = 'cancelada';
}
