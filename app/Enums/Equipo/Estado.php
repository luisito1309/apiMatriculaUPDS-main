<?php

namespace App\Enums\Equipo;

enum Estado: string
{
    case ACTIVO = 'activo';
    case INACTIVO = 'inactivo';
    case DESTRUIDO  = 'destruido';
}
