<?php

namespace App\Models;

use App\Enums\HistorialElixir\TipoFuente;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
 
class HistorialElixir extends Model
{
    use HasFactory;
    protected $table = 'historial_elixirs';
    protected $fillable = [
        'idEquipo',
        'idReferencia',
        'tipoFuente',
        'cantidad',
        'fechaHora',
    ];
    protected $casts = [
        'idEquipo' => 'integer',
        'idReferencia' => 'integer',
        'tipoFuente' => TipoFuente::class,
        'cantidad' => 'integer',
        'fechaHora' => 'datetime',
    ];
    protected $hidden = ['created_at', 'updated_at'];
 
    //                   RELACIONES 
    public function equipo()
    {
        return $this->belongsTo(Equipo::class, 'idEquipo');
    }
}
