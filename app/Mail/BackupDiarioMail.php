<?php

namespace App\Mail;

use Illuminate\Bus\Queueable;
use Illuminate\Mail\Mailable;
use Illuminate\Mail\Mailables\Attachment;
use Illuminate\Mail\Mailables\Content;
use Illuminate\Mail\Mailables\Envelope;
use Illuminate\Queue\SerializesModels;

class BackupDiarioMail extends Mailable
{
    use Queueable, SerializesModels;

    public function __construct(public array $resultado)
    {
    }

    public function envelope(): Envelope
    {
        return new Envelope(
            subject: "📦 Backup diario QuizBattle UPDS — {$this->resultado['fechaBackup']}",
        );
    }

    public function content(): Content
    {
        return new Content(
            view: 'emails.backup-diario',
            with: [
                'fechaBackup' => $this->resultado['fechaBackup'],
                'totalRegistros' => $this->resultado['totalRegistros'],
                'resumenTablas' => $this->resultado['resumenTablas'],
                'archivoZip' => $this->resultado['archivoZip'],
                'tamañoZip' => $this->formatBytes($this->resultado['tamañoZip']),
                'tamañoSql' => $this->formatBytes($this->resultado['tamañoSql']),
            ],
        );
    }

    public function attachments(): array
    {
        return [
            Attachment::fromPath($this->resultado['pathZip'])
                ->as($this->resultado['archivoZip'])
                ->withMime('application/zip'),
        ];
    }

    private function formatBytes(int $bytes, int $precision = 2): string
    {
        $units = ['B', 'KB', 'MB', 'GB'];
        $bytes = max($bytes, 0);
        $pow = floor(($bytes ? log($bytes) : 0) / log(1024));
        $pow = min($pow, count($units) - 1);
        $bytes /= pow(1024, $pow);
        return round($bytes, $precision) . ' ' . $units[$pow];
    }
}