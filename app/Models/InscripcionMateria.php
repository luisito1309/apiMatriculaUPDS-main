<?php

namespace App\Models;

use App\Enums\InscripcionMateria\Estado;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Support\Facades\DB;
 
class InscripcionMateria extends Model
{
    use HasFactory;
    protected $table = 'inscripcion_materias';


    protected $fillable = [
        'idMateriaOfertada',
        'idUsuario',
        'puntajeObtenido',
        'estado',
    ];

    protected $casts = [
        'idMateriaOfertada' => 'integer',
        'idUsuario' => 'integer',
        'puntajeObtenido' => 'integer',
        'estado' => Estado::class,
    ];
    protected $hidden = ['created_at', 'updated_at'];
 
    //                   RELACIONES 
    // ─── MUCHOS A UNO ─────────────────────────────────────────────────────────

    public function materiaOfertada()
    {
        return $this->belongsTo(MateriaOfertada::class, 'idMateriaOfertada');
    }

    public function usuario()
    {
        return $this->belongsTo(User::class, 'idUsuario');
    }

    // ─── Scopes ───────────────────────────────────────────────────────────────
    public function scopeFilter($query, array $filters)
    {
        return $query
            ->when($filters['search'] ?? null, function ($q, $search) {
                $q->where(function ($q) use ($search) {
                    $q->orWhereHas('materiaOfertada', fn($q2) =>
                        $q2->where('codigoMateriaOfertada', 'like', "%{$search}%"))
                        ->orWhereHas('materiaOfertada.materia', fn($q2) =>
                            $q2->where('nombreMateria', 'like', "%{$search}%"))
                        ->orWhereHas('materiaOfertada.periodoAcademico', fn($q2) =>
                            $q2->where('mes', 'like', "%{$search}%"))
                        ->orWhereHas('usuario', fn($q2) =>
                            $q2->where('nombreCompleto', 'like', "%{$search}%")
                                ->orWhere('usuario', 'like', "%{$search}%"));
                });
            })
            ->when(
                isset($filters['estado']),
                fn($q) => $q->where('estado', $filters['estado'])
            )
            ->when(
                $filters['idMateriaOfertada'] ?? null,
                fn($q, $id) => $q->where('idMateriaOfertada', $id)
            )
            ->when(
                $filters['idUsuario'] ?? null,
                fn($q, $id) => $q->where('idUsuario', $id)
            );
    }
}
