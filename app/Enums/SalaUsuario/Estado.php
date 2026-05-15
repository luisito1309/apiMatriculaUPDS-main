<?php

namespace App\Enums\SalaUsuario;

enum Estado: string
{
    case INGRESO_SALA = 'ingreso_sala';
    case SALIO_SALA = 'salio_sala';
    case FINALIZO_ACTIVIDAD = 'finalizo_actividad';
    case NO_DISPONIBLE = 'no_disponible';
}
