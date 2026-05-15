<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class EquipoUsuario extends Model
{
    use HasFactory;

    protected $table = 'equipo_usuarios';

    protected $fillable = [
        'idEquipo',
        'idUsuario',
        'esLider',
        'numeroIntento',
    ];

    protected $hidden = ['created_at', 'updated_at'];

    protected $casts = [
        'idEquipo' => 'integer',
        'idUsuario' => 'integer',
        'esLider' => 'boolean',
        'numeroIntento' => 'integer',
    ];

    // ─── MUCHOS A UNO ─────────────────────────────────────────────────────────

    public function equipo()
    {
        return $this->belongsTo(Equipo::class, 'idEquipo');
    }

    public function usuario()
    {
        return $this->belongsTo(User::class, 'idUsuario');
    }
}