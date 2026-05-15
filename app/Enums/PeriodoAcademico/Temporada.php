<?php

namespace App\Enums\PeriodoAcademico;

enum Temporada: string
{
    case REGULAR = 'regular';
    case VERANO = 'verano';
    case INVIERNO = 'invierno';
}
