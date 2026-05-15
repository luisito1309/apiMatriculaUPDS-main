<?php

namespace App\Http\Controllers\Api;

use App\Models\BackupLog;
use App\Services\BackupSecurityService;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Auth;

class BackupController extends BaseController
{
    public function __construct(private BackupSecurityService $security)
    {
    }

    // =========================================================================
    // DIRECTORIO
    // =========================================================================
    private function getBackupDir(): string
    {
        $path = storage_path('app\backups');
        if (!is_dir($path)) {
            mkdir($path, 0755, true);
        }
        return $path;
    }

    // =========================================================================
    // ORDEN TOPOLÓGICO
    // =========================================================================
    private function getTablesOrdenadas(): array
    {
        $dbName = DB::getDatabaseName();
        $allTables = DB::select('SHOW TABLES');
        $colName = 'Tables_in_' . $dbName;
        $allTableNames = array_map(fn($t) => $t->$colName, $allTables);

        // Excluir backup_logs del propio backup para no duplicar registros al restaurar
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

    // =========================================================================
    // GENERACIÓN SQL
    // =========================================================================
    private function generarHeaderSQL(string $descripcion): string
    {
        $dbName = DB::getDatabaseName();
        $fecha = now()->toDateTimeString();
        $user = Auth::user();

        return implode("\n", [
            "-- ============================================================",
            "-- Backup: {$descripcion}",
            "-- Base de datos: {$dbName}",
            "-- Generado: {$fecha}",
            "-- Generado por: " . ($user?->usuario ?? 'sistema'),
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

    private function guardarYDescargar(string $contenido, string $nombreArchivo, string $accion)
    {
        // Firmar antes de guardar
        $contenidoFirmado = $this->security->firmar($contenido);

        $dir = $this->getBackupDir();
        $filePath = $dir . DIRECTORY_SEPARATOR . $nombreArchivo;
        file_put_contents($filePath, $contenidoFirmado);

        $this->security->registrarLog(
            accion: $accion,
            exitoso: true,
            nombreArchivo: $nombreArchivo,
            tamañoBytes: filesize($filePath),
            mensaje: 'Backup generado correctamente'
        );

        return response()->streamDownload(function () use ($filePath) {
            readfile($filePath);
        }, $nombreArchivo, [
            'Content-Type' => 'application/sql',
            'Content-Disposition' => "attachment; filename=\"{$nombreArchivo}\"",
        ]);
    }

    // =========================================================================
    // ENDPOINT 1: backupTablas
    // =========================================================================
    public function backupTablas()
    {
        return $this->handle(function () {
            $tablas = $this->getTablesOrdenadas();
            $dbName = DB::getDatabaseName();
            $sql = $this->generarHeaderSQL('Solo estructura de tablas + FKs');
            $alters = '';

            $sql .= "\n-- FASE 1: ESTRUCTURA DE TABLAS (sin FK inline)\n";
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

                $sql .= "\nDROP TABLE IF EXISTS `{$tabla}`;\n";
                $sql .= $createLimpio . ";\n";

                $alters .= $this->generarAlterTableFKs($tabla);
            }

            if (!empty($alters)) {
                $sql .= "\n-- FASE 2: RELACIONES (ALTER TABLE — FK)\n";
                $sql .= $alters;
            }

            $sql .= "\nSET FOREIGN_KEY_CHECKS = 1;\n";

            $nombreArchivo = "backup_tablas_{$dbName}_" . now()->format('Ymd_His') . '.sql';
            return $this->guardarYDescargar($sql, $nombreArchivo, 'tablas');
        });
    }

    // =========================================================================
    // ENDPOINT 2: backupDatos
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
            return $this->guardarYDescargar($sql, $nombreArchivo, 'datos');
        });
    }

