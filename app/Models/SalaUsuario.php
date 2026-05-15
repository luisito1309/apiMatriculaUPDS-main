<?php

namespace App\Models;

use App\Enums\SalaUsuario\Estado;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
 
class SalaUsuario extends Model
{
    use HasFactory;

    protected $table = 'sala_usuarios';

    protected $fillable = [
        'idActividad',
        'idUsuario',
        'estado',
    ];

    protected $casts = [
        'idActividad' => 'integer',
        'idUsuario' => 'integer',
        'estado' => Estado::class,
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
}
