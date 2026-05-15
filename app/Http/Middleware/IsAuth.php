<?php
// app/Http/Middleware/IsAuth.php
namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;
use Tymon\JWTAuth\Facades\JWTAuth;
use Tymon\JWTAuth\Exceptions\TokenExpiredException;
use Tymon\JWTAuth\Exceptions\TokenInvalidException;
use Tymon\JWTAuth\Exceptions\JWTException;

class IsAuth
{
    public function handle(Request $request, Closure $next, ...$permissions): Response
    {
        try {
            // Obtenemos el usuario autenticado desde el token
            $user = JWTAuth::parseToken()->authenticate();


            if (!$user) {
                return response()->json(['message' => 'Usuario no encontrado'], 404);
            }


            // Si se especifican permisos, los validamos
            if ($permissions) {
                $hasPermission = false;

                foreach ($permissions as $perm) {
                    if ($user->can($perm)) {
                        $hasPermission = true;
                        break;
                    }
                }

                if (!$hasPermission) {
                    return response()->json([
                        'message' => 'No tienes permisos para acceder a este recurso'
                    ], 403);
                }
            }

            // Guardamos el usuario en la request
            $request->merge(['user' => $user]);
        } catch (TokenExpiredException $e) {
            return response()->json(['message' => 'El token ha expirado, inicia sesión nuevamente'], 401);
        } catch (TokenInvalidException $e) {
            return response()->json(['message' => 'El token es inválido'], 401);
        } catch (JWTException $e) {
            return response()->json(['message' => 'No se proporcionó token'], 401);
        } catch (\Exception $e) {
            return response()->json(['message' => 'Error de autenticación', 'error' => $e->getMessage()], 500);
        }

        return $next($request);
    }
}
