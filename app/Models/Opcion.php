<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
 
class Opcion extends Model
{
    use HasFactory;

    protected $table = 'opciones';
    protected $fillable = [
        'idPregunta',
        'textoOpcion',
        'esCorrecta',
        'idPin',
    ];

    protected $casts = [
        'idPregunta' => 'integer',
        'textoOpcion' => 'string',
        'esCorrecta' => 'boolean',
        'idPin' => 'string',
    ];
    protected $hidden = ['created_at', 'updated_at'];
 
    //                   RELACIONES 
    // ─── MUCHOS A UNO ─────────────────────────────────────────────────────────

    public function pregunta()
    {
        return $this->belongsTo(Pregunta::class, 'idPregunta');
    }

}