    // =========================================================================
    // ENDPOINT 3: backupMensual
    // =========================================================================
    public function backupMensual(string $mes)
    {
        return $this->handle(function () use ($mes) {
            $numeroMes = $this->parsearMes($mes);
            if (!$numeroMes) {
                $this->security->registrarLog('mensual', false, mensaje: "Mes inválido: {$mes}");
                return $this->error("Mes inválido: '{$mes}'. Use nombre (enero) o número (1-12).", 400);
            }

            $anio = now()->year;
            $mesNombre = $this->nombreMes($numeroMes);
            $desde = \Carbon\Carbon::create($anio, $numeroMes, 1)->startOfMonth()->format('Y-m-d 00:00:00');
            $hasta = \Carbon\Carbon::create($anio, $numeroMes, 1)->endOfMonth()->format('Y-m-d 23:59:59');

            $tablas = $this->getTablesOrdenadas();
            $dbName = DB::getDatabaseName();
            $sql = $this->generarHeaderSQL("Backup mensual — {$mesNombre} {$anio}");

            foreach ($tablas as $tabla) {
                if (!$this->tieneCreatedAt($tabla))
                    continue;
                $filas = DB::table($tabla)->whereBetween('created_at', [$desde, $hasta])->get();
                $sql .= $this->generarInserts($tabla, $filas->toArray());
            }

            $sql .= "\nSET FOREIGN_KEY_CHECKS = 1;\n";

            $nombreArchivo = "backup_mensual_{$mesNombre}{$anio}_{$dbName}_" . now()->format('Ymd_His') . '.sql';
            return $this->guardarYDescargar($sql, $nombreArchivo, 'mensual');
        });
    }

    // =========================================================================
    // ENDPOINT 4: backupRango
    // =========================================================================
    public function backupRango(Request $request)
    {
        return $this->handle(function () use ($request) {
            $validated = $this->validateRequest($request->all(), [
                'desde' => 'required|date_format:Y-m-d',
                'hasta' => 'required|date_format:Y-m-d|after_or_equal:desde',
            ]);

            $desde = $validated['desde'] . ' 00:00:00';
            $hasta = $validated['hasta'] . ' 23:59:59';
            $tablas = $this->getTablesOrdenadas();
            $dbName = DB::getDatabaseName();
            $sql = $this->generarHeaderSQL("Backup por rango: {$validated['desde']} → {$validated['hasta']}");

            foreach ($tablas as $tabla) {
                if (!$this->tieneCreatedAt($tabla))
                    continue;
                $filas = DB::table($tabla)->whereBetween('created_at', [$desde, $hasta])->get();
                $sql .= $this->generarInserts($tabla, $filas->toArray());
            }

            $sql .= "\nSET FOREIGN_KEY_CHECKS = 1;\n";

            $nombreArchivo = "backup_rango_{$validated['desde']}_{$validated['hasta']}_{$dbName}_" . now()->format('Ymd_His') . '.sql';
            return $this->guardarYDescargar($sql, $nombreArchivo, 'rango');
        });
    }

