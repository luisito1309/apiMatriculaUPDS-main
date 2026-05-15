<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\SoftDeletes;

 
class Mision extends Model
{
    use HasFactory, SoftDeletes;

    protected $table = 'misiones';

    protected $fillable = [
        'nombreMision',
        'puntajeMision',
        'estado',
    ];

    protected $casts = [
        'nombreMision' => 'string',
        'puntajeMision' => 'integer',
        'estado' => 'boolean',
    ];

    protected $hidden = ['created_at', 'updated_at'];
 
    //                   RELACIONES 
    //MUCHOS A MUCHOS USERS
    public function misionUsuario()
    {
        return $this->hasMany(MisionUsuario::class, 'idMision');
    }
 
}
