<?php
// app/Models/Certificado.php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsToMany;
use App\Enums\Certificado\TipoCertificado;
use Illuminate\Database\Eloquent\SoftDeletes;
 
class Certificado extends Model
{
    use HasFactory, SoftDeletes;

    protected $table = 'certificados';

    protected $fillable = [
        'tipoCertificado',
        'tituloCertificado',
        'codigoCertificado',
        'descripcion',
        'estado',
    ];

    protected $casts = [
        'tipoCertificado' => TipoCertificado::class,
        'tituloCertificado' => 'string',
        'codigoCertificado' => 'string',
        'descripcion' => 'string',
        'estado' => 'boolean',
    ];
    protected $hidden = ['created_at', 'updated_at'];
 
    //                   RELACIONES 
    // MUCHOS A MUCHOS USER ESTUDIANTES
    public function estudiantes()
    {
        return $this->belongsToMany(User::class, 'certificado_estudiantes', 'idCertificado', 'idUsuario')
            ->withPivot('codigoCertificadoEstudiante', 'fechaRecibido', 'horaRecibido')
            ->withTimestamps();
    }

    public function certificadoUsuario()
    {
        return $this->hasMany(CertificadoUsuario::class, 'idCertificado');
    }
 
    // SCOPES
    public function scopeFilter($query, array $filters)
    {
        $query->when($filters['search'] ?? null, function ($q, $search) {
            $q->where(function ($q) use ($search) {
                $q->where('tituloCertificado', 'like', "%{$search}%")
                    ->orWhere('codigoCertificado', 'like', "%{$search}%")
                    ->orWhere('descripcion', 'like', "%{$search}%");
            });
        });

        $query->when($filters['tipoCertificado'] ?? null, function ($q, $tipo) {
            $q->where('tipoCertificado', $tipo);
        });

        $query->when(isset($filters['estado']), function ($q) use ($filters) {
            $q->where('estado', $filters['estado']);
        });

        return $query;
    }


    // FUNCIONES EXTRAS 
    protected static function booted(): void
    {
        static::creating(function (self $certificado) {
            if (empty($certificado->codigoCertificado)) {
                $certificado->codigoCertificado = 'CERT-' . strtoupper(substr(uniqid(), -6));
            }
        });
    }

}
