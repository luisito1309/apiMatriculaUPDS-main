<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Tymon\JWTAuth\Facades\JWTAuth;
use Illuminate\Support\Facades\Auth;

class BroadcastJwtMiddleware
{
    /**
     * Este middleware intercepta la petición de autenticación de broadcasting.
     * Echo envía el token JWT en el header Authorization.
     * Aquí autenticamos el usuario para que channels.php pueda verificarlo.
     */
    public function handle(Request $request, Closure $next)
    {
        try {
            // Autenticamos al usuario con el token JWT
            $user = JWTAuth::parseToken()->authenticate();

            if ($user) {
                // Seteamos el usuario en el guard 'api' para que Broadcast lo encuentre
                Auth::guard('api')->setUser($user);
            }
        } catch (\Exception $e) {
            return response()->json(['message' => 'No autorizado para broadcasting'], 401);
        }

        return $next($request);
    }
}
