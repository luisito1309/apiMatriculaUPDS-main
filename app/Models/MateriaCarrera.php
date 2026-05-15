<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

 
class MateriaCarrera extends Model
{
    use HasFactory;    protected $table = 'materia_carreras';

    protected $fillable = [
        'idMateria',
        'idCarrera',
    ];

    protected $casts = [
        'idMateria' => 'integer',
        'idCarrera' => 'integer',
    ];

    protected $hidden = ['created_at', 'updated_at'];
 
    //                   RELACIONES 
    // ─── MUCHOS A UNO ─────────────────────────────────────────────────────────

    public function materia()
    {
        return $this->belongsTo(Materia::class, 'idMateria');
    }

    public function carrera()
    {
        return $this->belongsTo(Carrera::class, 'idCarrera');
    }
}
