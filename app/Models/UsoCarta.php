<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

 
class UsoCarta extends Model
{
    use HasFactory;
    protected $table = 'uso_cartas';
    protected $fillable = [
        'idEquipoIntentoCarta',
        'idUsuario',
        'elixirGastado',
        'fechaHora',
    ];

    protected $casts = [
        'idEquipoIntentoCarta' => 'integer',
        'idUsuario' => 'integer',
        'elixirGastado' => 'integer',
        'fechaHora' => 'datetime',
    ];
    protected $hidden = ['created_at', 'updated_at'];
 
    //                   RELACIONES 
    // ─── MUCHOS A UNO ─────────────────────────────────────────────────────────

    public function equipoIntentoCarta()
    {
        return $this->belongsTo(EquipoIntentoCarta::class, 'idEquipoIntentoCarta');
    }

    public function usuario()
    {
        return $this->belongsTo(User::class, 'idUsuario');
    }

    // ─── UNO A MUCHOS ─────────────────────────────────────────────────────────

    public function accion()
    {
        return $this->hasMany(Acciones::class, 'idUsoCarta');
    }
}
