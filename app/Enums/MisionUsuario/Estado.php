<?php

namespace App\Enums\MisionUsuario;

enum Estado: string
{
    case REALIZADO = 'realizado';
    case NO_REALIZADO = 'no_realizado';
    case EN_CURSO = 'en_curso';

}
