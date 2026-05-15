<?php

namespace App\Enums\MateriaOfertada;

enum Turno: string
{
    case MAÑANA  = 'mañana';
    case MEDIO_DIA = 'medio_dia';
    case TARDE = 'tarde';
    case NOCHE = 'noche';
}
