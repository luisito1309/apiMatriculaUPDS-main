<?php

namespace App\Enums\Usuario;

enum Estado: string
{
    case ACTIVO = 'activo';
    case INACTIVO = 'inactivo';
    case SUSPENDIDO = 'suspendido';
}
 