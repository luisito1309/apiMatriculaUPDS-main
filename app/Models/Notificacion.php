<?php


namespace App\Models;

use App\Enums\Notificacion\TipoNotificacion;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;
use App\Models\NotificacionUsuario;
use Illuminate\Database\Eloquent\SoftDeletes;
 
class Notificacion extends Model
{
    use HasFactory, SoftDeletes;
    protected $table = 'notificaciones';
    protected $fillable = [
        'tipoNotificacion',
        'tituloNotificacion',
        'mensaje',
    ];

    // Convierte automáticamente el campo JSON a array PHP al leerlo
    protected $casts = [
        'tipoNotificacion' => TipoNotificacion::class,
        'tituloNotificacion' => 'string',
        'mensaje' => 'string',
    ];
    protected $hidden = ['created_at', 'updated_at'];
     
    //                   RELACIONES 
    // UNO A MUCHOS NOTIFICACION USUARIO
    public function notificacionUsuario()
    {
        return $this->hasMany(NotificacionUsuario::class, 'idNotificacion');
    }
 
}
