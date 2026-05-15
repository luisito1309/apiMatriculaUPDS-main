<?php

namespace App\Services;

use App\Models\BackupLog;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Log;

class BackupSecurityService
{
    // ─── SENTENCIAS PROHIBIDAS EN BACKUPS ─────────────────────────────────────
    private const SENTENCIAS_PROHIBIDAS = [
        '/\bGRANT\s+/i',
        '/\bREVOKE\s+/i',
        '/\bCREATE\s+USER\b/i',
        '/\bDROP\s+USER\b/i',
        '/\bALTER\s+USER\b/i',
        '/\bLOAD\s+DATA\b/i',
        '/\bLOAD_FILE\s*\(/i',
        '/\bINTO\s+OUTFILE\b/i',
        '/\bINTO\s+DUMPFILE\b/i',
        '/\bSYSTEM\s+/i',
        '/\bSHUTDOWN\b/i',
        '/\bCREATE\s+DATABASE\b/i',
        '/\bDROP\s+DATABASE\b/i',
    ];

    private const FIRMA_PREFIJO = '-- SIGNATURE:';

    // =========================================================================
    // FIRMA HMAC
    // =========================================================================
    public function firmar(string $contenido): string
    {
        $secret = config('app.backup_secret');

        if (empty($secret)) {
            throw new \RuntimeException('BACKUP_SECRET no está configurado en .env');
        }

        $hash = hash_hmac('sha256', $contenido, $secret);

        return $contenido . "\n" . self::FIRMA_PREFIJO . $hash . "\n";
    }

    public function verificarFirma(string $contenido): bool
    {
        $secret = config('app.backup_secret');

        if (empty($secret))
            return false;

        // Buscar la firma al final del archivo
        if (!preg_match('/^' . preg_quote(self::FIRMA_PREFIJO, '/') . '([a-f0-9]{64})\s*$/m', $contenido, $matches)) {
            return false;
        }

        $firmaRecibida = $matches[1];

        // Quitar la línea de firma para recalcular el hash sobre el contenido original
        $contenidoSinFirma = preg_replace(
            '/\n?' . preg_quote(self::FIRMA_PREFIJO, '/') . '[a-f0-9]{64}\s*\n?$/',
            '',
            $contenido
        );
        $contenidoSinFirma = rtrim($contenidoSinFirma, "\n") . "\n";

        // Probar con y sin newline final por si hubo recodificación al guardar
        $hashCalculado1 = hash_hmac('sha256', $contenidoSinFirma, $secret);
        $hashCalculado2 = hash_hmac('sha256', rtrim($contenidoSinFirma, "\n"), $secret);

        return hash_equals($firmaRecibida, $hashCalculado1)
            || hash_equals($firmaRecibida, $hashCalculado2);
    }

    public function quitarFirma(string $contenido): string
    {
        return preg_replace(
            '/\n?' . preg_quote(self::FIRMA_PREFIJO, '/') . '[a-f0-9]{64}\s*\n?$/',
            '',
            $contenido
        );
    }

    // =========================================================================
    // VALIDACIÓN DE CONTENIDO PELIGROSO
    // =========================================================================
    public function validarContenidoSeguro(string $sql): ?string
    {
        foreach (self::SENTENCIAS_PROHIBIDAS as $patron) {
            if (preg_match($patron, $sql, $matches)) {
                return "Sentencia prohibida detectada: " . trim($matches[0]);
            }
        }
        return null;
    }

    // =========================================================================
    // AUDITORÍA: log en BD + archivo
    // =========================================================================
    public function registrarLog(
        string $accion,
        bool $exitoso = true,
        ?string $nombreArchivo = null,
        ?int $tamañoBytes = null,
        ?string $mensaje = null,
        ?array $detalle = null
    ): void {
        $request = request();
        $user = Auth::user();

        $data = [
            'idUsuario' => $user?->id,
            'accion' => $accion,
            'nombreArchivo' => $nombreArchivo,
            'tamañoBytes' => $tamañoBytes,
            'ip' => $request->ip(),
            'userAgent' => substr($request->userAgent() ?? '', 0, 500),
            'exitoso' => $exitoso,
            'mensaje' => $mensaje,
            'detalle' => $detalle,
        ];

        // Guardar en BD
        try {
            BackupLog::create($data);
        } catch (\Throwable $e) {
            Log::error('No se pudo registrar BackupLog en BD', [
                'error' => $e->getMessage(),
                'data' => $data,
            ]);
        }

        // Guardar en archivo
        Log::channel('backup')->info('Operación de backup', $data);
    }
    // =========================================================================
// VERIFICAR CLAVE MAESTRA
// =========================================================================
    public function verificarClaveMaestra(?string $claveMaestra): bool
    {
        if (empty($claveMaestra))
            return false;

        $hash = config('app.backup_master_key_hash');
        if (empty($hash))
            return false;

        return Hash::check($claveMaestra, $hash);
    }
}