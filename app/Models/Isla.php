<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\SoftDeletes;
use Illuminate\Support\Str;
 
class Isla extends Model
{
    use HasFactory, SoftDeletes;

    protected $table = 'islas';
    protected $fillable = [
        'nombreIsla',
        'codigoIsla',
        'estado',
    ];
    protected $casts = [
        'nombreIsla' => 'string',
        'codigoIsla' => 'string',
        'estado' => 'boolean',
    ];
    protected $hidden = ['created_at', 'updated_at'];
 
    //                   RELACIONES 
    // UNO A MUCHOS EQUIPOS
    public function equipo()
    {
        return $this->hasMany(Equipo::class, 'idIsla');
    }
 
 
    //               FUNCIONES EXTRAS 
    protected static function booted(): void
    {
        static::creating(function (self $isla) {
            if (empty($isla->codigoIsla)) {
                $isla->codigoIsla = 'ISL-' . strtoupper(substr(uniqid(), -6));
            }
        });
    }
 
}