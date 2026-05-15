<?php

namespace App\Enums\Minijuego;

enum TipoMinijuego: string
{
    case ACADEMICO = 'academico';
    case ENTRETENIMIENTO = 'entretenimiento';
    case WEB_ELIXIR = 'web_elixir';
    case WEB = 'web';
}