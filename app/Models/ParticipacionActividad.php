<?php

namespace App\Models;

use App\Enums\ParticipacionActividades\EstadoProceso;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
 
class ParticipacionActividad extends Model
{
    use HasFactory;
    protected $table = 'participacion_actividades';
    protected $fillable = [
        'idActividad',
        'idUsuario',
        'fechaHoraInicio',
        'fechaHoraFinEntrega',
        'notaActividad',
        'numeroIntento',
        'estadoProceso',
    ];

    protected $casts = [ 
        'idActividad' => 'integer',
        'idUsuario' => 'integer',
        'fechaHoraInicio' => 'datetime',
        'fechaHoraFinEntrega' => 'datetime',
        'notaActividad' => 'integer',
        'numeroIntento' => 'integer',
        'estadoProceso' => EstadoProceso::class,
    ];

    protected $hidden = ['created_at', 'updated_at'];
 
    //                   RELACIONES 
    // ─── MUCHOS A UNO ─────────────────────────────────────────────────────────

    public function actividad()
    {
        return $this->belongsTo(Actividad::class, 'idActividad');
    }

    public function usuario()
    {
        return $this->belongsTo(User::class, 'idUsuario');
    }

    // ─── UNO A MUCHOS ─────────────────────────────────────────────────────────

    public function respuestaUsuario()
    {
        return $this->hasMany(RespuestaUsuario::class, 'idParticipacionActividad');
    }
    
}
