<?php

namespace App\Http\Controllers\Api;

use App\Enums\Usuario\Estado;
use App\Http\Controllers\Controller;
use App\Models\Config;
use Illuminate\Http\Request;
use App\Models\User;
use App\Services\NotificationService;
use Illuminate\Support\Facades\Hash;
use Tymon\JWTAuth\Facades\JWTAuth;
use Spatie\Permission\Models\Role;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\DB;
use App\Services\SettingsService;

class AuthController extends BaseController
{
    // ---------------------- REGISTRO ----------------------
    public function register(Request $request)
    {
        return $this->handle(function () use ($request) {
            $data = $request->validate([
                'usuario' => 'required|string|unique:users,usuario|max:30',
                'password' => 'required|string|min:8',
            ]);

            $user = DB::transaction(function () use ($data) {
                $newUser = User::create([
                    'usuario' => $data['usuario'],
                    'password' => Hash::make($data['password']),
                    'puntajeGlobal' => 0,
                    'estado' => 'activo', 
                    'isOnline' => true,
                ]);


                $role = Role::firstOrCreate([
                    'name' => 'Estudiante',
                    'guard_name' => 'api'
                ]);

                $newUser->assignRole($role);

                // 👤 Notificación de bienvenida
                NotificationService::send($newUser, NotificationService::BIENVENIDA, [
                    'usuario' => $newUser->usuario,
                    'rol' => 'Estudiante',
                ]);
                
                return $newUser;
                  
            });

            $token = JWTAuth::fromUser($user);

            return $this->stored([
                'token' => [
                    'access_token' => $token,
                    'token_type' => 'bearer',
                    'expires_in' => JWTAuth::factory()->getTTL() * 60,
                ],
                'user' => $this->formatUserResponse($user),
            ], 'Usuario registrado correctamente.');
        });
    }

    // ---------------------- LOGIN ----------------------

    public function login(Request $request)
    {
        // TEMPORAL: sacar del handle para ver el error real
        // 1. Validar formato
        $credentials = $request->validate([
            'usuario' => 'required|string',
            'password' => 'required|string|min:5',
        ]);

        // 2. Verificar credenciales
        $user = User::where('usuario', $request->usuario)->first();

        if (!$user || !Hash::check($request->password, $user->password)) {
            return response()->json(['message' => 'Credenciales inválidas.'], 401);
        }

        // 3. Verificar estado
        if ($user->estado === Estado::SUSPENDIDO) {
            return response()->json(['message' => 'Tu cuenta está suspendida.'], 403);
        }

        // 4. Generar token JWT
        if (!$token = JWTAuth::attempt($credentials)) {
            return response()->json(['message' => 'Credenciales inválidas.'], 401);
        }

        /** @var User $user */
        $user = Auth::user();
        $user->update([
            'estado' => 'activo',
            'isOnline' => true,
        ]);

        // 🔐 Notificación de inicio de sesión (solo dispositivo)
        NotificationService::send($user, NotificationService::INICIO_SESION);


        //$user->load(['inscripcion_carreras']);

        return response()->json([
            'status' => 'success',
            'message' => 'Inicio de sesión exitoso.',
            'data' => [
                'token' => [
                    'access_token' => $token,
                    'token_type' => 'bearer',
                    'expires_in' => JWTAuth::factory()->getTTL() * 60,
                ],
                'user' => $this->formatUserResponseLogin($user),
            ],
        ], 200);
    }


    // ---------------------- PERFIL ----------------------
    public function getUser()
    {
        /** @var User $user */
        $user = Auth::user();

        if (!$user) {
            abort(401, 'Usuario no autenticado.');
        }

        //$user->load(['carreras']);

        return response()->json([
            'status' => 'success',
            'code' => 200,
            'message' => 'Información del usuario obtenida.',
            'data' => ['user' => $this->formatUserResponse($user)],
            'timestamp' => now()->toISOString(),
        ], 200);
    }

    // ---------------------- LOGOUT ----------------------
    public function logout()
    {
        /** @var User $user */
        $user = Auth::user();

        if ($user) {
            $user->update(['isOnline' => false]);
        }

        JWTAuth::invalidate(JWTAuth::getToken());

        return response()->json([
            'status' => 'success',
            'code' => 200,
            'message' => 'Sesión cerrada correctamente.',
            'timestamp' => now()->toISOString(),
        ], 200);
    }

    // ---------------------- REFRESH ----------------------
    public function refresh()
    {
        // El Global Handler atrapará errores de token inválido aquí automáticamente
        $newToken = JWTAuth::refresh(JWTAuth::getToken());

        return response()->json([
            'status' => 'success',
            'code' => 200,
            'message' => 'Token refrescado.',
            'data' => [
                'access_token' => $newToken,
                'token_type' => 'bearer',
                'expires_in' => JWTAuth::factory()->getTTL() * 60,
            ],
            'timestamp' => now()->toISOString(),
        ], 200);
    }

    public function updateUser(Request $request)
    {
        return $this->handle(function () use ($request) {
            /** @var User $user */
            $user = Auth::user();

            $data = $this->validateRequest($request->all(), [
                'nombreCompleto' => 'sometimes|string|max:255',
                'correo' => 'sometimes|email|unique:users,correo,' . $user->id,
                'password' => 'sometimes|string|min:6',
            ]);

            if (isset($data['password'])) {
                $data['password'] = bcrypt($data['password']);
            }

            // Calcular perfilEstado automáticamente
            $nombreCompleto = $data['nombreCompleto'] ?? $user->nombreCompleto;
            $correo = $data['correo'] ?? $user->correo;

            $data['perfilEstado'] = ($nombreCompleto && $correo)
                ? \App\Enums\Usuario\PerfilEstado::COMPLETO
                : \App\Enums\Usuario\PerfilEstado::INCOMPLETO;

            $user->update($data);

            return $this->updated(
                $this->formatUserResponse($user->fresh()),
                'Perfil actualizado correctamente'
            );
        });
    }
    private function formatUserResponse($user)
    {
        return [
            'id' => $user->id,
            'usuario' => $user->usuario,
            'nombreCompleto' => $user->nombreCompleto,
            'correo' => $user->correo,
            'puntajeGlobal' => $user->puntajeGlobal,
            'estado' => $user->estado?->value,
            'perfilEstado' => $user->perfilEstado?->value ?? 'sin_perfil',
            'isOnline' => $user->isOnline,
            'roles' => $user->getRoleNames(),
            'permissions' => $user->getAllPermissions()->pluck('name'),
        ];
    }


    // Método auxiliar para no repetir la estructura del usuario
    private function formatUserResponseLogin($user)
    {
        return [
            'id' => $user->id,
            'usuario' => $user->usuario,
            'estado' => $user->estado,
            //'perfilEstado' => $user->perfilEstado?->value,
            'isOnline' => $user->isOnline,
            'puntajeGlobal' => $user->puntajeGlobal,
            'roles' => $user->getRoleNames(),
            'permissions' => $user->getAllPermissions()->pluck('name'),
            /*
                        'carreras' => $user->carreras->map(function ($carrera) {
                            return [
                                'id' => $carrera->id,
                                'nombreCarrera' => $carrera->nombreCarrera,
                            ];
                        }),
                        */

        ];
    }

}


/*
NotificationService::send($user, NotificationService::COMPLETAR_PERFIL, [
    'camposFaltantes' => ['Nombre completo', 'Correo electrónico'],
    'porcentaje'      => 40,
    'nombreCompleto'  => $user->nombreCompleto,
    'correo'          => $user->correo,
]);
*/
