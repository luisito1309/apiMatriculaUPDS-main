<?php

namespace App\Models;

use App\Enums\Cartas\TipoCarta;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\SoftDeletes;
use Illuminate\Support\Str;
 
class Carta extends Model
{
    use HasFactory, SoftDeletes;

    protected $table = 'cartas';
    protected $fillable = [
        'nombreCarta',
        'descripcionCarta',
        'codigoCarta',
        'tipoCarta',
        'costoElixir',
        'daño',
        'duracionDaño',
        'dañoBloqueado',
        'usoMaximo',
        'estado',
    ];
    protected $casts = [
        'nombreCarta' => 'string',
        'descripcionCarta' => 'string',
        'codigoCarta' => 'string',
        'tipoCarta' => TipoCarta::class,
        'costoElixir' => 'integer',
        'daño' => 'integer',
        'duracionDaño' => 'integer',
        'dañoBloqueado' => 'integer',
        'usoMaximo' => 'integer',
        'estado' => 'boolean',
    ];
    
    protected $hidden = ['created_at', 'updated_at'];
 
    //                   RELACIONES 
    // UNO A MUCHOS ACCIONES
    public function equipoIntentosCarta()
    {
        return $this->hasMany(EquipoIntentoCarta::class, 'idCarta');
    }

    public function usoCarta()
    {
        return $this->hasMany(UsoCarta::class, 'idCarta');
    }
 
    //               FUNCIONES EXTRAS 
    protected static function booted(): void
    {
        static::creating(function (self $carta) {
            if (empty($carta->codigoCarta)) {
                $carta->codigoCarta = 'CRT-' . strtoupper(substr(uniqid(), -6));
            }
        });
    }
 
}
