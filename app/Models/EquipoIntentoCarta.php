<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class EquipoIntentoCarta extends Model
{
    use HasFactory;

    protected $table = 'equipo_intento_cartas';

    protected $fillable = [
        'idEquipo',
        'idCarta',
        'idActividad',
        'numeroIntento',
    ];

    protected $hidden = ['created_at', 'updated_at'];

    protected $casts = [
        'idEquipo' => 'integer',
        'idCarta' => 'integer',
        'idActividad' => 'integer',
        'numeroIntento' => 'integer',
    ];

    // ─── MUCHOS A UNO ─────────────────────────────────────────────────────────

    public function equipo()
    {
        return $this->belongsTo(Equipo::class, 'idEquipo');
    }

    public function carta()
    {
        return $this->belongsTo(Carta::class, 'idCarta');
    }

    public function actividad()
    {
        return $this->belongsTo(Actividad::class, 'idActividad');
    }

    // ─── UNO A MUCHOS ─────────────────────────────────────────────────────────

    public function usoCarta()
    {
        return $this->hasMany(UsoCarta::class, 'idEquipoIntentoCarta');
    }
}