<?php

namespace App\Models;

use App\Enums\PeriodoAcademico\Sistema;
use App\Enums\PeriodoAcademico\Mes;
use App\Enums\PeriodoAcademico\Temporada;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\SoftDeletes;
 
class PeriodoAcademico extends Model
{
    use SoftDeletes;
    use HasFactory;
    protected $table = 'periodo_academicos';

    protected $fillable = [
        'nombrePeriodo',
        'mes',
        'sistema',
        'temporada',
        'estado',
    ];

    protected $casts = [
        'nombrePeriodo' => 'string',
        'mes' => Mes::class,
        'sistema' => Sistema::class,
        'temporada' => Temporada::class,
        'estado' => 'boolean',
    ];

    protected $hidden = ['created_at', 'updated_at'];
 
    //                   RELACIONES 
    // UNO A MUCHOS MATERIA OFERTADAS
    public function materiasOfertada()
    {
        return $this->hasMany(MateriaOfertada::class, 'idPeriodo');
    }

 
}
