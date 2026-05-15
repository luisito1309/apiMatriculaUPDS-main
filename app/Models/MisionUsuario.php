<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use App\Enums\MisionUsuario\Estado;

 
class MisionUsuario extends Model
{
    use HasFactory;

    protected $table = 'mision_usuarios';


    protected $fillable = [
        'idMision',
        'idUsuario',
        'fechaHoraRealizado',
        'estado',
    ];
    protected $casts = [
        'idMision' => 'integer',
        'idUsuario' => 'integer',
        'fechaHoraRealizado' => 'datetime',
        'estado' => Estado::class,
    ];

    protected $hidden = ['created_at', 'updated_at'];
 
    //                   RELACIONES 
    // ─── MUCHOS A UNO ─────────────────────────────────────────────────────────

    public function mision()
    {
        return $this->belongsTo(Mision::class, 'idMision');
    }

    public function usuario()
    {
        return $this->belongsTo(User::class, 'idUsuario');
    }
 
}
