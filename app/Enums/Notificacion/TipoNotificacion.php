<?php

namespace App\Enums\Notificacion;

enum TipoNotificacion: string
{
    case ACTIVIDADES = 'actividades';
    case RESULTADOS = 'resultados';
    case LOGROS = 'logros';
    case SISTEMA = 'sistema';
}
