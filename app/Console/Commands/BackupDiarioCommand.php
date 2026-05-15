<?php

namespace App\Console\Commands;

use App\Mail\BackupDiarioMail;
use App\Services\BackupDiarioService;
use App\Services\BackupSecurityService;
use Illuminate\Console\Command;
use Illuminate\Support\Facades\Mail;

class BackupDiarioCommand extends Command
{
    protected $signature = 'backup:diario';
    protected $description = 'Genera el backup diario del día anterior, lo comprime en ZIP y lo envía por correo';

    public function handle(BackupDiarioService $backupService, BackupSecurityService $security): int
    {
        $this->info('🟢 Iniciando backup diario...');

        try {
            // 1. Generar el backup
            $resultado = $backupService->generar();

            $this->info("✅ Backup generado: {$resultado['archivoZip']}");
            $this->info("📊 Total de registros: {$resultado['totalRegistros']}");
            $this->info("📁 Tablas con datos: " . count($resultado['resumenTablas']));

            // 2. Enviar correo con ZIP adjunto
            $destinatario = config('mail.backup_to', env('BACKUP_MAIL_TO'));

            if (empty($destinatario)) {
                $this->warn('⚠️  BACKUP_MAIL_TO no está configurado. No se envió el correo.');
                return self::SUCCESS;
            }

            Mail::to($destinatario)->send(new BackupDiarioMail($resultado));
            $this->info("📧 Correo enviado a: {$destinatario}");

            return self::SUCCESS;
        } catch (\Throwable $e) {
            $this->error("❌ Error al generar backup diario: {$e->getMessage()}");

            $security->registrarLog(
                accion: 'diario',
                exitoso: false,
                mensaje: $e->getMessage(),
                detalle: ['trace' => $e->getTraceAsString()]
            );

            return self::FAILURE;
        }
    }
}