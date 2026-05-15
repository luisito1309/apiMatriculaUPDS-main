<?php

namespace App\Http\Controllers\Api;

use Illuminate\Support\Facades\DB;
use Illuminate\Http\Request;

class BackupController extends BaseController
{
    // =========================================================================
    // DIRECTORIO DE BACKUPS
    // =========================================================================
    private function getBackupDir(): string
    {
        $path = storage_path('app/backups');
        if (!is_dir($path)) {
            mkdir($path, 0755, true);
        }
        return $path;
    }

    // =========================================================================
    // ORDEN TOPOLÓGICO DE TABLAS (sin FK primero, luego con FK)
    // =========================================================================
    private function getTablesOrdenadas(): array
    {
        $dbName = DB::getDatabaseName();
        $allTables = DB::select('SHOW TABLES');
        $colName = 'Tables_in_' . $dbName;
        $allTableNames = array_map(fn($t) => $t->$colName, $allTables);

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

    // =========================================================================
    // HELPERS DE GENERACIÓN SQL
    // =========================================================================
    private function generarHeaderSQL(string $descripcion): string
    {
        $dbName = DB::getDatabaseName();
        $fecha = now()->toDateTimeString();

        return implode("\n", [
            "-- ============================================================",
            "-- Backup: {$descripcion}",
            "-- Base de datos: {$dbName}",
            "-- Generado: {$fecha}",
            "-- ============================================================",
            "",
            "SET FOREIGN_KEY_CHECKS = 0;",
            "SET SQL_MODE = 'NO_AUTO_VALUE_ON_ZERO';",
            "SET NAMES utf8mb4;",
            "",
        ]);
    }

    private function limpiarComasHuerfanas(string $createSql): string
    {
        return preg_replace('/,(\s*\)\s*(ENGINE|AUTO_INCREMENT|DEFAULT|CHARSET|COLLATE))/i', '$1', $createSql);
    }

    private function generarAlterTableFKs(string $tabla): string
    {
        $dbName = DB::getDatabaseName();

        $fks = DB::select("
            SELECT
                kcu.CONSTRAINT_NAME,
                kcu.COLUMN_NAME,
                kcu.REFERENCED_TABLE_NAME,
                kcu.REFERENCED_COLUMN_NAME,
                rc.UPDATE_RULE,
                rc.DELETE_RULE
            FROM INFORMATION_SCHEMA.KEY_COLUMN_USAGE kcu
            JOIN INFORMATION_SCHEMA.REFERENTIAL_CONSTRAINTS rc
                ON rc.CONSTRAINT_NAME = kcu.CONSTRAINT_NAME
               AND rc.CONSTRAINT_SCHEMA = kcu.TABLE_SCHEMA
            WHERE kcu.TABLE_SCHEMA = ?
              AND kcu.TABLE_NAME = ?
              AND kcu.REFERENCED_TABLE_NAME IS NOT NULL
        ", [$dbName, $tabla]);

        if (empty($fks))
            return '';

        $sql = "\n-- Relaciones FK de `{$tabla}`\n";
        foreach ($fks as $fk) {
            $sql .= "ALTER TABLE `{$tabla}`\n";
            $sql .= "  ADD CONSTRAINT `{$fk->CONSTRAINT_NAME}`\n";
            $sql .= "  FOREIGN KEY (`{$fk->COLUMN_NAME}`)\n";
            $sql .= "  REFERENCES `{$fk->REFERENCED_TABLE_NAME}` (`{$fk->REFERENCED_COLUMN_NAME}`)";
            $sql .= " ON UPDATE {$fk->UPDATE_RULE} ON DELETE {$fk->DELETE_RULE};\n";
        }
        return $sql;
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

    private function guardarYDescargar(string $contenido, string $nombreArchivo): \Symfony\Component\HttpFoundation\StreamedResponse
    {
        $dir = $this->getBackupDir();
        $filePath = $dir . DIRECTORY_SEPARATOR . $nombreArchivo;
        file_put_contents($filePath, $contenido);

        return response()->streamDownload(function () use ($filePath) {
            readfile($filePath);
        }, $nombreArchivo, [
            'Content-Type' => 'application/sql',
            'Content-Disposition' => "attachment; filename=\"{$nombreArchivo}\"",
        ]);
    }

    // =========================================================================
    // ENDPOINT 1: BACKUP SOLO TABLAS (estructura + FKs, SIN datos)
    // GET /api/backup/tablas
    // =========================================================================
    public function backupTablas()
    {
        return $this->handle(function () {
            $tablas = $this->getTablesOrdenadas();
            $dbName = DB::getDatabaseName();
            $sql = $this->generarHeaderSQL('Solo estructura de tablas + FKs');
            $alters = '';

            // ── FASE 1: CREATE TABLE sin FK inline ────────────────────────
            $sql .= "\n-- ============================================================\n";
            $sql .= "-- FASE 1: ESTRUCTURA DE TABLAS (sin FK inline)\n";
            $sql .= "-- ============================================================\n";

            foreach ($tablas as $tabla) {
                $result = DB::select("SHOW CREATE TABLE `{$tabla}`");
                $create = $result[0]->{'Create Table'};

                $lineas = explode("\n", $create);
                $lineasLimpias = [];
                foreach ($lineas as $linea) {
                    if (preg_match('/^\s*CONSTRAINT\s+/i', $linea))
                        continue;
                    $lineasLimpias[] = $linea;
                }
                $createLimpio = $this->limpiarComasHuerfanas(implode("\n", $lineasLimpias));

                $sql .= "\n-- Estructura de `{$tabla}`\n";
                $sql .= "DROP TABLE IF EXISTS `{$tabla}`;\n";
                $sql .= $createLimpio . ";\n";

                $alters .= $this->generarAlterTableFKs($tabla);
            }

            // ── FASE 2: ALTER TABLE (FKs) ─────────────────────────────────
            if (!empty($alters)) {
                $sql .= "\n-- ============================================================\n";
                $sql .= "-- FASE 2: RELACIONES (ALTER TABLE — FK)\n";
                $sql .= "-- ============================================================\n";
                $sql .= $alters;
            }

            $sql .= "\nSET FOREIGN_KEY_CHECKS = 1;\n";

            $nombreArchivo = "backup_tablas_{$dbName}_" . now()->format('Ymd_His') . '.sql';
            return $this->guardarYDescargar($sql, $nombreArchivo);
        });
    }

    // =========================================================================
    // ENDPOINT 2: BACKUP SOLO DATOS (todas las tablas, orden topológico)
    // GET /api/backup/datos
    // =========================================================================
    public function backupDatos()
    {
        return $this->handle(function () {
            $tablas = $this->getTablesOrdenadas();
            $dbName = DB::getDatabaseName();
            $sql = $this->generarHeaderSQL('Solo datos de todas las tablas');

            foreach ($tablas as $tabla) {
                $filas = DB::table($tabla)->get();
                $sql .= $this->generarInserts($tabla, $filas->toArray());
            }

            $sql .= "\nSET FOREIGN_KEY_CHECKS = 1;\n";

            $nombreArchivo = "backup_datos_{$dbName}_" . now()->format('Ymd_His') . '.sql';
            return $this->guardarYDescargar($sql, $nombreArchivo);
        });
    }

    // =========================================================================
    // ENDPOINT 3: BACKUP MENSUAL (1er al último día del mes, año actual)
    // GET /api/backup/mes/{mes}
    // =========================================================================
    public function backupMensual(string $mes)
    {
        return $this->handle(function () use ($mes) {
            $numeroMes = $this->parsearMes($mes);
            if (!$numeroMes) {
                return $this->error("Mes inválido: '{$mes}'. Use nombre (enero) o número (1-12).", 400);
            }

            $anio = now()->year;
            $mesNombre = $this->nombreMes($numeroMes);

            // Primer y último día del mes
            $desde = \Carbon\Carbon::create($anio, $numeroMes, 1)->startOfMonth()->format('Y-m-d 00:00:00');
            $hasta = \Carbon\Carbon::create($anio, $numeroMes, 1)->endOfMonth()->format('Y-m-d 23:59:59');

            $tablas = $this->getTablesOrdenadas();
            $dbName = DB::getDatabaseName();
            $sql = $this->generarHeaderSQL("Backup mensual — {$mesNombre} {$anio}");

            foreach ($tablas as $tabla) {
                if (!$this->tieneCreatedAt($tabla))
                    continue;

                $filas = DB::table($tabla)
                    ->whereBetween('created_at', [$desde, $hasta])
                    ->get();

                $sql .= $this->generarInserts($tabla, $filas->toArray());
            }

            $sql .= "\nSET FOREIGN_KEY_CHECKS = 1;\n";

            $nombreArchivo = "backup_mensual_{$mesNombre}{$anio}_{$dbName}_" . now()->format('Ymd_His') . '.sql';
            return $this->guardarYDescargar($sql, $nombreArchivo);
        });
    }

    // =========================================================================
    // ENDPOINT 4: BACKUP POR RANGO DE FECHAS
    // GET /api/backup/rango?desde=YYYY-MM-DD&hasta=YYYY-MM-DD
    // =========================================================================
    public function backupRango(Request $request)
    {
        return $this->handle(function () use ($request) {
            $validated = $this->validateRequest($request->all(), [
                'desde' => 'required|date_format:Y-m-d',
                'hasta' => 'required|date_format:Y-m-d|after_or_equal:desde',
            ], [
                'desde.required' => 'El campo "desde" es obligatorio.',
                'desde.date_format' => 'El campo "desde" debe tener formato YYYY-MM-DD.',
                'hasta.required' => 'El campo "hasta" es obligatorio.',
                'hasta.date_format' => 'El campo "hasta" debe tener formato YYYY-MM-DD.',
                'hasta.after_or_equal' => 'La fecha "hasta" debe ser igual o posterior a "desde".',
            ]);

            $desde = $validated['desde'] . ' 00:00:00';
            $hasta = $validated['hasta'] . ' 23:59:59';
            $tablas = $this->getTablesOrdenadas();
            $dbName = DB::getDatabaseName();
            $sql = $this->generarHeaderSQL("Backup por rango: {$validated['desde']} → {$validated['hasta']}");

            foreach ($tablas as $tabla) {
                if (!$this->tieneCreatedAt($tabla))
                    continue;

                $filas = DB::table($tabla)
                    ->whereBetween('created_at', [$desde, $hasta])
                    ->get();

                $sql .= $this->generarInserts($tabla, $filas->toArray());
            }

            $sql .= "\nSET FOREIGN_KEY_CHECKS = 1;\n";

            $nombreArchivo = "backup_rango_{$validated['desde']}_{$validated['hasta']}_{$dbName}_" . now()->format('Ymd_His') . '.sql';
            return $this->guardarYDescargar($sql, $nombreArchivo);
        });
    }

    // =========================================================================
    // ENDPOINT 5: RESTAURAR BACKUP
    // POST /api/backup/restaurar
    // =========================================================================
    public function restaurarBackup(Request $request)
    {
        return $this->handle(function () use ($request) {
            $dir = $this->getBackupDir();
            $forceReplace = filter_var($request->input('force_replace', false), FILTER_VALIDATE_BOOLEAN);

            // ── 1. Obtener contenido SQL ──────────────────────────────────
            if ($request->hasFile('archivo')) {
                $file = $request->file('archivo');
                if ($file->getClientOriginalExtension() !== 'sql') {
                    return $this->error('El archivo debe ser .sql', 400);
                }
                $sqlContent = file_get_contents($file->getRealPath());
            } elseif ($request->has('nombre_archivo')) {
                $fileName = basename($request->input('nombre_archivo'));
                $filePath = $dir . DIRECTORY_SEPARATOR . $fileName;

                if (!file_exists($filePath)) {
                    return $this->responseNotFound("No se encontró el archivo: $fileName");
                }

                $filePath = realpath($filePath);
                if (!$filePath || !str_starts_with($filePath, $dir)) {
                    return $this->responseNotFound("No se encontró el archivo: $fileName");
                }
                $sqlContent = file_get_contents($filePath);
            } else {
                return $this->error(
                    'Debe enviar un archivo SQL (campo: archivo) o un nombre de archivo existente (campo: nombre_archivo)',
                    400
                );
            }

            if (empty(trim($sqlContent))) {
                return $this->error('El archivo SQL está vacío', 400);
            }

            // ── 2. force_replace: INSERT INTO → REPLACE INTO ──────────────
            if ($forceReplace) {
                $sqlContent = preg_replace('/\bINSERT\s+INTO\b/i', 'REPLACE INTO', $sqlContent);
            }

            // ── 3. Parsear sentencias ─────────────────────────────────────
            $statements = $this->parseSQLStatements($sqlContent);

            // ── 4. Ejecutar en la misma conexión PDO ──────────────────────
            /** @var \PDO $pdo */
            $pdo = DB::connection()->getPdo();
            $ejecutadas = 0;

            try {
                $pdo->exec('SET FOREIGN_KEY_CHECKS = 0');
                $pdo->exec("SET SQL_MODE = 'NO_AUTO_VALUE_ON_ZERO'");
                $pdo->exec('SET NAMES utf8mb4');

                $hasDDL = false;
                $hasDML = false;
                foreach ($statements as $stmt) {
                    $s = trim($stmt);
                    if (empty($s) || strpos($s, '--') === 0)
                        continue;
                    if (preg_match('/^\s*(CREATE|DROP|ALTER|TRUNCATE)\s+/i', $s))
                        $hasDDL = true;
                    if (preg_match('/^\s*(INSERT|REPLACE|UPDATE|DELETE)\s+/i', $s))
                        $hasDML = true;
                }

                $usarTransaccion = $hasDML && !$hasDDL;
                if ($usarTransaccion) {
                    $pdo->beginTransaction();
                }

                try {
                    foreach ($statements as $stmt) {
                        $stmt = trim($stmt);
                        if (empty($stmt) || strpos($stmt, '--') === 0)
                            continue;
                        $pdo->exec($stmt);
                        $ejecutadas++;
                    }

                    if ($usarTransaccion) {
                        $pdo->commit();
                    }
                } catch (\PDOException $e) {
                    if ($usarTransaccion && $pdo->inTransaction()) {
                        $pdo->rollBack();
                    }
                    throw $e;
                }

                $pdo->exec('SET FOREIGN_KEY_CHECKS = 1');
            } catch (\PDOException $e) {
                try {
                    $pdo->exec('SET FOREIGN_KEY_CHECKS = 1');
                } catch (\Throwable $_) {
                }

                $errorCode = $e->errorInfo[1] ?? $e->getCode();

                if ((int) $errorCode === 1062) {
                    $tablaDetectada = null;
                    if (preg_match("/for key '([^.']+)\./", $e->getMessage(), $matches)) {
                        $tablaDetectada = $matches[1];
                    } elseif (preg_match("/for key '([^']+)'/", $e->getMessage(), $matches)) {
                        $tablaDetectada = $matches[1];
                    }

                    return response()->json([
                        'status' => 'error',
                        'code' => 'duplicate_entry',
                        'message' => 'Se encontraron registros duplicados al restaurar.',
                        'data' => [
                            'tabla' => $tablaDetectada,
                            'detalle' => $e->getMessage(),
                        ],
                    ], 409);
                }

                return $this->error('Error al ejecutar el SQL: ' . $e->getMessage(), 500);
            }

            return $this->success('Copia de seguridad restaurada exitosamente', [
                'sentencias_ejecutadas' => $ejecutadas,
            ]);
        });
    }

    // =========================================================================
    // ENDPOINT 6: LISTAR BACKUPS
    // GET /api/backup
    // =========================================================================
    public function indexBackup()
    {
        return $this->handle(function () {
            $dir = $this->getBackupDir();

            $archivos = glob($dir . DIRECTORY_SEPARATOR . '*.sql') ?: [];

            $items = collect($archivos)
                ->map(function ($filePath) {
                    $nombre = basename($filePath);
                    return [
                        'nombre' => $nombre,
                        'tipo' => $this->detectarTipoBackup($nombre),
                        'tamaño' => $this->formatBytes(filesize($filePath)),
                        'tamañoBytes' => filesize($filePath),
                        'fechaCreacion' => \Carbon\Carbon::createFromTimestamp(filemtime($filePath))->format('d-m-Y H:i:s'),
                        'timestamp' => filemtime($filePath),
                    ];
                })
                ->sortByDesc('timestamp')
                ->values()
                ->all();

            return $this->collection($items, 'Lista de backups obtenida');
        });
    }

    private function detectarTipoBackup(string $nombre): string
    {
        return match (true) {
            str_starts_with($nombre, 'backup_tablas_') => 'tablas',
            str_starts_with($nombre, 'backup_datos_') => 'datos',
            str_starts_with($nombre, 'backup_mensual_') => 'mensual',
            str_starts_with($nombre, 'backup_rango_') => 'rango',
            default => 'otro',
        };
    }

    // =========================================================================
    // HELPERS PRIVADOS
    // =========================================================================
    private function tieneCreatedAt(string $tabla): bool
    {
        $columnas = DB::select("SHOW COLUMNS FROM `{$tabla}` LIKE 'created_at'");
        return !empty($columnas);
    }

    private function parsearMes(string $mes): ?int
    {
        $mes = strtolower(trim($mes));
        $meses = [
            'enero' => 1,
            'january' => 1,
            'febrero' => 2,
            'february' => 2,
            'marzo' => 3,
            'march' => 3,
            'abril' => 4,
            'april' => 4,
            'mayo' => 5,
            'may' => 5,
            'junio' => 6,
            'june' => 6,
            'julio' => 7,
            'july' => 7,
            'agosto' => 8,
            'august' => 8,
            'septiembre' => 9,
            'september' => 9,
            'octubre' => 10,
            'october' => 10,
            'noviembre' => 11,
            'november' => 11,
            'diciembre' => 12,
            'december' => 12,
        ];

        if (isset($meses[$mes]))
            return $meses[$mes];

        if (is_numeric($mes)) {
            $n = (int) $mes;
            if ($n >= 1 && $n <= 12)
                return $n;
        }
        return null;
    }

    private function nombreMes(int $numero): string
    {
        $nombres = [
            1 => 'enero',
            2 => 'febrero',
            3 => 'marzo',
            4 => 'abril',
            5 => 'mayo',
            6 => 'junio',
            7 => 'julio',
            8 => 'agosto',
            9 => 'septiembre',
            10 => 'octubre',
            11 => 'noviembre',
            12 => 'diciembre',
        ];
        return $nombres[$numero] ?? 'mes';
    }

    private function parseSQLStatements(string $sql): array
    {
        $sql = preg_replace('/^--.*$/m', '', $sql);
        $sql = preg_replace('/\/\*.*?\*\//s', '', $sql);

        $statements = [];
        $current = '';
        $inString = false;
        $stringChar = '';
        $length = strlen($sql);

        for ($i = 0; $i < $length; $i++) {
            $char = $sql[$i];

            if ($inString) {
                $current .= $char;
                if ($char === '\\' && $i + 1 < $length) {
                    $current .= $sql[++$i];
                } elseif ($char === $stringChar) {
                    $inString = false;
                }
            } else {
                if ($char === "'" || $char === '"') {
                    $inString = true;
                    $stringChar = $char;
                    $current .= $char;
                } elseif ($char === ';') {
                    $trimmed = trim($current);
                    if (!empty($trimmed))
                        $statements[] = $trimmed . ';';
                    $current = '';
                } else {
                    $current .= $char;
                }
            }
        }

        $trimmed = trim($current);
        if (!empty($trimmed))
            $statements[] = $trimmed;

        return $statements;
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