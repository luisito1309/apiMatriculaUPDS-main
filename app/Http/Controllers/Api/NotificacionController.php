<?php


namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;

use App\Events\NewNotification;
use App\Events\NuevaNotificacion;
use App\Models\Notificacion;
use App\Models\NotificacionUsuario;
use App\Models\User;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\DB;

class NotificacionController extends BaseController
{
    public function indexNotificacion()
    {
        return $this->handle(function () {
            $user = Auth::user();


            $notificaciones = $user->notificacionUsuario()
                ->with('notificacion')
                ->orderBy('fechaHoraEnvio', 'desc')
                ->get()
                ->map(fn($n) => [
                    'id'         => $n->id,
                    'tipo'       => $n->notificacion->tipoNotificacion,
                    'titulo'     => $n->notificacion->tituloNotificacion,
                    'mensaje'    => $n->notificacion->mensaje,
                    'detalle'   => $n->detalle,
                    'is_leido'   => $n->isLeido,
                    'fechaHoraLeido'      => $n->fechaHoraLeido,
                    'fechaHoraEnvio' => $n->fechaHoraEnvio,
                     
                ]);


            return $this->collection([
                'notificaciones'   => $notificaciones,
                'no_leidas'        => $user->notificacionUsuario()
                    ->where('isLeido', false)
                    ->count(),
            ], 'Notificaciones obtenidas.');
        });
    }


    // Marcar una como leída
    public function marcarLeida($id)
    {
        return $this->handle(function () use ($id) {
            $user = Auth::user();

            $registro = NotificacionUsuario::where('id', $id)
                ->where('idUsuario', $user->id)
                ->firstOrFail();

            $registro->update([
                'isLeido' => true,
                'fechaHoraLeido' => now()
            ]);

            return $this->success('Notificación marcada como leída.');
        });
    }

    // Marcar todas como leídas
    public function marcarTodasLeidas()
    {
        return $this->handle(function () {
            $user = Auth::user();

            NotificacionUsuario::where('idUsuario', $user->id)
                ->where('isLeido', false)
                ->update([
                    'isLeido' => true,
                    'fechaHoraLeido' => now()
                ]);

            return $this->success('Todas marcadas como leídas.');
        });
    }
}
