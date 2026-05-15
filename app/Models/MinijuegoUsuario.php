<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
 
class MinijuegoUsuario extends Model
{
    use HasFactory;
    protected $table = 'minijuego_usuarios';

    protected $fillable = [
        'idMinijuego',
        'idActividad',
        'idUsuario',
        'puntaje',
        'elixirGanado',
        'isCompletado',
        'fechaHoraInicio',
        'fechaHoraFin',
    ];

    protected $casts = [
        'idMinijuego' => 'integer',
        'idActividad' => 'integer',
        'idUsuario' => 'integer',
        'puntaje' => 'integer',
        'elixirGanado' => 'integer',
        'isCompletado' => 'boolean',
        'fechaHoraInicio' => 'datetime',
        'fechaHoraFin' => 'datetime',
    ];

    protected $hidden = ['created_at', 'updated_at'];
     
    //                   RELACIONES 
    // ─── MUCHOS A UNO ─────────────────────────────────────────────────────────

    public function minijuego()
    {
        return $this->belongsTo(Minijuego::class, 'idMinijuego');
    }

    public function actividad()
    {
        return $this->belongsTo(Actividad::class, 'idActividad');
    }

    public function usuario()
    {
        return $this->belongsTo(User::class, 'idUsuario');
    }
}
