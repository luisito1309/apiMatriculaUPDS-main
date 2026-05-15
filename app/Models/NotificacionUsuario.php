<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
 
class NotificacionUsuario extends Model
{
    use HasFactory;
    protected $table = 'notificacion_usuarios';

    protected $fillable = [
        'idUsuario',
        'idNotificacion',
        'detalle',
        'isLeido',
        'fechaHoraLeido',
        'fechaHoraEnvio',
    ];

    protected $casts = [
        'idUsuario' => 'integer',
        'idNotificacion' => 'integer',
        'detalle' => 'array',
        'isLeido' => 'boolean',
        'fechaHoraLeido' => 'datetime',
        'fechaHoraEnvio' => 'datetime',
    ];

    protected $hidden = ['created_at', 'updated_at'];
 
    //                   RELACIONES 
    // ─── MUCHOS A UNO ─────────────────────────────────────────────────────────

    public function usuario()
    {
        return $this->belongsTo(User::class, 'idUsuario');
    }

    public function notificacion()
    {
        return $this->belongsTo(Notificacion::class, 'idNotificacion');
    }

    
}
