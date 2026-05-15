<?php

namespace App\Models;

use App\Enums\Equipo\Estado as EstadoEquipo;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Support\Str;
 
class Equipo extends Model
{
    use HasFactory;
    protected $table = 'equipos';
    protected $fillable = [
        'idActividad',
        'idIsla',
        'nombreEquipo',
        'codigoEquipo',
        'posicion',
        'vidaEquipo',
        'elixir',
        'estado',
    ];
    protected $casts = [
        'idActividad' => 'integer',
        'idIsla' => 'integer',
        'nombreEquipo' => 'string',
        'codigoEquipo' => 'string',
        'posicion' => 'integer',
        'vidaEquipo' => 'integer',
        'elixir' => 'integer',
        'estado' => EstadoEquipo::class,
    ];
    protected $hidden = ['created_at', 'updated_at'];
 
    //                   RELACIONES 
    // ─── MUCHOS A UNO ─────────────────────────────────────────────────────────

    public function actividad()
    {
        return $this->belongsTo(Actividad::class, 'idActividad');
    }

    public function isla()
    {
        return $this->belongsTo(Isla::class, 'idIsla');
    }

    // ─── UNO A MUCHOS ─────────────────────────────────────────────────────────

    public function equipoUsuario()
    {
        return $this->hasMany(EquipoUsuario::class, 'idEquipo');
    }

    public function equipoIntentoCarta()
    {
        return $this->hasMany(EquipoIntentoCarta::class, 'idEquipo');
    }

    public function historialElixir()
    {
        return $this->hasMany(HistorialElixir::class, 'idEquipo');
    }

    public function accionAtacante()
    {
        return $this->hasMany(Acciones::class, 'idEquipoAtacante');
    }

    public function accionDefensor()
    {
        return $this->hasMany(Acciones::class, 'idEquipoDefensor');
    }

    // ----------------------------------------------------------
    //               FUNCIONES EXTRAS
    // ----------------------------------------------------------
    // ─── Booted ───────────────────────────────────────────────────────────────

    protected static function booted(): void
    {
        static::creating(function (self $model) {
            if (empty($model->codigoEquipo)) {
                $model->codigoEquipo = 'EQ-' . strtoupper(substr(uniqid(), -6));
            }
        });
    }
}