<?php

namespace App\Enums\ParticipacionActividades;

enum EstadoProceso: string
{
    case PENDIENTE = 'pendiente';
    case EN_EJECUCION = 'en_ejecucion';
    case FINALIZADO = 'finalizado';
}
