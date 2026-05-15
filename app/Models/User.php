<?php
// app/Models/User.php
namespace App\Models;
 
use App\Enums\Usuario\PerfilEstado;
use App\Enums\Usuario\Estado as EstadoUsuario;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\SoftDeletes;
use Illuminate\Notifications\Notifiable;
use Illuminate\Foundation\Auth\User as Authenticatable; // Clase base para usuarios autenticables
use Spatie\Permission\Traits\HasRoles; // Para manejo de roles y permisos
use Tymon\JWTAuth\Contracts\JWTSubject; // Para autenticación con JWT


use App\Models\Carrera;
use Database\Seeders\ActividadUsuarioOnlineSeeder;

class User extends Authenticatable implements JWTSubject
{
    use HasFactory, Notifiable, HasRoles, SoftDeletes;

    protected $table = 'users';
    protected $guard_name = 'api';

    // 🔹 Campos asignables masivamente
    protected $fillable = [
        'usuario',
        'nombreCompleto',
        'correo',
        'password',
        'puntajeGlobal',
        'estado',
        'isOnline',
        'perfilEstado',
    ];

    // 🔹 Casts para conversión automática
    protected $casts = [
        'usuario' => 'string',
        'nombreCompleto' => 'string',
        'correo' => 'string',
        'password' => 'hashed',
        'puntajeGlobal' => 'integer',
        'estado' => EstadoUsuario::class,
        'isOnline' => 'boolean',
        'perfilEstado' => PerfilEstado::class,
    ];

    // 🔹 Campos ocultos al convertir a JSON
    protected $hidden = [
        'password',
        'remember_token',
        'created_at',
        'updated_at',
        'deleted_at',
    ];
 
    //                   RELACIONES 
    public function inscripcionCarrera()
    {
        return $this->hasMany(InscripcionCarrera::class, 'idUsuario');
    }

    public function inscripcionMateria()
    {
        return $this->hasMany(InscripcionMateria::class, 'idUsuario');
    }

    public function asignacionDocente()
    {
        return $this->hasMany(AsignacionDocente::class, 'idUsuario');
    }
    public function actividad()
    {
        return $this->hasMany(Actividad::class, 'idUsuario');
    }
    public function certificadoUsuario()
    {
        return $this->hasMany(CertificadoUsuario::class, 'idUsuario');
    }

    public function notificacionUsuario()
    {
        return $this->hasMany(NotificacionUsuario::class, 'idUsuario');
    }

    public function misionUsuario()
    {
        return $this->hasMany(MisionUsuario::class, 'idUsuario');
    }

    public function participacionActividad()
    {
        return $this->hasMany(ParticipacionActividad::class, 'idUsuario');
    }

    public function equipoUsuario()
    {
        return $this->hasMany(EquipoUsuario::class, 'idUsuario');
    }

    public function minijuegoUsuario()
    {
        return $this->hasMany(MinijuegoUsuario::class, 'idUsuario');
    }

    public function usoCarta()
    {
        return $this->hasMany(UsoCarta::class, 'idUsuario');
    }

    public function ranking()
    {
        return $this->hasMany(Ranking::class, 'idUsuario');
    }

 
    // SCOPES 
    public function scopeFilter($query, array $filters)
    {
        $query->when($filters['search'] ?? null, function ($q, $search) {
            $q->where(function ($q) use ($search) {
                $q->where('usuario', 'like', "%{$search}%")
                    ->orWhere('nombreCompleto', 'like', "%{$search}%")
                    ->orWhere('correo', 'like', "%{$search}%");
            });
        });

        $query->when($filters['estado'] ?? null, function ($q, $estado) {
            $q->where('estado', $estado);
        });

        $query->when($filters['perfilEstado'] ?? null, function ($q, $perfilEstado) {
            $q->where('perfilEstado', $perfilEstado);
        });

        $query->when(isset($filters['isOnline']), function ($q) use ($filters) {
            $q->where('isOnline', $filters['isOnline']);
        });

        return $query;
    }






    public function getJWTIdentifier()
    {
        return $this->getKey();
    }

    public function getJWTCustomClaims()
    {
        return [];
    }
 
}
