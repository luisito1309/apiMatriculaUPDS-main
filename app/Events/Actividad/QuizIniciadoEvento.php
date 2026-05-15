<?php
// app/Events/Actividad/QuizIniciadoEvento.php

namespace App\Events\Actividad;

use Illuminate\Broadcasting\PresenceChannel;
use Illuminate\Contracts\Broadcasting\ShouldBroadcastNow;
use Illuminate\Foundation\Events\Dispatchable;
use Illuminate\Queue\SerializesModels;

class QuizIniciadoEvento implements ShouldBroadcastNow
{
    use Dispatchable, SerializesModels;

    public function __construct(
        public int $idActividad,
        public string $tipo
    ) {}

    public function broadcastOn(): array
    {
        return [new PresenceChannel("actividad.{$this->idActividad}")];
    }

    public function broadcastAs(): string
    {
        return 'quiz.iniciado';
    }

    public function broadcastWith(): array
    {
        return [
            'idActividad' => $this->idActividad,
            'tipo'        => $this->tipo,
        ];
    }
}
