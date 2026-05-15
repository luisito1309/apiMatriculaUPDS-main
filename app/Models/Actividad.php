<?php

namespace App\Models;

use App\Traits\AuthChecks;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\SoftDeletes;
use App\Enums\Actividades\EstadoActividad;
use Illuminate\Support\Facades\Auth;


class Actividad extends Model
{
    use HasFactory, SoftDeletes, AuthChecks;
    protected $table = 'actividades'; 
        protected $fillable = [
        'idTipoActividad',
        'idMateriaOfertada',
        'idMinijuego',
        'idUsuario',
        'nombreActividad',
        'descripcion',
        'codigoActividad',
        'isGlobal',
        'tiempoMinutos',
        'intentoMaximo',
        'puntajeActividad',
        'estadoActividad',
        'fechaHoraInicio',
        'fechaHoraFin',
        'preguntasAleatorias',
        'respuestasAleatorias',
    ];

    protected $casts = [
        'idTipoActividad' => 'integer',
        'idMateriaOfertada' => 'integer',
        'idMinijuego' => 'integer',
        'idUsuario' => 'integer',
        'nombreActividad' => 'string',
        'descripcion' => 'string',
        'isGlobal' => 'boolean',
        'tiempoMinutos' => 'integer',
        'intentoMaximo' => 'integer',
        'puntajeActividad' => 'integer',
        'estadoActividad' => estadoActividad::class,
        'fechaHoraInicio' => 'datetime',
        'fechaHoraFin' => 'datetime',
        'codigoActividad' => 'string',
        'preguntasAleatorias' => 'boolean',
        'respuestasAleatorias' => 'boolean',
    ];
    protected $hidden = ['created_at', 'updated_at'];

 
    //                   RELACIONES 
    // ─── MUCHOS A UNO ─────────────────────────────────────────────────────────

    public function tipoActividad()
    {
        return $this->belongsTo(TipoActividad::class, 'idTipoActividad');
    }

    public function materiaOfertada()
    {
        return $this->belongsTo(MateriaOfertada::class, 'idMateriaOfertada');
    }

    public function minijuego()
    {
        return $this->belongsTo(Minijuego::class, 'idMinijuego');
    }
    public function usuario()
    {
        return $this->belongsTo(User::class, 'idUsuario');
    }

    // ─── UNO A MUCHOS ─────────────────────────────────────────────────────────

    public function pregunta()
    {
        return $this->hasMany(Pregunta::class, 'idActividad');
    }

    public function participacionActividad()
    {
        return $this->hasMany(ParticipacionActividad::class, 'idActividad');
    }

    public function equipo()
    {
        return $this->hasMany(Equipo::class, 'idActividad');
    }

    public function actividadMinijuegoElixir()
    {
        return $this->hasMany(ActividadMinijuegoElixir::class, 'idActividad');
    }

    public function ranking()
    {
        return $this->hasMany(Ranking::class, 'idActividad');
    }

    public function equipoIntentoCarta()
    {
        return $this->hasMany(EquipoIntentoCarta::class, 'idActividad');
    }

    public function minijuegoUsuario()
    {
        return $this->hasMany(MinijuegoUsuario::class, 'idActividad');
    }

    // SCOPES FILTROS
    public function scopeFilter($query, array $filters)
    {
        return $query
            ->when($filters['search'] ?? null, function ($q, $search) {
                $q->where(function ($q) use ($search) {
                    $q->where('nombreActividad', 'like', "%{$search}%")
                        ->orWhere('codigoActividad', 'like', "%{$search}%")
                        ->orWhereHas(
                            'materiaOfertada.materia',
                            fn($q2) => $q2->where('nombreMateria', 'like', "%{$search}%")
                        );
                });
            })
            ->when($filters['estadoActividad'] ?? null, function ($q, $estado) {
                is_array($estado)
                    ? $q->whereIn('estadoActividad', $estado)
                    : $q->where('estadoActividad', $estado);
            })
            ->when(
                $filters['idTipoActividad'] ?? null,
                fn($q, $id) => $q->where('idTipoActividad', $id)
            )
            ->when(
                $filters['idMateriaOfertada'] ?? null,
                fn($q, $id) => $q->where('idMateriaOfertada', $id)
            )
            ->when(
                $filters['isGlobal'] ?? null,
                fn($q, $val) => $q->where('isGlobal', $val)
            );
    }

    public function scopeVisiblePara($query, $user = null)
    {
        $user = $user ?? Auth::user();

        // 🔥 ADMIN → ve todo
        if ($user && $user->hasAnyRole(['Admin'])) {
            return $query;
        }

        return $query->where(function ($q) use ($user) {
            $q->whereNull('idMateriaOfertada')
                ->orWhere(function ($q) use ($user) {
                    $q->whereHas('materiaOfertada.inscripcionMateria', function ($q) use ($user) {
                        $q->where('idUsuario', $user->id);
                    })
                        ->orWhereHas('materiaOfertada.asignacionDocente', function ($q) use ($user) {
                            $q->where('idUsuario', $user->id);
                        });
                });
        });
    }
 
    //                  FUNCIONES EXTRAS 
    protected static function booted(): void
    {
        static::creating(function (self $model) {
            if (empty($model->codigoActividad)) {
                $model->codigoActividad = 'ACT-' . strtoupper(substr(uniqid(), -6));
            }
        });
    }
}