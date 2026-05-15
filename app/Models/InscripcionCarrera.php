<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
 
class InscripcionCarrera extends Model
{
    use HasFactory;

    protected $table = 'inscripcion_carreras';
    protected $fillable = [
        'idUsuario',
        'idCarrera',
        'fechaInscripcion',
        'estado',
    ];

    protected $casts = [
        'idUsuario' => 'integer',
        'idCarrera' => 'integer',
        'fechaInscripcion' => 'date:Y-m-d',
        'estado' => 'boolean',
    ];

    protected $hidden = ['created_at', 'updated_at'];
 
    //                   RELACIONES 
    // MUCHOS A UNO ESTUDIANTE
    public function usuario()
    {
        return $this->belongsTo(User::class, 'idUsuario');
    }

    public function carrera()
    {
        return $this->belongsTo(Carrera::class, 'idCarrera');
    }
 
}
