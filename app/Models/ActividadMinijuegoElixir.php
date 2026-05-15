<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class ActividadMinijuegoElixir extends Model
{
    use HasFactory;

    protected $table = 'actividad_minijuego_elixirs';

    protected $fillable = [
        'idMinijuego',
        'idActividad',
        'elixirRecompensa',
    ];

    protected $hidden = ['created_at', 'updated_at'];

    protected $casts = [
        'idMinijuego' => 'integer',
        'idActividad' => 'integer',
        'elixirRecompensa' => 'integer',
    ];

    // ─── MUCHOS A UNO ─────────────────────────────────────────────────────────

    public function minijuego()
    {
        return $this->belongsTo(Minijuego::class, 'idMinijuego');
    }

    public function actividad()
    {
        return $this->belongsTo(Actividad::class, 'idActividad');
    }
}