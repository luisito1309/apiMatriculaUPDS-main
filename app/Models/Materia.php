<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\SoftDeletes;
 
class Materia extends Model
{
    use HasFactory, SoftDeletes;
    protected $table = 'materias';


    protected $fillable = [
        'nombreMateria',
        'descripcion',
        'estado'
    ];

    protected $casts = [
        'nombreMateria' => 'string',
        'descripcion' => 'string',
        'estado' => 'boolean',
    ];

    protected $hidden = ['created_at', 'updated_at']; 

    //                   RELACIONES 
    // UNO A MUCHOS MATERIAHABILITADA
    public function materiasOfertada()
    {
        return $this->hasMany(MateriaOfertada::class, 'idMateria');
    }
    // UNO A MUCHOS MATERIA CARRERA
    public function materiaCarrera()
    {
        return $this->hasMany(MateriaCarrera::class, 'idMateria');
    }

    // MUCHOS A MUCHOS CARRERAS
    public function carreras()
    {
        return $this->belongsToMany(Carrera::class, 'materia_carreras', 'idMateria', 'idCarrera')
            ->withTimestamps();
    }
 
}
