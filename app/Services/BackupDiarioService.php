<?php

namespace App\Services;

use Carbon\Carbon;
use Illuminate\Support\Facades\DB;
use ZipArchive;

class BackupDiarioService
{
    public function __construct(private BackupSecurityService $security)
    {
    }

    /**
     * Genera el backup del día anterior, lo comprime y devuelve metadata.
     *
     * @return array{
     *     fechaBackup: string,
     *     archivoSql: string,
     *     archivoZip: string,
     *     pathSql: string,
     *     pathZip: string,
     *     tamañoSql: int,
     *     tamañoZip: int,
     *     totalRegistros: int,
     *     resumenTablas: array
     * }
     */
    public function generar(): array
    {
        // ── 1. Definir rango: AYER 00:00 → AYER 23:59 ────────────────────
        $ayer = Carbon::yesterday();
        $desde = $ayer->copy()->startOfDay()->format('Y-m-d H:i:s');
        $hasta = $ayer->copy()->endOfDay()->format('Y-m-d H:i:s');
        $fechaBackup = $ayer->format('Y-m-d');

        // ── 2. Preparar directorio ───────────────────────────────────────
        $dir = $this->getBackupDir();

        // ── 3. Obtener tablas ordenadas ──────────────────────────────────
        $tablas = $this->getTablesOrdenadas();
        $dbName = DB::getDatabaseName();

        // ── 4. Generar SQL ───────────────────────────────────────────────
        $sql = $this->generarHeaderSQL("Backup diario automático — {$fechaBackup}", $dbName);
        $resumenTablas = [];
        $totalRegistros = 0;

        foreach ($tablas as $tabla) {
            if (!$this->tieneCreatedAt($tabla)) {
                continue;
            }

            $filas = DB::table($tabla)
                ->whereBetween('created_at', [$desde, $hasta])
                ->get();

            $cantidad = $filas->count();

            if ($cantidad > 0) {
                $sql .= $this->generarInserts($tabla, $filas->toArray());
                $resumenTablas[] = [
                    'tabla' => $tabla,
                    'registros' => $cantidad,
                ];
                $totalRegistros += $cantidad;
            }
        }

        $sql .= "\nSET FOREIGN_KEY_CHECKS = 1;\n";

        // ── 5. Firmar el SQL con HMAC ────────────────────────────────────
        $sqlFirmado = $this->security->firmar($sql);

        // ── 6. Guardar archivo .sql ──────────────────────────────────────
        $nombreSql = "backup_diario_{$fechaBackup}_{$dbName}.sql";
        $pathSql = $dir . DIRECTORY_SEPARATOR . $nombreSql;
        file_put_contents($pathSql, $sqlFirmado);

        // ── 7. Comprimir a ZIP ───────────────────────────────────────────
        $nombreZip = "backup_diario_{$fechaBackup}_{$dbName}.zip";
        $pathZip = $dir . DIRECTORY_SEPARATOR . $nombreZip;

        $zip = new ZipArchive();
        if ($zip->open($pathZip, ZipArchive::CREATE | ZipArchive::OVERWRITE) !== true) {
            throw new \RuntimeException("No se pudo crear el archivo ZIP: {$pathZip}");
        }
        $zip->addFile($pathSql, $nombreSql);
        $zip->close();

        // ── 8. Registrar log de auditoría ────────────────────────────────
        $this->security->registrarLog(
            accion: 'diario',
            exitoso: true,
            nombreArchivo: $nombreSql,
            tamañoBytes: filesize($pathSql),
            mensaje: "Backup diario automático generado correctamente",
            detalle: [
                'fechaBackup' => $fechaBackup,
                'totalRegistros' => $totalRegistros,
                'tablasConDatos' => count($resumenTablas),
            ]
        );

        return [
            'fechaBackup' => $fechaBackup,
            'archivoSql' => $nombreSql,
            'archivoZip' => $nombreZip,
            'pathSql' => $pathSql,
            'pathZip' => $pathZip,
            'tamañoSql' => filesize($pathSql),
            'tamañoZip' => filesize($pathZip),
            'totalRegistros' => $totalRegistros,
            'resumenTablas' => $resumenTablas,
        ];
    }

