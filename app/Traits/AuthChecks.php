<?php

namespace App\Traits;

use Illuminate\Support\Facades\Auth;

trait AuthChecks
{
    protected function hasRole($roles)
    {
        $user = Auth::user();

        if (!$user) return false;

        $roles = is_array($roles) ? $roles : [$roles];

        return $user->hasAnyRole($roles);
    }

    protected function can($permissions)
    {
        $user = Auth::user();

        if (!$user) return false;

        $permissions = is_array($permissions) ? $permissions : [$permissions];

        return collect($permissions)->contains(fn($p) => $user->can($p));
    }
}
