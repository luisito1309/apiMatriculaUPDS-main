<?php

namespace App\Models;

use App\Enums\Minijuego\TipoMinijuego;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\SoftDeletes;
use Illuminate\Database\Eloquent\Factories\HasFactory;
 
class Minijuego extends Model
{
    use HasFactory, SoftDeletes;
    protected $table = 'minijuegos';

    protected $fillable = [
        'nombreMinijuego',
        'tipoMinijuego',
        'estado',
    ];

    protected $casts = [
        'nombreMinijuego' => 'string',
        'tipoMinijuego' => TipoMinijuego::class,
        'estado' => 'boolean',
    ];

    protected $hidden = ['created_at', 'updated_at'];
     
    //                   RELACIONES 
    // UNO A MUCHOS MINIJUEGO USUARIO
    public function actividad()
    {
        return $this->hasMany(Actividad::class, 'idMinijuego');
    }

    public function actividadMinijuegoElixir()
    {
        return $this->hasMany(ActividadMinijuegoElixir::class, 'idMinijuego');
    }

    public function minijuegoUsuario()
    {
        return $this->hasMany(MinijuegoUsuario::class, 'idMinijuego');
    } 
}
