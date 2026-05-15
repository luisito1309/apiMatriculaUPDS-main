<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\SoftDeletes;
 
class Carrera extends Model
{
    use HasFactory, SoftDeletes;

    protected $table = 'carreras';


    protected $fillable = [
        'idFacultad',
        'nombreCarrera',
        'descripcion',
        'estado',
    ];

    protected $casts = [
        'idFacultad' => 'integer',
        'nombreCarrera' => 'string',
        'descripcion' => 'string',
        'estado' => 'boolean',
    ];

    protected $hidden = ['created_at', 'updated_at'];
 
    //                   RELACIONES  
    // ─── MUCHOS A UNO ─────────────────────────────────────────────────────────

    public function facultad()
    {
        return $this->belongsTo(Facultad::class, 'idFacultad');
    }

    // ─── UNO A MUCHOS ─────────────────────────────────────────────────────────

    public function inscripcionCarrera()
    {
        return $this->hasMany(InscripcionCarrera::class, 'idCarrera');
    }

    public function materiaCarrera()
    {
        return $this->hasMany(MateriaCarrera::class, 'idCarrera');
    }

    // ─── MUCHOS A MUCHOS ──────────────────────────────────────────────────────

    public function materias()
    {
        return $this->belongsToMany(Materia::class, 'materia_carreras', 'idCarrera', 'idMateria');
    }
    public function scopeFilter($query, array $filters)
    {
        // 🔍 Búsqueda global
        $query->when($filters['search'] ?? null, function ($q, $search) {
            $q->where(function ($sub) use ($search) {
                $sub->where('nombreCarrera', 'like', "%{$search}%")
                    ->orWhere('descripcion', 'like', "%{$search}%")
                    ->orWhereHas('facultad', function ($f) use ($search) {
                        $f->where('nombreFacultad', 'like', "%{$search}%");
                    });
            });
        });

        // 🎯 Filtros específicos
        $query->when($filters['idFacultad'] ?? null, fn($q, $v) => $q->where('idFacultad', $v));
        $query->when($filters['nombreCarrera'] ?? null, fn($q, $v) => $q->where('nombreCarrera', 'like', "%{$v}%"));

        // 🔘 Estado (boolean)
        $query->when(isset($filters['estado']) && $filters['estado'] !== '', function ($q) use ($filters) {
            $q->where('estado', filter_var($filters['estado'], FILTER_VALIDATE_BOOLEAN));
        });

        return $query;
    }
}
