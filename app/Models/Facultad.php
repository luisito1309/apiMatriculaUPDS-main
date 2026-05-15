<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\SoftDeletes;
 
class Facultad extends Model
{
    use HasFactory, SoftDeletes;

    protected $table = 'facultades';
    protected $fillable = [
        'nombreFacultad',
        'estado'
    ];

    protected $casts = [
        'nombreFacultad' => 'string',
        'estado' => 'boolean',
    ];

    protected $hidden = ['created_at', 'updated_at'];
 
    //                   RELACIONES 
    //UNO A MUCHOS CARRERAS
    public function carrera(): HasMany
    {
        return $this->hasMany(Carrera::class, 'idFacultad');
    }
 

}
