<?php

namespace App\Events\Actividad;

use Illuminate\Broadcasting\Channel;
use Illuminate\Broadcasting\InteractsWithSockets;
use Illuminate\Broadcasting\PresenceChannel;
use Illuminate\Contracts\Broadcasting\ShouldBroadcastNow;
use Illuminate\Foundation\Events\Dispatchable;
use Illuminate\Queue\SerializesModels;

class EquiposCreadosEvento implements ShouldBroadcastNow
{
    use Dispatchable, InteractsWithSockets, SerializesModels;

    public function __construct(
        public int $idActividad,
        public int $cantidadEquipos,
        public array $equipos
    ) {}

    public function broadcastOn(): array
    {
        return [
            new PresenceChannel("actividad.{$this->idActividad}"),
        ];
    }

    public function broadcastAs(): string
    {
        return 'equipos.creados';
    }

    public function broadcastWith(): array
    {
        return [
            'cantidadEquipos' => $this->cantidadEquipos,
            'equipos'         => $this->equipos,
        ];
    }
}
