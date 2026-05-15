<!DOCTYPE html>
<html lang="es">

<head>
    <meta charset="UTF-8">
    <title>Backup diario QuizBattle UPDS</title>
</head>

<body style="font-family: Arial, sans-serif; background-color: #f5f5f5; padding: 20px; color: #333;">
    <div
        style="max-width: 600px; margin: 0 auto; background: #fff; border-radius: 8px; padding: 30px; box-shadow: 0 2px 8px rgba(0,0,0,0.1);">
        <h2 style="color: #2c3e50; border-bottom: 2px solid #3498db; padding-bottom: 10px;">
            📦 Backup diario QuizBattle UPDS
        </h2>

        <p>Se ha generado correctamente el backup automático del día <strong>{{ $fechaBackup }}</strong>.</p>

        <table style="width: 100%; border-collapse: collapse; margin: 20px 0;">
            <tr>
                <td style="padding: 8px; background: #ecf0f1;"><strong>📅 Fecha respaldada</strong></td>
                <td style="padding: 8px;">{{ $fechaBackup }}</td>
            </tr>
            <tr>
                <td style="padding: 8px; background: #ecf0f1;"><strong>📊 Total de registros</strong></td>
                <td style="padding: 8px;">{{ number_format($totalRegistros) }}</td>
            </tr>
            <tr>
                <td style="padding: 8px; background: #ecf0f1;"><strong>📁 Tablas con datos</strong></td>
                <td style="padding: 8px;">{{ count($resumenTablas) }}</td>
            </tr>
            <tr>
                <td style="padding: 8px; background: #ecf0f1;"><strong>💾 Tamaño SQL</strong></td>
                <td style="padding: 8px;">{{ $tamañoSql }}</td>
            </tr>
            <tr>
                <td style="padding: 8px; background: #ecf0f1;"><strong>🗜️ Tamaño ZIP</strong></td>
                <td style="padding: 8px;">{{ $tamañoZip }}</td>
            </tr>
            <tr>
                <td style="padding: 8px; background: #ecf0f1;"><strong>📎 Archivo adjunto</strong></td>
                <td style="padding: 8px;">{{ $archivoZip }}</td>
            </tr>
        </table>

        @if(count($resumenTablas) > 0)
            <h3 style="color: #2c3e50; margin-top: 30px;">📋 Detalle por tabla</h3>
            <table style="width: 100%; border-collapse: collapse; border: 1px solid #ddd;">
                <thead>
                    <tr style="background: #3498db; color: #fff;">
                        <th style="padding: 10px; text-align: left;">Tabla</th>
                        <th style="padding: 10px; text-align: right;">Registros</th>
                    </tr>
                </thead>
                <tbody>
                    @foreach($resumenTablas as $item)
                        <tr style="border-bottom: 1px solid #eee;">
                            <td style="padding: 8px;"><code>{{ $item['tabla'] }}</code></td>
                            <td style="padding: 8px; text-align: right;">{{ number_format($item['registros']) }}</td>
                        </tr>
                    @endforeach
                </tbody>
            </table>
        @else
            <p style="color: #e67e22; margin-top: 20px;">
                ⚠️ No se encontraron registros nuevos para la fecha {{ $fechaBackup }}.
            </p>
        @endif

        <p style="margin-top: 30px; color: #7f8c8d; font-size: 13px; border-top: 1px solid #eee; padding-top: 15px;">
            Este correo fue generado automáticamente por el sistema QuizBattle UPDS.<br>
            El archivo ZIP adjunto contiene el backup SQL firmado con HMAC.
        </p>
    </div>
</body>

</html>