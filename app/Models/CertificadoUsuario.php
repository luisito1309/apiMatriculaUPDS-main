<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
 

class CertificadoUsuario extends Model
{
    use HasFactory;
    protected $table = 'certificado_usuarios';

    protected $fillable = [
        'idCertificado',
        'idUsuario',
        'codigoCertificadoUsuario',
        'fechaHoraRecibido',
    ];

    protected $casts = [
        'idCertificado' => 'integer',
        'idUsuario' => 'integer',
        'codigoCertificadoUsuario' => 'string',
        'fechaHoraRecibido' => 'datetime',
    ];

    protected $hidden = ['created_at', 'updated_at'];

 
    //                   RELACIONES 
    // ─── MUCHOS A UNO ─────────────────────────────────────────────────────────

    public function certificado()
    {
        return $this->belongsTo(Certificado::class, 'idCertificado');
    }

    public function usuario()
    {
        return $this->belongsTo(User::class, 'idUsuario');
    }
 

    // ─── Booted ───────────────────────────────────────────────────────────────

    protected static function booted(): void
    {
        static::creating(function (self $model) {
            if (empty($model->codigoCertificadoUsuario)) {
                $model->codigoCertificadoUsuario = 'CUSR-' . strtoupper(substr(uniqid(), -6));
            }
        });
    }
}
