<?php

namespace App\Events\Actividad;

use Illuminate\Broadcasting\PresenceChannel;
use Illuminate\Contracts\Broadcasting\ShouldBroadcastNow;
use Illuminate\Foundation\Events\Dispatchable;
use Illuminate\Queue\SerializesModels;

class RankingActualizadoEvento implements ShouldBroadcastNow
{
    use Dispatchable, SerializesModels;

    public function __construct(
        public int $idActividad,
        public array $ranking
    ) {
    }

    public function broadcastOn(): array
    {
        return [new PresenceChannel("ranking.{$this->idActividad}")];
    }

    public function broadcastAs(): string
    {
        return 'ranking.actualizado';
    }

    public function broadcastWith(): array
    {
        return [
            'idActividad' => $this->idActividad,
            'ranking' => $this->ranking,
        ];
    }
}