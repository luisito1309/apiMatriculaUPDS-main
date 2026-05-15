<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class BackupLog extends Model
{
    use HasFactory;

    protected $table = 'backup_logs';

    protected $fillable = [
        'idUsuario',
        'accion',
        'nombreArchivo',
        'tamañoBytes',
        'ip',
        'userAgent',
        'exitoso',
        'mensaje',
        'detalle',
    ];

    protected $casts = [
        'idUsuario' => 'integer',
        'accion' => 'string',
        'nombreArchivo' => 'string',
        'tamañoBytes' => 'integer',
        'ip' => 'string',
        'userAgent' => 'string',
        'exitoso' => 'boolean',
        'mensaje' => 'string',
        'detalle' => 'array',
    ];

    protected $hidden = ['updated_at'];

    // ─── MUCHOS A UNO ─────────────────────────────────────────────────────────
    public function usuario()
    {
        return $this->belongsTo(User::class, 'idUsuario');
    }
}