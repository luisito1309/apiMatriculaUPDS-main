<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\SoftDeletes;

 
class TipoActividad extends Model
{
    use HasFactory, SoftDeletes;

    protected $table = 'tipo_actividades';

    protected $fillable = [
        'nombreTipoActividad',
        'descripcion',
        'estado',
    ];

    protected $casts = [
        'nombreTipoActividad' => 'string',
        'descripcion' => 'string',
        'estado' => 'boolean',
    ];


    protected $hidden = ['created_at', 'updated_at'];
    
    //                   RELACIONES 
    // UNO A MUCHOS ACTIVIDADES
    public function actividad()
    {
        return $this->hasMany(Actividad::class, 'idTipoActividad');
    }
 
}
