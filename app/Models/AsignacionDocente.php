<?php

namespace App\Models;

use App\Enums\MateriaDocente\Tipo;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
 

class AsignacionDocente extends Model
{
    use HasFactory;
    protected $table = 'asignacion_docentes';

    protected $fillable = [
        'idMateriaOfertada',
        'idUsuario',
        'fechaInicio',
        'fechaFin',
    ];

    protected $casts = [
        'idMateriaOfertada' => 'integer',
        'idUsuario' => 'integer',
        'fechaInicio' => 'date:Y-m-d',
        'fechaFin' => 'date:Y-m-d',
    ];

    protected $hidden = ['created_at', 'updated_at'];

 
    //                   RELACIONES 
    // ─── MUCHOS A UNO ─────────────────────────────────────────────────────────

    public function materiaOfertada()
    {
        return $this->belongsTo(MateriaOfertada::class, 'idMateriaOfertada');
    }

    public function usuario()
    {
        return $this->belongsTo(User::class, 'idUsuario');
    }    
}
