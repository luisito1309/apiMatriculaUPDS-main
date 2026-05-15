<?php

namespace App\Models;

use App\Enums\Pregunta\TipoPregunta;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use App\Models\Actividad;
use Illuminate\Database\Eloquent\SoftDeletes;
 

class Pregunta extends Model
{
    use HasFactory, SoftDeletes;

    protected $table = 'preguntas';
    protected $fillable = [
        'idActividad',
        'tipoPregunta',
        'enunciado',
        'medioPregunta',
        'puntaje',
        'orden',
        'respuestaCorrectaTexto',
    ];

    protected $casts = [
        'idActividad' => 'integer',
        'tipoPregunta' => TipoPregunta::class,
        'enunciado' => 'string',
        'medioPregunta' => 'array',
        'puntaje' => 'integer',
        'orden' => 'integer',
        'respuestaCorrectaTexto' => 'string',
    ];

    protected $hidden = ['created_at', 'updated_at'];
 
    //                   RELACIONES 
    // ─── MUCHOS A UNO ─────────────────────────────────────────────────────────

    public function actividad()
    {
        return $this->belongsTo(Actividad::class, 'idActividad');
    }

    // ─── UNO A MUCHOS ─────────────────────────────────────────────────────────

    public function opcion()
    {
        return $this->hasMany(Opcion::class, 'idPregunta');
    }

    public function respuestaUsuario()
    {
        return $this->hasMany(RespuestaUsuario::class, 'idPregunta');
    }
}
