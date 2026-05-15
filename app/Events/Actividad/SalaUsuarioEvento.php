<?php

namespace App\Events\Actividad;

use Illuminate\Broadcasting\PresenceChannel;
use Illuminate\Contracts\Broadcasting\ShouldBroadcastNow;
use Illuminate\Foundation\Events\Dispatchable;
use Illuminate\Queue\SerializesModels;

class SalaUsuarioEvento implements ShouldBroadcastNow
{

    use Dispatchable, SerializesModels;

    public int $idActividad;
    public int $idUsuario;
    public string $usuario;
    public string $nombreCompleto;
    public string $accion;

    public function __construct($idActividad, $usuario, $accion)
    {
        $this->idActividad = $idActividad;
        $this->idUsuario = $usuario->id;
        $this->usuario = $usuario->usuario;
        $this->nombreCompleto = $usuario->nombreCompleto ?? '';
        $this->accion = $accion; // join | leave
    }

    public function broadcastOn()
    {
        return new PresenceChannel('actividad.' . $this->idActividad); // ← era PrivateChannel
    }

    public function broadcastAs()
    {
        return 'SalaUsuario';
    }

    public function broadcastWith()
    {
        return [
            'actividad' => $this->idActividad,
            'usuario' => [
                'idUsuario' => $this->idUsuario,
                'usuario' => $this->usuario,
                'nombreCompleto' => $this->nombreCompleto,
            ],
            'accion' => $this->accion,
        ];
    }
}
