<?php

namespace App\Enums\Pregunta;

enum TipoPregunta: string
{
    case OPCION_MULTIPLE = 'opcion_multiple';
    case VERDADERO_FALSO = 'verdadero_falso';
    case ABIERTA = 'abierta';
    case EMPAREJAR = 'emparejar';
    case EMPAREJAR3D = 'emparejar3D';
}