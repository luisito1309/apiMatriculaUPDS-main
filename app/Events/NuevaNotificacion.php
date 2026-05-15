<?php


namespace App\Events;

use App\Models\NotificacionUsuario;
use App\Models\User;
use Illuminate\Broadcasting\InteractsWithSockets;
use Illuminate\Broadcasting\PrivateChannel;
use Illuminate\Contracts\Broadcasting\ShouldBroadcastNow;
use Illuminate\Foundation\Events\Dispatchable;
use Illuminate\Queue\SerializesModels;


class NuevaNotificacion implements ShouldBroadcastNow
{
    use Dispatchable, InteractsWithSockets, SerializesModels;
    public User $user;
    public NotificacionUsuario  $notificacionUsuario;

    public function __construct(User $user, NotificacionUsuario  $notificacionUsuario)
    {
        $this->user         = $user;
        $this->notificacionUsuario  = $notificacionUsuario->load('notificacion');;
    }

    public function broadcastOn(): array
    {
        return [
            new PrivateChannel('user.' . $this->user->id),
        ];
    }

    public function broadcastAs(): string
    {
        return 'NuevaNotificacion';
    }
    public function broadcastWith(): array
    {
        return [
            'id' => $this->notificacionUsuario->id,
            'tipo' => $this->notificacionUsuario->notificacion->tipoNotificacion,
            'titulo' => $this->notificacionUsuario->notificacion->tituloNotificacion,
            'mensaje' => $this->notificacionUsuario->notificacion->mensaje,
            'detalle' => $this->notificacionUsuario->detalle,
            'is_leido' => $this->notificacionUsuario->isLeido,
            'leido' => $this->notificacionUsuario->fechaHoraLeido,
            //'horaEnvio' => $this->notificacionUsuario->fechaHoraEnvio,
            'created_at' => $this->notificacionUsuario->created_at->toISOString(),
        ];
    }
}
