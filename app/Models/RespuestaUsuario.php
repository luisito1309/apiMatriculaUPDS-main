<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

 
class RespuestaUsuario extends Model
{
    use HasFactory;

    protected $table = 'respuesta_usuarios';
    protected $fillable = [
        'idPregunta',
        'idParticipacionActividad',
        'respuestaTexto',
        'esCorrecta',
        'puntaje',
        'fechaHoraRespuesta',
    ];

    protected $casts = [
        'idPregunta' => 'integer',
        'idParticipacionActividad' => 'integer',
        'respuestaTexto' => 'string',
        'esCorrecta' => 'boolean',
        'puntaje' => 'integer',
        'fechaHoraRespuesta' => 'datetime',
    ];

    protected $hidden = ['created_at', 'updated_at'];
 
    //                   RELACIONES 
    // ─── MUCHOS A UNO ─────────────────────────────────────────────────────────

    public function pregunta()
    {
        return $this->belongsTo(Pregunta::class, 'idPregunta');
    }

    public function participacionActividad()
    {
        return $this->belongsTo(ParticipacionActividad::class, 'idParticipacionActividad');
    }
}
