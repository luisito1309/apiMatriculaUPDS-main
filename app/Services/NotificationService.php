<?php
namespace App\Services;

use App\Models\Notificacion;
use App\Models\NotificacionUsuario;
use App\Events\NuevaNotificacion;

class NotificationService
{
    // ─── IDs de templates en BD ───────────────────────────────────────────────
    const INICIO_SESION = 1;
    const BIENVENIDA = 2;
    const COMPLETAR_PERFIL = 3;

    public static function send($user, int $templateId, array $extraData = []): NotificacionUsuario
    {
        $template = Notificacion::findOrFail($templateId);
        $detalle = self::buildDetalle($templateId, $extraData);

        $notificacionUsuario = NotificacionUsuario::create([
            'idUsuario' => $user->id,
            'idNotificacion' => $template->id,
            'detalle' => $detalle,
            'isLeido' => false,
            'fechaHoraLeido' => null,
            'fechaHoraEnvio' => now(),
        ]);

        event(new NuevaNotificacion($user, $notificacionUsuario));

        return $notificacionUsuario;
    }

    // ─── BUILDER DE DETALLE ───────────────────────────────────────────────────

    private static function buildDetalle(int $templateId, array $extra): array
    {
        $dispositivo = self::getContextoDispositivo();

        return match ($templateId) {

                // 🔐 Login: solo contexto del dispositivo
            self::INICIO_SESION => $dispositivo,

                // 👤 Registro: usuario + rol asignado (sin datos de dispositivo)
            self::BIENVENIDA => [
                'usuario' => $extra['usuario'] ?? null,
                'rol' => $extra['rol'] ?? 'Estudiante',
                'fechaHora' => now()->format('d-m-Y H:i'),
            ],

                // ✏️ Completar perfil: campos pendientes (sin dispositivo)
            self::COMPLETAR_PERFIL => [
                'camposFaltantes' => $extra['camposFaltantes'] ?? [],
                'porcentaje' => $extra['porcentaje'] ?? null,
                'nombreCompleto' => $extra['nombreCompleto'] ?? null,
                'correo' => $extra['correo'] ?? null,
                'fechaHora' => now()->format('d-m-Y H:i'),
            ],

            default => array_merge($dispositivo, $extra),
        };
    }

    // ─── CONTEXTO DISPOSITIVO ─────────────────────────────────────────────────

    private static function getContextoDispositivo(): array
    {
        $request = request();
        $userAgent = $request->userAgent() ?? '';

        return [
            'ip' => $request->ip(),
            'navegador' => self::getBrowser($userAgent),
            'device' => self::getDevice($userAgent),
            'fechaHora' => now()->format('d-m-Y H:i'),
        ];
    }

    private static function getBrowser(string $userAgent): string
    {
        return match (true) {
            str_contains($userAgent, 'Edg') => 'Microsoft Edge',
            str_contains($userAgent, 'Chrome') => 'Google Chrome',
            str_contains($userAgent, 'Firefox') => 'Mozilla Firefox',
            str_contains($userAgent, 'Safari') && !str_contains($userAgent, 'Chrome') => 'Safari',
            default => 'Desconocido',
        };
    }

    private static function getDevice(string $userAgent): string
    {
        return match (true) {
            str_contains($userAgent, 'Mobile') || str_contains($userAgent, 'Android') || str_contains($userAgent, 'iPhone') => 'mobile',
            str_contains($userAgent, 'Tablet') || str_contains($userAgent, 'iPad') => 'tablet',
            default => 'desktop',
        };
    }
}