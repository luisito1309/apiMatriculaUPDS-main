<?php

namespace App\Services\Minijuego;

use App\Models\Actividad;
use App\Models\MinijuegoUsuario;

class MinijuegoUsuarioService
{
    public function guardarResultado(array $data, int $idUsuario): MinijuegoUsuario
    {
        $actividad = Actividad::findOrFail($data['idActividad']);

        $intentosUsados = MinijuegoUsuario::where('idActividad', $actividad->id)
            ->where('idUsuario', $idUsuario)
            ->count();

        if ($actividad->intentoMaximo && $intentosUsados >= $actividad->intentoMaximo) {
            throw new \Exception("Has alcanzado el máximo de intentos permitidos ({$actividad->intentoMaximo}).");
        }

        return MinijuegoUsuario::create([
            'idMinijuego' => $actividad->idMinijuego,
            'idActividad' => $actividad->id,
            'idUsuario' => $idUsuario,
            'puntaje' => $data['puntaje'],
            'elixirGanado' => 0,
            'isCompletado' => $data['isCompletado'],
            'fechaHoraInicio' => $data['fechaHoraInicio'],
            'fechaHoraFin' => now(),
        ]);
    }
}