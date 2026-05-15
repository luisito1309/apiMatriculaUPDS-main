<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Ranking extends Model
{
    use HasFactory;

    protected $table = 'rankings';

    protected $fillable = [
        'idActividad',
        'idUsuario',
        'puntaje',
        'posicion',
    ];

    protected $hidden = ['created_at', 'updated_at'];

    protected $casts = [
        'idActividad' => 'integer',
        'idUsuario' => 'integer',
        'puntaje' => 'integer',
        'posicion' => 'integer',
    ];

    // ─── MUCHOS A UNO ─────────────────────────────────────────────────────────

    public function actividad()
    {
        return $this->belongsTo(Actividad::class, 'idActividad');
    }

    public function usuario()
    {
        return $this->belongsTo(User::class, 'idUsuario');
    }
}