    // =========================================================================
    // HELPERS (replicados del BackupController)
    // =========================================================================

    private function getBackupDir(): string
    {
        $path = storage_path('app' . DIRECTORY_SEPARATOR . 'backups' . DIRECTORY_SEPARATOR . 'diario');
        if (!is_dir($path)) {
            mkdir($path, 0755, true);
        }
        return $path;
    }

    private function getTablesOrdenadas(): array
    {
        $dbName = DB::getDatabaseName();
        $allTables = DB::select('SHOW TABLES');
        $colName = 'Tables_in_' . $dbName;
        $allTableNames = array_map(fn($t) => $t->$colName, $allTables);

        $allTableNames = array_filter($allTableNames, fn($t) => $t !== 'backup_logs');

        $fkRows = DB::select("
            SELECT TABLE_NAME, REFERENCED_TABLE_NAME
            FROM INFORMATION_SCHEMA.KEY_COLUMN_USAGE
            WHERE TABLE_SCHEMA = ?
              AND REFERENCED_TABLE_NAME IS NOT NULL
        ", [$dbName]);

        $dependencias = [];
        foreach ($allTableNames as $table) {
            $dependencias[$table] = [];
        }
        foreach ($fkRows as $fk) {
            if (!isset($dependencias[$fk->TABLE_NAME]))
                continue;
            $dependencias[$fk->TABLE_NAME][] = $fk->REFERENCED_TABLE_NAME;
        }

        return $this->ordenTopologico($dependencias);
    }

    private function ordenTopologico(array $dependencias): array
    {
        $inDegree = [];
        foreach ($dependencias as $tabla => $deps) {
            if (!isset($inDegree[$tabla]))
                $inDegree[$tabla] = 0;
            foreach ($deps as $dep) {
                if (!isset($inDegree[$dep]))
                    $inDegree[$dep] = 0;
                $inDegree[$tabla]++;
            }
        }

        $cola = [];
        foreach ($inDegree as $tabla => $grado) {
            if ($grado === 0)
                $cola[] = $tabla;
        }

        $ordenadas = [];
        while (!empty($cola)) {
            $actual = array_shift($cola);
            $ordenadas[] = $actual;
            foreach ($dependencias as $tabla => $deps) {
                if (in_array($actual, $deps)) {
                    $inDegree[$tabla]--;
                    if ($inDegree[$tabla] === 0) {
                        $cola[] = $tabla;
                    }
                }
            }
        }

        foreach (array_keys($dependencias) as $tabla) {
            if (!in_array($tabla, $ordenadas)) {
                $ordenadas[] = $tabla;
            }
        }

        return $ordenadas;
    }

    private function generarHeaderSQL(string $descripcion, string $dbName): string
    {
        $fecha = now()->toDateTimeString();

        return implode("\n", [
            "-- ============================================================",
            "-- Backup: {$descripcion}",
            "-- Base de datos: {$dbName}",
            "-- Generado: {$fecha}",
            "-- Generado por: comando programado (backup:diario)",
            "-- ============================================================",
            "",
            "SET FOREIGN_KEY_CHECKS = 0;",
            "SET SQL_MODE = 'NO_AUTO_VALUE_ON_ZERO';",
            "SET NAMES utf8mb4;",
            "",
        ]);
    }

    private function tieneCreatedAt(string $tabla): bool
    {
        return !empty(DB::select("SHOW COLUMNS FROM `{$tabla}` LIKE 'created_at'"));
    }

    private function generarInserts(string $tabla, array $filas): string
    {
        if (empty($filas))
            return '';

        $columnas = array_keys((array) $filas[0]);
        $colStr = implode('`, `', $columnas);

        $grupos = [];
        foreach ($filas as $fila) {
            $valores = array_map(function ($val) {
                if (is_null($val))
                    return 'NULL';
                return "'" . addslashes((string) $val) . "'";
            }, (array) $fila);
            $grupos[] = '(' . implode(', ', $valores) . ')';
        }

        $sql = "\n-- Datos de `{$tabla}`\n";
        $sql .= "INSERT INTO `{$tabla}` (`{$colStr}`) VALUES\n";
        $sql .= implode(",\n", $grupos) . ";\n";

        return $sql;
    }
}