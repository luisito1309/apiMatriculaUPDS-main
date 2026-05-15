<?php

namespace App\Enums\Usuario;

enum PerfilEstado: string
{
    case COMPLETO = 'completo';
    case INCOMPLETO = 'incompleto';
    case OBSERVADO = 'observado';
}    
 