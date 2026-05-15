<?php

namespace App\Events;

use Illuminate\Broadcasting\Channel;
use Illuminate\Broadcasting\InteractsWithSockets;
use Illuminate\Broadcasting\PrivateChannel;
use Illuminate\Contracts\Broadcasting\ShouldBroadcast;
use Illuminate\Foundation\Events\Dispatchable;
use Illuminate\Queue\SerializesModels;

class RespuestaRecibida implements ShouldBroadcast
{
    use Dispatchable, InteractsWithSockets, SerializesModels;

    public $idActividad;
    public $idPregunta;
    public $esCorrecta;
    public $opcion; // 'A', 'B', 'V', 'F', o texto
    public $idUsuario;

    /**
     * Create a new event instance.
     */
    public function __construct($idActividad, $idPregunta, $esCorrecta, $opcion, $idUsuario)
    {
        $this->idActividad = $idActividad;
        $this->idPregunta = $idPregunta;
        $this->esCorrecta = $esCorrecta;
        $this->opcion = $opcion;
        $this->idUsuario = $idUsuario;
    }

    /**
     * Get the channels the event should broadcast on.
     *
     * @return array<int, \Illuminate\Broadcasting\Channel>
     */
    public function broadcastOn(): array
    {
        return [
            new PrivateChannel('actividad.docente.' . $this->idActividad),
        ];
    }

    public function broadcastAs(): string
    {
        return 'respuesta.recibida';
    }
}