    // =========================================================================
    // ENDPOINT 5: restaurarBackup (con validaciones reforzadas)
    // =========================================================================
    public function restaurarBackup(Request $request)
    {
        return $this->handle(function () use ($request) {
            // ── Validar input ─────────────────────────────────────────────
            $validated = $this->validateRequest($request->all(), [
                'archivo' => 'sometimes|file|mimes:sql,txt|max:51200',
                'nombre_archivo' => 'sometimes|string|max:255',
                'force_replace' => 'sometimes|boolean',
                'password_confirmacion' => 'required|string',
                'clave_maestra' => 'sometimes|string',
            ], [
                'archivo.max' => 'El archivo no puede superar los 50MB.',
                'password_confirmacion.required' => 'Debe confirmar su contraseña para restaurar.',
            ]);

            // ── Confirmar password del admin ──────────────────────────────
            if (!Hash::check($validated['password_confirmacion'], Auth::user()->password)) {
                $this->security->registrarLog('restaurar', false, mensaje: 'Password incorrecto');
                return $this->responseUnauthorized('Contraseña incorrecta');
            }

            $dir = $this->getBackupDir();
            $forceReplace = filter_var($request->input('force_replace', false), FILTER_VALIDATE_BOOLEAN);
            $claveMaestra = $validated['clave_maestra'] ?? null;
            $usaClaveMaestra = false;
            $nombreLog = null;

            // ── Obtener contenido SQL ─────────────────────────────────────
            if ($request->hasFile('archivo')) {
                $file = $request->file('archivo');
                $sqlContent = file_get_contents($file->getRealPath());
                $nombreLog = $file->getClientOriginalName();
            } elseif (!empty($validated['nombre_archivo'] ?? null)) {
                $fileName = basename($validated['nombre_archivo']);
                $filePath = $dir . DIRECTORY_SEPARATOR . $fileName;

                if (!file_exists($filePath)) {
                    $this->security->registrarLog('restaurar', false, $fileName, mensaje: 'Archivo no encontrado');
                    return $this->responseNotFound("No se encontró el archivo: $fileName");
                }

                $filePath = realpath($filePath);
                if (!$filePath || !str_starts_with($filePath, $dir)) {
                    $this->security->registrarLog('restaurar', false, $fileName, mensaje: 'Path traversal detectado');
                    return $this->responseForbidden('Ruta de archivo no permitida');
                }
                $sqlContent = file_get_contents($filePath);
                $nombreLog = $fileName;
            } else {
                return $this->error('Debe enviar un archivo SQL o un nombre de archivo existente', 400);
            }

            if (empty(trim($sqlContent))) {
                return $this->error('El archivo SQL está vacío', 400);
            }

            // ── 🔐 Verificar firma HMAC ───────────────────────────────────
            $firmaValida = $this->security->verificarFirma($sqlContent);

            if (!$firmaValida) {
                // Si no tiene firma válida, verificar si pasó la clave maestra
                if (!$this->security->verificarClaveMaestra($claveMaestra)) {
                    $this->security->registrarLog(
                        'restaurar',
                        false,
                        $nombreLog,
                        mensaje: 'Firma HMAC inválida y sin clave maestra'
                    );
                    return $this->responseForbidden(
                        'El archivo no fue generado por este sistema o ha sido modificado. ' .
                        'Si desea restaurarlo de todos modos, ingrese la clave maestra.'
                    );
                }

                // Clave maestra correcta → permitir restauración de archivo externo
                $usaClaveMaestra = true;
            } else {
                // Firma válida → quitar línea de firma antes de ejecutar
                $sqlContent = $this->security->quitarFirma($sqlContent);
            }

            // ── 🔐 Validación de contenido peligroso (SIEMPRE, incluso con clave maestra) ──
            $errorContenido = $this->security->validarContenidoSeguro($sqlContent);
            if ($errorContenido) {
                $this->security->registrarLog(
                    'restaurar',
                    false,
                    $nombreLog,
                    mensaje: $errorContenido,
                    detalle: ['usaClaveMaestra' => $usaClaveMaestra]
                );
                return $this->responseForbidden("Contenido SQL no permitido: {$errorContenido}");
            }

            // ── force_replace ─────────────────────────────────────────────
            if ($forceReplace) {
                $sqlContent = preg_replace('/\bINSERT\s+INTO\b/i', 'REPLACE INTO', $sqlContent);
            }

            // ── Parsear y ejecutar ────────────────────────────────────────
            $statements = $this->parseSQLStatements($sqlContent);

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
                if ($usarTransaccion)
                    $pdo->beginTransaction();

                try {
                    foreach ($statements as $stmt) {
                        $stmt = trim($stmt);
                        if (empty($stmt) || strpos($stmt, '--') === 0)
                            continue;
                        $pdo->exec($stmt);
                        $ejecutadas++;
                    }
                    if ($usarTransaccion)
                        $pdo->commit();
                } catch (\PDOException $e) {
                    if ($usarTransaccion && $pdo->inTransaction())
                        $pdo->rollBack();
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

                    $this->security->registrarLog(
                        'restaurar',
                        false,
                        $nombreLog,
                        mensaje: 'Duplicate entry: ' . $e->getMessage(),
                        detalle: ['tabla' => $tablaDetectada, 'usaClaveMaestra' => $usaClaveMaestra]
                    );

                    return response()->json([
                        'status' => 'error',
                        'code' => 'duplicate_entry',
                        'message' => 'Se encontraron registros duplicados al restaurar.',
                        'data' => ['tabla' => $tablaDetectada, 'detalle' => $e->getMessage()],
                    ], 409);
                }

                $this->security->registrarLog(
                    'restaurar',
                    false,
                    $nombreLog,
                    mensaje: $e->getMessage(),
                    detalle: ['usaClaveMaestra' => $usaClaveMaestra]
                );

                return $this->error('Error al ejecutar el SQL: ' . $e->getMessage(), 500);
            }

            $this->security->registrarLog(
                'restaurar',
                true,
                $nombreLog,
                mensaje: $usaClaveMaestra
                ? '⚠️ Restauración exitosa CON CLAVE MAESTRA (archivo externo)'
                : 'Restauración exitosa',
                detalle: [
                    'sentencias_ejecutadas' => $ejecutadas,
                    'force_replace' => $forceReplace,
                    'usaClaveMaestra' => $usaClaveMaestra,
                ]
            );

            return $this->success(
                $usaClaveMaestra
                ? 'Copia de seguridad restaurada con clave maestra'
                : 'Copia de seguridad restaurada exitosamente',
                [
                    'sentencias_ejecutadas' => $ejecutadas,
                    'modo' => $usaClaveMaestra ? 'clave_maestra' : 'firma_hmac',
                ]
            );
        });
    }
    // =========================================================================
    // ENDPOINT 6: indexBackup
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
    // HELPERS
    // =========================================================================
    private function tieneCreatedAt(string $tabla): bool
    {
        return !empty(DB::select("SHOW COLUMNS FROM `{$tabla}` LIKE 'created_at'"));
    }

    private function parsearMes(string $mes): ?int
    {
        $mes = strtolower(trim($mes));
        $meses = [
            'enero' => 1,
            'february' => 2,
            'febrero' => 2,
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
            'january' => 1,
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
    // =========================================================================
// ENDPOINT 7: DESCARGAR BACKUP EXISTENTE (con verificación de password)
// POST /api/backup/descargar
// =========================================================================
    public function descargarBackup(Request $request)
    {
        return $this->handle(function () use ($request) {
            $validated = $this->validateRequest($request->all(), [
                'nombre_archivo' => 'required|string|max:255',
                'password_confirmacion' => 'required|string',
                'clave_maestra' => 'sometimes|string',
            ], [
                'nombre_archivo.required' => 'Debe indicar el archivo a descargar.',
                'password_confirmacion.required' => 'Debe confirmar su contraseña para descargar.',
            ]);

            // ── Verificar password admin ──────────────────────────────────
            if (!Hash::check($validated['password_confirmacion'], Auth::user()->password)) {
                $this->security->registrarLog(
                    'descargar',
                    false,
                    $validated['nombre_archivo'],
                    mensaje: 'Password incorrecto al intentar descargar'
                );
                return $this->responseUnauthorized('Contraseña incorrecta');
            }

            $dir = $this->getBackupDir();
            $fileName = basename($validated['nombre_archivo']);
            $filePath = $dir . DIRECTORY_SEPARATOR . $fileName;

            if (!file_exists($filePath)) {
                $this->security->registrarLog('descargar', false, $fileName, mensaje: 'Archivo no encontrado');
                return $this->responseNotFound("No se encontró el archivo: $fileName");
            }

            // Normalizar rutas (Windows/Linux compatible)
            $realFilePath = realpath($filePath);
            $realDir = realpath($dir);

            if (!$realFilePath || !$realDir || !str_starts_with($realFilePath, $realDir)) {
                $this->security->registrarLog('descargar', false, $fileName, mensaje: 'Path traversal detectado');
                return $this->responseForbidden('Ruta de archivo no permitida');
            }

            // ── Verificar firma del archivo ───────────────────────────────
            $contenido = file_get_contents($realFilePath);
            $firmaValida = $this->security->verificarFirma($contenido);
            $claveMaestra = $validated['clave_maestra'] ?? null;
            $usaClaveMaestra = false;

            if (!$firmaValida) {
                // Archivo sin firma válida → exigir clave maestra
                if (!$this->security->verificarClaveMaestra($claveMaestra)) {
                    $this->security->registrarLog(
                        'descargar',
                        false,
                        $fileName,
                        mensaje: 'Firma inválida y sin clave maestra'
                    );
                    return $this->responseForbidden(
                        'El archivo no tiene firma válida del sistema. Ingrese la clave maestra para descargarlo.'
                    );
                }
                $usaClaveMaestra = true;
            }

            // ── Registrar descarga exitosa ────────────────────────────────
            $this->security->registrarLog(
                'descargar',
                true,
                $fileName,
                tamañoBytes: filesize($realFilePath),
                mensaje: $usaClaveMaestra
                ? '⚠️ Descarga con clave maestra (archivo sin firma válida)'
                : 'Descarga exitosa',
                detalle: ['usaClaveMaestra' => $usaClaveMaestra]
            );

            return response()->streamDownload(function () use ($realFilePath) {
                readfile($realFilePath);
            }, $fileName, [
                'Content-Type' => 'application/sql',
                'Content-Disposition' => "attachment; filename=\"{$fileName}\"",
            ]);
        });
    }
}