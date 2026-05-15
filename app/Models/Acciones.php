<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Acciones extends Model
{
    use HasFactory;
    protected $table = 'acciones';
    protected $fillable = [
        'idUsoCarta',
        'idEquipoAtacante',
        'idEquipoDefensor',
        'dañoInfligido',
        'dañoBloqueado',
        'vidaAntes',
        'vidaDespues',
        'fechaHora',
    ];
    protected $casts = [
        'idUsoCarta' => 'integer',
        'idEquipoAtacante' => 'integer',
        'idEquipoDefensor' => 'integer',
        'dañoInfligido' => 'integer',
        'dañoBloqueado' => 'integer',
        'vidaAntes' => 'integer',
        'vidaDespues' => 'integer',
        'fechaHora' => 'datetime',
    ];
    protected $hidden = ['created_at', 'updated_at'];
    
    //                   RELACIONES 
    // ─── MUCHOS A UNO ─────────────────────────────────────────────────────────

    public function usoCarta()
    {
        return $this->belongsTo(UsoCarta::class, 'idUsoCarta');
    }

    public function equipoAtacante()
    {
        return $this->belongsTo(Equipo::class, 'idEquipoAtacante');
    }

    public function equipoDefensor()
    {
        return $this->belongsTo(Equipo::class, 'idEquipoDefensor');
    }
}
