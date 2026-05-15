<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\SoftDeletes;
use Illuminate\Support\Str;
use Spatie\Permission\Traits\HasRoles;
use App\Enums\MateriaOfertada\Estado;
use App\Enums\MateriaOfertada\Turno;
 
class MateriaOfertada extends Model
{
    use HasFactory, SoftDeletes;
    protected $table = 'materia_ofertadas';

    protected $fillable = [
        'idMateria',
        'idPeriodo',
        'gestion',
        'codigoMateriaOfertada',
        'turno',
        'fechaInicio',
        'fechaFin',
        'capacidad',
        'estado',
    ];

    protected $casts = [
        'idMateria' => 'integer',
        'idPeriodo' => 'integer',
        'gestion' => 'string',
        'codigoMateriaOfertada' => 'string',
        'turno' => Turno::class,
        'fechaInicio' => 'date:Y-m-d',
        'fechaFin' => 'date:Y-m-d',
        'capacidad' => 'integer',
        'estado' => 'boolean',
    ];

    protected $hidden = ['created_at', 'updated_at'];
 
    //                   RELACIONES 
    // ─── MUCHOS A UNO ─────────────────────────────────────────────────────────

    public function materia()
    {
        return $this->belongsTo(Materia::class, 'idMateria');
    }

    public function periodoAcademico()
    {
        return $this->belongsTo(PeriodoAcademico::class, 'idPeriodo');
    }

    // ─── UNO A MUCHOS ─────────────────────────────────────────────────────────

    public function inscripcionMateria()
    {
        return $this->hasMany(InscripcionMateria::class, 'idMateriaOfertada');
    }

    public function asignacionDocente()
    {
        return $this->hasMany(AsignacionDocente::class, 'idMateriaOfertada');
    }

    public function actividad()
    {
        return $this->hasMany(Actividad::class, 'idMateriaOfertada');
    } 

    // Fix en scopeFilter: reemplazar estadoTexto por estado (boolean)
    public function scopeFilter($query, array $filters)
    {
        return $query
            ->when($filters['search'] ?? null, function ($q, $search) {
                $q->where(function ($q) use ($search) {
                    $q->orWhereHas('periodoAcademico', fn($q2) =>
                        $q2->where('mes', 'like', "%{$search}%"))
                        ->orWhereHas('materia', fn($q2) =>
                            $q2->where('nombreMateria', 'like', "%{$search}%"))
                        ->orWhere('turno', 'like', "%{$search}%")
                        ->orWhere('codigoMateriaOfertada', 'like', "%{$search}%");
                });
            })
            ->when(
                isset($filters['estado']),
                fn($q) =>
                $q->where('estado', $filters['estado'])
            );
    }
    
    // ----------------------------------------------------------
    //               FUNCIONES EXTRAS
    // ----------------------------------------------------------
    protected static function booted(): void
    {
        static::creating(function (self $model) {
            if (empty($model->codigoMateriaOfertada)) {
                $model->codigoMateriaOfertada = 'MO-' . strtoupper(substr(uniqid(), -6));
            }
        });
    }
}
