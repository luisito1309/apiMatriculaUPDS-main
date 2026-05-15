<?php

namespace App\Enums\PeriodoAcademico;

enum Mes: string
{
    case ENERO = 'enero';
    case FEBRERO = 'febrero';
    case MARZO = 'marzo';
    case ABRIL = 'abril';
    case MAYO = 'mayo';
    case JUNIO = 'junio';
    case JULIO = 'julio';
    case AGOSTO = 'agosto';
    case SEPTIEMBRE = 'septiembre';
    case OCTUBRE = 'octubre';
    case NOVIEMBRE = 'noviembre';
    case DICIEMBRE = 'diciembre';

    // Periodos compuestos
    case FEBRERO_JULIO = 'febrero_julio';
    case AGOSTO_ENERO = 'agosto_enero';
}