<?php

use App\Models\Actividad;
use App\Models\Equipo;
use App\Models\User;
use Illuminate\Support\Facades\Broadcast;
use Illuminate\Support\Facades\Auth;

Broadcast::channel('user.{id}', function (User $user, int $id) {
    return (int) $user->id === $id;
});

Broadcast::channel('ranking.{idActividad}', function (User $user, int $idActividad) {

    $actividad = \App\Models\Actividad::with('materiaOfertada')
        ->find($idActividad);

    if (!$actividad) return false;

    $materia = $actividad->materiaOfertada;

    // 🔓 global
    if (!$materia) {
        return Auth::check();;
    }

    // 🔒 validación por materia
    if ($user->hasRole('Estudiante')) {
        return \App\Models\InscripcionMateria::where('idMateriaOfertada', $materia->id)
            ->where('idUsuario', $user->id)
            ->exists();
    }

    if ($user->hasRole('Docente')) {
        return \App\Models\AsignacionDocente::where('idMateriaOfertada', $materia->id)
            ->where('idUsuario', $user->id)
            ->exists();
    }

    return false;
});

Broadcast::channel('grupal.{idActividad}', function (User $user, int $idActividad) {

    $actividad = \App\Models\Actividad::with('materiaOfertada')
        ->find($idActividad);

    if (!$actividad) return false;

    $materia = $actividad->materiaOfertada;

    // 🔓 global
    if (!$materia) {
        return Auth::check();
    }

    // 🔒 validación por materia
    if ($user->hasRole('Estudiante')) {
        return \App\Models\InscripcionMateria::where('idMateriaOfertada', $materia->id)
            ->where('idUsuario', $user->id)
            ->exists();
    }

    if ($user->hasRole('Docente')) {
        return \App\Models\AsignacionDocente::where('idMateriaOfertada', $materia->id)
            ->where('idUsuario', $user->id)
            ->exists();
    }

    return false;
});

// channels.php
Broadcast::channel('actividad.{idActividad}', function (User $user, int $idActividad) {
    $actividad = \App\Models\Actividad::with('materiaOfertada')->find($idActividad);
    if (!$actividad) return false;

    $materia = $actividad->materiaOfertada;

    $autorizado = false;

    if (!$materia) {
        $autorizado = Auth::check();
    } elseif ($user->hasRole('Estudiante')) {
        $autorizado = \App\Models\InscripcionMateria::where('idMateriaOfertada', $materia->id)
            ->where('idUsuario', $user->id)->exists();
    } elseif ($user->hasRole('Docente')) {
        $autorizado = \App\Models\AsignacionDocente::where('idMateriaOfertada', $materia->id)
            ->where('idUsuario', $user->id)->exists();
    }

    if (!$autorizado) return false;

    // ✅ PRESENCE CHANNEL: devolver array con datos del usuario
    return [
        'id'             => $user->id,
        'usuario'        => $user->usuario,
        'nombreCompleto' => $user->nombreCompleto ?? '',
        'rol'            => $user->getRoleNames()->first() ?? '',
    ];
});
