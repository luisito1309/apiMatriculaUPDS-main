<?php

namespace App\Http\Controllers\Api;


use App\Enums\InscripcionMateria\Estado;
use App\Enums\ParticipacionActividades\EstadoProceso as EstadoParticipacionActividad;
use App\Http\Resources\ActividadMateriaResource;
use App\Http\Resources\ActividadResource;
use App\Http\Resources\ListaRankingResource;
use App\Http\Requests\StoreActividadRequest;
use App\Http\Resources\QuizClasicoResource;
use App\Models\AsignacionDocente;
use App\Models\MateriaOfertada;
use App\Services\MedioPreguntaService;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\DB;
use Illuminate\Http\Request;
use App\Enums\SalaUsuario\Estado as EstadoSalaUsuario;
use App\Enums\Actividades\EstadoActividad as EstadoActividades;
use App\Events\Actividad\QuizIniciadoEvento;
use App\Events\Actividad\SalaUsuarioEvento as ActividadSalaUsuarioEvento;

use App\Models\Actividad;
use App\Models\ParticipacionActividad;
use App\Models\SalaUsuario;

use App\Exports\ActividadResultadosExport;
use App\Models\Equipo;
use App\Models\InscripcionMateria;
use App\Models\MateriaHabilitadaDocente;
use App\Models\Respuesta;
use Illuminate\Support\Str;


use App\Traits\NormalizaTexto;

class ActividadesController extends BaseController
{
    use NormalizaTexto;

    public function indexUsuarioActividad(Request $request)
    {
        return $this->handle(function () use ($request) {
            $perPage = $request->input('perPage', 10);

            $actividades = Actividad::query()
                ->where('idUsuario', Auth::id())
                ->whereNull('idMateriaOfertada')
                ->orderByDesc('id')
                ->paginate($perPage);

            return $this->paginated($actividades, ActividadResource::class, 'Mis actividades globales obtenidas');
        });
    }

    public function indexActividadGlobal(Request $request)
    {
        return $this->handle(function () use ($request) {
            $perPage = $request->input('perPage', 10);
            $userId = Auth::id();

            $actividades = Actividad::select([
                'id',
                'nombreActividad',
                'descripcion',
                'isGlobal',
                'tiempoMinutos',
                'intentoMaximo',
                'puntajeActividad',
                'estadoActividad',
                'fechaHoraInicio',
                'fechaHoraFin',
                'codigoActividad',
                'preguntasAleatorias',
                'respuestasAleatorias',
                'idTipoActividad',
                'idMateriaOfertada'
            ])
                ->with([
                    'tipoActividad:id,nombreTipoActividad',
                    'materiaOfertada:id,idMateria',
                    'materiaOfertada.materia:id,nombreMateria',
                    'pregunta:id,tipoPregunta,enunciado,puntaje,respuestaCorrectaTexto,idActividad',
                    'pregunta.opcion:id,textoOpcion,esCorrecta,idPregunta'
                ])
                ->withCount([
                    'pregunta as total_preguntas',
                    'participacionActividad as total_participantes',
                    'participacionActividad as ya_realice' => function ($q) use ($userId) {
                        $q->where('idUsuario', $userId);
                    },
                ])
                ->where('isGlobal', true)
                ->orderByDesc('id')
                ->paginate($perPage);

            return $this->paginated($actividades, ActividadResource::class, 'Actividades globales obtenidas');
        });
    }

    public function indexActividadRealizada(Request $request)
    {
        return $this->handle(function () use ($request) {
            $perPage = $request->input('perPage', 10);
            $userId = Auth::id();

            $actividades = Actividad::query()
                ->where('isGlobal', true)
                ->whereNull('idMateriaOfertada')
                ->whereHas('participacionActividad', function ($q) use ($userId) {
                    $q->where('idUsuario', $userId)
                        ->where('estadoProceso', EstadoParticipacionActividad::FINALIZADO);
                })
                ->orderByDesc('id')
                ->paginate($perPage);

            return $this->paginated($actividades, ActividadResource::class, 'Actividades globales realizadas obtenidas');
        });
    }

    public function resultadoActividadPersonal(Request $request, string $codigoActividad)
    {
        return $this->handle(function () use ($request, $codigoActividad) {
            $usuario = $request->user();

            $actividad = Actividad::with(['tipoActividad', 'pregunta'])
                ->where('codigoActividad', $codigoActividad)
                ->firstOrFail();

            // Todas las participaciones completadas del usuario
            $todasParticipaciones = ParticipacionActividad::where('idActividad', $actividad->id)
                ->where('idUsuario', $usuario->id)
                ->whereNotNull('fechaHoraFinEntrega')
                ->orderBy('numeroIntento')
                ->get();

            $intentosUsados = $todasParticipaciones->count();
            $intentosRestantes = $actividad->intentoMaximo - $intentosUsados;

            $ultimaParticipacion = $todasParticipaciones->last();

            // Participación en curso (sin fechaHoraFinEntrega)
            $participacionEnCurso = ParticipacionActividad::where('idActividad', $actividad->id)
                ->where('idUsuario', $usuario->id)
                ->whereNull('fechaHoraFinEntrega')
                ->latest()
                ->first();

            return $this->item(
                new QuizClasicoResource(
                    $actividad,
                    $intentosUsados,
                    $intentosRestantes,
                    $ultimaParticipacion,
                    false,
                    $participacionEnCurso?->id,
                    $todasParticipaciones   // ← NUEVO
                )
            );
        });
    }

    public function indexActividadCodigoMateria(Request $request, $codigoMateria)
    {
        return $this->handle(function () use ($request, $codigoMateria) {
            $user = Auth::user();
            $userId = Auth::id();
            // 1. Buscamos la materia por su código
            $materia = MateriaOfertada::where('codigoMateriaOfertada', $codigoMateria)->first();

            if (!$materia) {
                return response()->json(['message' => 'La materia no existe.'], 404);
            }

            // 2. 🔥 CONTROL DE ACCESO UNIFICADO
            if (!$user->hasRole('Admin')) {

                if ($user->hasRole('Estudiante')) {
                    $inscripcion = InscripcionMateria::where('idMateriaOfertada', $materia->id)
                        ->where('idUsuario', $user->id)
                        ->first();

                    if (!$inscripcion) {
                        return response()->json(['message' => 'No estás inscrito en esta materia.'], 403);
                    }

                    // ✅ Verificar que esté aceptado
                    if ($inscripcion->estado === Estado::EN_ESPERA) {
                        return response()->json(['message' => 'Tu inscripción está pendiente de aprobación.'], 403);
                    }
                } elseif ($user->hasRole('Docente')) {
                    // Verificar asignación del docente
                    $esDocente = AsignacionDocente::where('idMateriaOfertada', $materia->id)
                        ->where('idUsuario', $user->id)
                        ->exists();

                    if (!$esDocente) {
                        return response()->json(['message' => 'No estás asignado como docente en esta materia.'], 403);
                    }
                } else {
                    // Si tiene otro rol que no tiene acceso
                    return response()->json(['message' => 'No tienes permisos para ver esta sección.'], 403);
                }
            }

            $estadosPermitidos = ['programada', 'en_curso', 'finalizada'];

            if ($user->hasRole('Docente') || $user->hasRole('Admin')) {
                // Docente y Admin ven todos los estados
                $estadosPermitidos = ['programada', 'borrador', 'cancelada', 'en_curso', 'finalizada'];
            } elseif ($user->hasRole('Estudiante')) {
                // Estudiante solo estos
                $estadosPermitidos = ['programada', 'en_curso', 'finalizada'];
            }

            // 3. CONSULTA DE ACTIVIDADES (Solo llega aquí si pasó las validaciones o es Admin)
            $query = Actividad::select([
                'id',
                'nombreActividad',
                'descripcion',
                'tiempoMinutos',
                'intentoMaximo',
                'puntajeActividad',
                'estadoActividad',
                'fechaHoraInicio',
                'fechaHoraFin',
                'codigoActividad',
                'preguntasAleatorias',
                'respuestasAleatorias',
                'idTipoActividad',
                'idMateriaOfertada',
                'created_at'
            ])
                ->with([
                    'tipoActividad:id,nombreTipoActividad',
                    'materiaOfertada.inscripcionMateria' => function ($q) use ($user) {
                        $q->where('idUsuario', $user->id)
                            ->select('id', 'idMateriaOfertada', 'idUsuario', 'puntajeObtenido');
                    },
                ])
                ->where('idMateriaOfertada', $materia->id)
                ->withCount([
                    'pregunta as total_preguntas',
                    'participacionActividad as total_participantes',
                    'participacionActividad as ya_realice' => function ($q) use ($userId) {
                        $q->where('idUsuario', $userId);
                    },
                ])

                ->filter([
                    'nombreActividad' => $request->nombreActividad,
                    'estadoActividad' => $request->estadoActividad ?? $estadosPermitidos,

                    'idTipoActividad' => $request->idTipoActividad ?? null,

                ])
                ->orderBy('created_at', 'desc');

            $paginator = $query->paginate($request->per_page ?? 10);

            $items = ActividadResource::collection($paginator->getCollection());
            $inscripcionMateria = InscripcionMateria::where('idMateriaOfertada', $materia->id)
                ->where('idUsuario', $user->id)
                ->first();

            return response()->json([
                'status' => 'success',
                'code' => 200,
                'message' => 'Lista de actividades',
                'data' => [
                    'materiaOfertada' => [
                        'idMateriaOfertada' => $materia->id,
                        'nombreMateria' => optional($materia->materia)->nombreMateria,
                        'turno' => ucwords(str_replace('_', ' ', $materia->turno->value)),
                        'puntajeObtenidoEstudiante' => $inscripcionMateria?->puntajeObtenido ?? 0,
                    ],
                    'items' => $items,

                    'pagination' => [
                        'total' => $paginator->total(),
                        'count' => $paginator->count(),
                        'per_page' => $paginator->perPage(),
                        'current_page' => $paginator->currentPage(),
                        'total_pages' => $paginator->lastPage(),
                    ]
                ],
                'timestamp' => now()
            ]);
        });
    }

    public function store(StoreActividadRequest $request, MedioPreguntaService $medioService)
    {
        return $this->handle(function () use ($request, $medioService) {

            return DB::transaction(function () use ($request, $medioService) {

                $actividad = Actividad::create([
                    ...$request->except('preguntas'),
                    'puntajeActividad' => $request->puntajeActividad,
                    'codigoActividad' => Str::upper(Str::random(9)),
                ]);

                if ($request->idTipoActividad != 4 && $request->has('preguntas')) {

                    foreach ($request->preguntas as $index => $preguntaData) {

                        $tipo = $preguntaData['tipoPregunta'];
                        $respuestaCorrectaTexto = null;

                        if (in_array($tipo, ['opcion_multiple', 'verdadero_falso'])) {
                            $respuestaCorrectaTexto = collect($preguntaData['opciones'] ?? [])
                                ->where('esCorrecta', true)
                                ->pluck('textoOpcion')
                                ->map(fn($v) => trim($v))
                                ->implode(',');
                        }

                        if ($tipo === 'abierta') {
                            $respuestaCorrectaTexto = $preguntaData['respuestaTexto'] ?? null;
                        }

                        // ── Medio adjunto ──────────────────────────────────────
                        $medioPregunta = null;
                        $archivoKey = "preguntas.{$index}.medioPregunta";

                        if ($request->hasFile($archivoKey)) {
                            $medioPregunta = $medioService->subir(
                                $request->file($archivoKey)
                            );

                            // Adjuntar pines si es emparejar3D
                            $pinesRaw = $preguntaData['pines'] ?? null;
                            if ($pinesRaw) {
                                $medioPregunta['pines'] = json_decode($pinesRaw, true);
                            }
                        }
                        // ──────────────────────────────────────────────────────

                        $pregunta = $actividad->pregunta()->create([
                            'tipoPregunta' => $tipo,
                            'enunciado' => $preguntaData['enunciado'] ?? '',
                            'puntaje' => $preguntaData['puntaje'],
                            'respuestaCorrectaTexto' => $respuestaCorrectaTexto,
                            'medioPregunta' => $medioPregunta,
                        ]);

                        // Crear opciones: tipos con opciones normales + emparejar3D
                        if (in_array($tipo, ['opcion_multiple', 'verdadero_falso', 'emparejar3D'])) {
                            foreach ($preguntaData['opciones'] ?? [] as $opcion) {
                                $pregunta->opcion()->create([
                                    'textoOpcion' => $opcion['textoOpcion'],
                                    'esCorrecta' => filter_var($opcion['esCorrecta'], FILTER_VALIDATE_BOOLEAN),
                                    'idPin' => $opcion['idPin'] ?? null,
                                ]);
                            }
                        }
                    }
                }

                return $this->stored(
                    $actividad->load('pregunta.opcion'),
                    'Actividad creada correctamente'
                );
            });
        });
    }

    public function update(StoreActividadRequest $request, $idActividad)
    {
        return DB::transaction(function () use ($request, $idActividad) {

            $actividad = Actividad::with('pregunta.opciones')->findOrFail($idActividad);

            // 🔹 1. Actualizar actividad
            $actividad->update([
                ...$request->except('pregunta')
            ]);

            // 🔹 2. Si es MiniJuego → eliminar preguntas y salir
            if ($request->idTipoActividad == 4) {
                $actividad->pregunta()->delete();

                return response()->json([
                    'message' => 'Actividad actualizada (minijuego)',
                    'data' => $actividad
                ]);
            }

            // 🔹 3. Eliminar preguntas anteriores (cascade elimina opciones)
            $actividad->pregunta()->delete();

            // 🔹 4. Crear nuevas preguntas
            foreach ($request->pregunta as $preguntaData) {

                $tipo = $preguntaData['tipoPregunta'];
                $respuestaCorrectaTexto = null;

                // 🔥 GENERAR AUTOMÁTICAMENTE
                if (in_array($tipo, ['opcion_multiple', 'verdadero_falso'])) {

                    $correctas = collect($preguntaData['opciones'])
                        ->where('esCorrecta', true)
                        ->pluck('textoOpcion')
                        ->map(fn($v) => trim($v))
                        ->values();

                    $respuestaCorrectaTexto = $correctas->implode(',');
                }

                if ($tipo === 'abierta') {
                    $respuestaCorrectaTexto = $preguntaData['respuestaCorrectaTexto'] ?? null;
                }

                // 🔹 Crear pregunta
                $pregunta = $actividad->pregunta()->create([
                    'tipoPregunta' => $tipo,
                    'enunciado' => $preguntaData['enunciado'],
                    'puntaje' => $preguntaData['puntaje'],
                    'respuestaTexto' => $respuestaCorrectaTexto,
                ]);

                // 🔹 Opciones
                if (in_array($tipo, ['opcion_multiple', 'verdadero_falso'])) {
                    foreach ($preguntaData['opciones'] as $opcion) {
                        $pregunta->opciones()->create($opcion);
                    }
                }
            }

            return response()->json([
                'message' => 'Actividad actualizada correctamente',
                'data' => $actividad->load('pregunta.opciones')
            ]);
        });
    }

    public function listaRankingActividad(Request $request, $codigoActividad)
    {
        return $this->handle(function () use ($request, $codigoActividad) {
            $currentPage = (int) $request->get('page', 1);
            $perPage = (int) $request->get('per_page', 10);
            $skipTop = 3;

            $baseQuery = ParticipacionActividad::query()
                ->whereHas('actividad', fn($q) => $q->where('codigoActividad', $codigoActividad))
                ->with([
                    'usuario:id,usuario,nombreCompleto',
                    'actividad:id,nombreActividad',
                ])
                ->orderBy('notaActividad', 'desc')
                ->orderBy('fechaHoraFinEntrega', 'asc');

            // ── TOP 3 fijo ──────────────────────────────────────
            $top3 = (clone $baseQuery)->take($skipTop)->get()
                ->map(function ($item, $index) {
                    $item->posicion = $index + 1;
                    return $item;
                });

            // ── ITEMS paginados (misma lógica que resultadosActividad) ──
            $offset = $currentPage === 1 ? $skipTop : (($currentPage - 1) * $perPage);
            $limit = $currentPage === 1 ? ($perPage - $skipTop) : $perPage;

            $items = (clone $baseQuery)->offset($offset)->limit($limit)->get()
                ->map(function ($item, $index) use ($offset) {
                    $item->posicion = $offset + $index + 1; // posición viene del backend
                    return $item;
                });

            $total = (clone $baseQuery)->count() - $skipTop;
            $totalPages = (int) ceil($total / $perPage);

            return response()->json([
                'status' => 'success',
                'code' => 200,
                'message' => 'Ranking estudiantes',
                'data' => [
                    'top3' => ListaRankingResource::collection($top3),
                    'items' => ListaRankingResource::collection($items),
                    'pagination' => [
                        'total' => $total,
                        'count' => $items->count(),
                        'per_page' => $perPage,
                        'current_page' => $currentPage,
                        'total_pages' => $totalPages,
                    ],
                ],
                'timestamp' => now(),
            ]);
        });
    }

    public function exportarResultados($codigoActividad)
    {
        try {
            $actividad = Actividad::where('codigoActividad', $codigoActividad)->first();
            if (!$actividad) {
                return response()->json(['status' => 'error', 'message' => 'Actividad no encontrada'], 404);
            }
            $nombreArchivo = $actividad->codigoActividad . '.xlsx';
            $rutaRelativa = 'Reports-Actividades/' . $nombreArchivo;
            // Limpiar búfer para evitar corrupción
            while (ob_get_level()) {
                ob_end_clean();
            }
            // 1. REVISAR SI YA EXISTE EN EL DISCO PUBLIC
            if (Storage::disk('public')->exists($rutaRelativa)) {
                // Ya existe, lo descargamos directo
                return Storage::disk('public')->download($rutaRelativa, $nombreArchivo);
            }
            // 2. SI NO EXISTE: Generar, Guardar y luego Descargar
            $excel = new ActividadResultadosExport($actividad->id);

            // Guardamos en: storage/app/public/Reports-Actividades
            \Maatwebsite\Excel\Facades\Excel::store($excel, $rutaRelativa, 'public');
            // Descargamos
            return \Maatwebsite\Excel\Facades\Excel::download($excel, $nombreArchivo);
        } catch (\Exception $e) {
            return response()->json([
                'status' => 'error',
                'message' => 'Error: ' . $e->getMessage()
            ], 500);
        }
    }

    public function entrarSalaActividad($codigoActividad)
    {
        return $this->handle(function () use ($codigoActividad) {

            $actividad = Actividad::with([
                'tipoActividad',
                'materiaOfertada'
            ])->where('codigoActividad', $codigoActividad)->firstOrFail();

            $user = Auth::user();

            // -------------------------------
            // VALIDACIÓN DE ESTADO ACTIVIDAD
            // -------------------------------
            $estadosBloqueados = [
                EstadoActividades::BORRADOR,
                EstadoActividades::FINALIZADA,
                EstadoActividades::CANCELADA,
            ];

            if (in_array($actividad->estadoActividad, $estadosBloqueados)) {
                return $this->error(
                    'No puedes ingresar a esta actividad. Estado: ' . $actividad->estadoActividad->value
                );
            }

            $materia = $actividad->materiaOfertada;

            // =====================================================
            // 🔓 CASO 1: ACTIVIDAD GLOBAL (SIN MATERIA)
            // =====================================================
            if (!$materia) {
                SalaUsuario::create([
                    'idActividad' => $actividad->idActividad,
                    'idUsuario' => $user->idUsuario,
                    'estado' => EstadoSalaUsuario::INGRESO_SALA,
                ]);
            }

            // =====================================================
            // 🔒 CASO 2: ACTIVIDAD ASOCIADA A MATERIA
            // =====================================================
            if ($materia) {

                // 🔵 SOLO ESTUDIANTE SE REGISTRA EN SALA
                if ($user->hasRole('Estudiante')) {

                    $inscripcion = InscripcionMateria::where('idMateriaOfertada', $materia->idMateriaOfertada)
                        ->where('idUsuario', $user->idUsuario)
                        ->first();

                    if (!$inscripcion) {
                        return $this->error('No estás inscrito en esta materia como estudiante.');
                    }

                    if ($inscripcion->estado === Estado::EN_ESPERA) {
                        return $this->error('Tu inscripción está pendiente de aprobación.', 403);
                    }

                    SalaUsuario::create([
                        'idActividad' => $actividad->idActividad,
                        'idUsuario' => $user->idUsuario,
                        'estado' => EstadoSalaUsuario::INGRESO_SALA,
                    ]);
                }

                // 🔴 DOCENTE SOLO VALIDA, NO SE REGISTRA EN SALA
                if ($user->hasRole('Docente')) {

                    $inscrito = AsignacionDocente::where('idMateriaOfertada', $materia->idMateriaOfertada)
                        ->where('idUsuario', $user->idUsuario)
                        ->exists();

                    if (!$inscrito) {
                        return $this->error('No tienes asignación docente en esta materia.');
                    }
                }
            }

            event(new ActividadSalaUsuarioEvento($actividad->idActividad, $user, 'join'));

            $tipoNombre = $actividad->tipoActividad->nombreTipoActividad;
            $enCurso = $actividad->estadoActividad === EstadoActividades::EN_CURSO;

            // -------------------------------
            // QUIZ RANKING
            // -------------------------------
            if ($tipoNombre === 'Quiz ranking') {
                return $this->success('Entrando a Quiz Ranking.', [
                    'accion' => $enCurso ? 'iniciar_quiz' : 'esperar',
                    'tipo' => 'ranking',
                    'canal' => 'ranking.' . $actividad->idActividad,
                    'idActividad' => $actividad->idActividad,
                ]);
            }

            // -------------------------------
            // QUIZ GRUPAL
            // -------------------------------
            if ($tipoNombre === 'Quiz grupal') {
                $equipo = Equipo::where('idActividad', $actividad->idActividad)
                    ->whereHas('equipoUsuario', function ($q) use ($user) {
                        $q->where('idUsuario', $user->idUsuario);
                    })->first();

                return $this->success('Entrando a Quiz Grupal.', [
                    'accion' => $enCurso ? 'iniciar_quiz' : 'esperar',
                    'tipo' => 'grupal',
                    'canal' => 'grupal.' . $actividad->idActividad,
                    'idActividad' => $actividad->idActividad,
                    'equipo' => $equipo ? [
                        'idEquipo' => $equipo->idEquipo,
                        'nombreEquipo' => $equipo->nombreEquipo,
                        'codigoEquipo' => $equipo->codigoEquipo,
                    ] : null,
                ]);
            }

            // -------------------------------
            // OTROS TIPOS
            // -------------------------------
            return $this->success('Entrada registrada.', [
                'accion' => $enCurso ? 'iniciar_quiz' : 'esperar',
                'tipo' => strtolower(str_replace(' ', '_', $tipoNombre)),
                'canal' => null,
                'idActividad' => $actividad->idActividad,
            ]);
        });
    }

    public function salirSalaActividad($codigoActividad)
    {
        return $this->handle(function () use ($codigoActividad) {

            $actividad = Actividad::where('codigoActividad', $codigoActividad)->firstOrFail();
            $user = Auth::user();

            SalaUsuario::create([
                'idActividad' => $actividad->idActividad,
                'idUsuario' => $user->idUsuario,
                'estado' => EstadoSalaUsuario::SALIO_SALA,
            ]);

            event(new ActividadSalaUsuarioEvento($actividad->idActividad, $user, 'leave'));

            return $this->success('Salida de actividad registrada.');
        });
    }

    // SOLO APLICA PARA QUIZ RANKING, GRUPAL
    public function iniciarActividadDocente($codigoActividad)
    {
        return $this->handle(function () use ($codigoActividad) {
            // ✅ buscar por codigoActividad, no por id
            $actividad = Actividad::with('tipoActividad')
                ->where('codigoActividad', $codigoActividad)
                ->firstOrFail();

            if ($actividad->estadoTexto !== EstadoActividades::PROGRAMADA) {
                return $this->error('Solo se puede iniciar una actividad programada. Estado actual: ' . $actividad->estadoTexto);
            }

            $actividad->update([
                'estadoTexto' => EstadoActividades::EN_CURSO,
                'fechaHoraInicio' => now(),
            ]);

            $tipoNombre = $actividad->tipoActividad->nombreTipoActividad;

            $tipo = match ($tipoNombre) {
                'Quiz ranking' => 'ranking',
                'Quiz grupal' => 'grupal',
                'Quiz clasico' => 'quiz_clasico',
                'MiniJuego' => 'minijuego',
                default => 'desconocido',
            };

            event(new QuizIniciadoEvento($actividad->id, $tipo));

            return $this->success('Actividad iniciada.', [
                'idActividad' => $actividad->id,
                'tipo' => $tipo,
                'estado' => EstadoActividades::EN_CURSO,
                'fechaHoraInicio' => $actividad->fechaHoraInicio,
            ]);
        });
    }
    public function finalizarActividadDocente($idActividad)
    {
        return $this->handle(function () use ($idActividad) {
            $actividad = Actividad::findOrFail($idActividad);

            // Solo se puede finalizar si está EN_CURSO
            if ($actividad->estado !== EstadoActividades::EN_CURSO) {
                return $this->error('Solo se puede finalizar una actividad en curso. Estado actual: ' . $actividad->estado);
            }

            $actividad->update([
                'estadoTexto' => EstadoActividades::FINALIZADA,
                'fechaHoraFin' => now(),
                'actividadRealizada' => true,
            ]);

            // Marcar como SALIO_SALA a todos los que siguen en la sala
            SalaUsuario::where('idActividad', $idActividad)
                ->where('estadoTexto', EstadoSalaUsuario::INGRESO_SALA)
                ->update(['estadoTexto' => EstadoSalaUsuario::FINALIZO_ACTIVIDAD]);

            // Notificar a todos en el canal
            //event(new ActividadFinalizadaEvento($idActividad));

            return $this->success('Actividad finalizada.', [
                'idActividad' => $idActividad,
                'estado' => EstadoActividades::FINALIZADA,
                'fechaHoraFin' => $actividad->fechaHoraFin,
            ]);
        });
    }





    public function actividadesPorCodigoActividad($codigoActividad)
    {
        return $this->handle(function () use ($codigoActividad) {

            $user = Auth::user();

            $query = Actividad::select([
                'id',
                'nombreActividad',
                'descripcion',
                'isGlobal',
                'tiempoMinutos',
                'intentoMaximo',
                'puntajeActividad',
                'estadoActividad',
                'fechaHoraInicio',
                'fechaHoraFin',
                'codigoActividad',
                'preguntasAleatorias',
                'respuestasAleatorias',
                'idTipoActividad',
                'idMateriaOfertada'
            ])->with(
                    [
                        'tipoActividad:id,nombreTipoActividad',
                        'materiaOfertada:id,idMateria',
                        'materiaOfertada.materia:id,nombreMateria',
                        'pregunta:id,tipoPregunta,enunciado,puntaje,respuestaCorrectaTexto,idActividad',
                        'pregunta.opcion:id,textoOpcion,esCorrecta,idPregunta'
                    ]
                )->withCount([
                        'pregunta as total_preguntas',
                        'participacionActividad as total_participantes'
                    ])
                ->where('codigoActividad', $codigoActividad)
                ->visiblePara($user)
                ->firstOrFail();

            return $this->success(
                'Actividad obtenida correctamente',
                new ActividadResource($query)
            );
        });
    }

    public function indexActividadSinMateria(Request $request)
    {
        return $this->handle(function () use ($request) {
            $user = Auth::user();

            $estadosPermitidos = $user->hasRole('Estudiante')
                ? ['programada', 'en_curso', 'finalizada']
                : ['programada', 'borrador', 'cancelada', 'en_curso', 'finalizada'];

            $query = Actividad::select([
                'id',
                'nombreActividad',
                'descripcion',
                'tiempoMinutos',
                'intentoMaximo',
                'puntajeActividad',
                'estadoActividad',
                'fechaHoraInicio',
                'fechaHoraFin',
                'codigoActividad',
                'preguntasAleatorias',
                'respuestasAleatorias',
                'idTipoActividad',
                'idMateriaOfertada',
                'created_at',
            ])
                ->with(['tipoActividad:id,nombreTipoActividad'])
                ->whereNull('idMateriaOfertada')
                ->withCount([
                    'pregunta as total_preguntas',
                    'participacionActividad as total_participantes',
                ])
                ->filter([
                    'search' => $request->search ?? null,        // ← fix
                    'estadoActividad' => $request->estadoActividad
                        ? [$request->estadoActividad]
                        : $estadosPermitidos,
                    'idTipoActividad' => $request->idTipoActividad ?? null,
                ])
                ->orderBy('created_at', 'desc');

            $paginator = $query->paginate($request->per_page ?? 10);

            return $this->paginated($paginator, ActividadResource::class, 'Lista de actividades');
        });
    }

    public function indexActividadPorMateria(Request $request)
    {
        return $this->handle(function () use ($request) {
            $user = Auth::user();

            $idMateriasInscritas = InscripcionMateria::where('idUsuario', $user->id)
                ->where('estado', '!=', Estado::EN_ESPERA)
                ->pluck('idMateriaOfertada');

            $idMateriasAsignadas = AsignacionDocente::where('idUsuario', $user->id)
                ->pluck('idMateriaOfertada');

            $todasLasMaterias = $idMateriasInscritas->merge($idMateriasAsignadas)->unique();

            if ($todasLasMaterias->isEmpty()) {
                return $this->collection([], 'No tienes materias asignadas ni inscritas.');
            }

            $estadosEstudiante = ['programada', 'en_curso', 'finalizada'];
            $estadosDocente = ['programada', 'borrador', 'cancelada', 'en_curso', 'finalizada'];

            $query = Actividad::select([
                'id',
                'nombreActividad',
                'estadoActividad',
                'codigoActividad',
                'idTipoActividad',
                'idMateriaOfertada',
                'created_at',
            ])
                ->with([
                    'tipoActividad:id,nombreTipoActividad',
                    'materiaOfertada:id,idMateria,codigoMateriaOfertada,turno',
                    'materiaOfertada.materia:id,nombreMateria',
                    'materiaOfertada.inscripcionMateria' => function ($q) use ($user) {
                        $q->where('idUsuario', $user->id)
                            ->select('id', 'idMateriaOfertada', 'idUsuario', 'puntajeObtenido');
                    },
                ])
                ->withCount([
                    'pregunta as total_preguntas',
                    'participacionActividad as total_participantes',
                ])
                ->where(function ($q) use ($idMateriasAsignadas, $idMateriasInscritas, $estadosEstudiante, $estadosDocente) {
                    if ($idMateriasAsignadas->isNotEmpty()) {
                        $q->orWhere(function ($sub) use ($idMateriasAsignadas, $estadosDocente) {
                            $sub->whereIn('idMateriaOfertada', $idMateriasAsignadas)
                                ->whereIn('estadoActividad', $estadosDocente);
                        });
                    }
                    if ($idMateriasInscritas->isNotEmpty()) {
                        $q->orWhere(function ($sub) use ($idMateriasInscritas, $estadosEstudiante) {
                            $sub->whereIn('idMateriaOfertada', $idMateriasInscritas)
                                ->whereIn('estadoActividad', $estadosEstudiante);
                        });
                    }
                })
                ->filter([
                    'search' => $request->search ?? null,
                    'estadoActividad' => $request->estadoActividad ?? null,
                    'idTipoActividad' => $request->idTipoActividad ?? null,
                ])
                ->orderBy('created_at', 'desc');

            $paginator = $query->paginate($request->per_page ?? 10);

            return $this->paginated($paginator, ActividadMateriaResource::class, 'Lista de actividades');
        });
    }


    // SOLO APLICA PARA QUIZ CLASICO Y MINIJUEGO
    public function iniciarActividadEstudiante($idActividad)
    {
        return $this->handle(function () use ($idActividad) {
            $actividad = Actividad::with('tipoActividad')->findOrFail($idActividad);
            $user = Auth::user();

            $tipoNombre = $actividad->tipoActividad->nombreTipoActividad;
            if (!in_array($tipoNombre, ['Quiz clasico', 'MiniJuego'])) {
                return $this->error('Este método solo aplica para Quiz Clásico y MiniJuego.');
            }

            // DESPUÉS
            $ahora = now();
            $estadosPermitidos = [EstadoActividades::EN_CURSO, EstadoActividades::PROGRAMADA];

            if (!in_array($actividad->estado, $estadosPermitidos)) {
                return $this->error('La actividad no está disponible. Estado: ' . $actividad->estado);
            }

            if ($ahora->lt($actividad->fechaHoraInicio)) {
                return $this->error('La actividad aún no ha comenzado.');
            }

            if ($ahora->gt($actividad->fechaHoraFin)) {
                return $this->error('La actividad ya cerró.');
            }

            // Buscar último intento
            $ultimoIntento = ParticipacionActividad::where('idActividad', $idActividad)
                ->where('idUsuario', $user->id)
                ->orderByDesc('numeroIntento')
                ->first();

            // Si hay un intento EN_EJECUCION → retomar
            if ($ultimoIntento?->estadoTexto === EstadoParticipacionActividad::EN_EJECUCION) {
                return $this->success('Retomando actividad.', [
                    'idParticipacionActividad' => $ultimoIntento->id,
                    'fechaHoraMaximoEntrega' => $ultimoIntento->fechaHoraMaximoEntrega,
                    'numeroIntento' => $ultimoIntento->numeroIntento,
                    'tipo' => strtolower(str_replace(' ', '_', $tipoNombre)),
                ]);
            }

            // Validar intentos máximos
            if ($ultimoIntento && $ultimoIntento->numeroIntento >= $actividad->intentoMaximo) {
                return $this->error('Ya has agotado todos tus intentos.');
            }

            // Calcular fechaHoraMaximoEntrega
            $fechaHoraMaximoEntrega = $ahora->copy()->addMinutes($actividad->tiempoMinutos);

            // Si supera el cierre de la actividad → recortar
            if ($fechaHoraMaximoEntrega->gt($actividad->fechaHoraFin)) {
                $fechaHoraMaximoEntrega = $actividad->fechaHoraFin;
            }

            $nuevoIntento = ParticipacionActividad::create([
                'idActividad' => $idActividad,
                'idUsuario' => $user->id,
                'fechaHoraInicio' => $ahora,
                'fechaHoraMaximoEntrega' => $fechaHoraMaximoEntrega,
                'estadoTexto' => Estad::EN_EJECUCION,
                'numeroIntento' => $ultimoIntento ? $ultimoIntento->numeroIntento + 1 : 1,
            ]);

            return $this->success('Quiz iniciado.', [
                'idParticipacionActividad' => $nuevoIntento->id,
                'fechaHoraInicio' => $nuevoIntento->fechaHoraInicio,
                'fechaHoraMaximoEntrega' => $nuevoIntento->fechaHoraMaximoEntrega,
                'numeroIntento' => $nuevoIntento->numeroIntento,
                'tipo' => strtolower(str_replace(' ', '_', $tipoNombre)),
            ]);
        });
    }
    public function entregarQuizClasicoActividadEstudiante(Request $request, $idParticipacionActividad)
    {
        return $this->handle(function () use ($request, $idParticipacionActividad) {
            $participacionActividad = ParticipacionActividad::with([
                'actividad.pregunta.opciones',
            ])->findOrFail($idParticipacionActividad);

            $user = Auth::user();

            if ($participacionActividad->idUsuario !== $user->id) {
                return $this->responseForbidden('No tienes permiso para entregar esta actividad.');
            }

            if ($participacionActividad->estadoTexto !== EstadoProceso::EN_EJECUCION) {
                return $this->error('Esta actividad ya fue entregada o no está en ejecución.');
            }

            if (now()->gt($participacionActividad->fechaHoraMaximoEntrega)) {
                return $this->error('El tiempo límite para entregar ha expirado.');
            }

            $this->validateRequest($request->all(), [
                'respuestas' => 'required|array|min:1',
                'respuestas.*.idPregunta' => 'required|integer|exists:preguntas,id',
                'respuestas.*.idOpcion' => 'nullable|integer|exists:opciones,id',
                'respuestas.*.respuestaTexto' => 'nullable|string',
            ]);

            $actividad = $participacionActividad->actividad;
            $esGlobal = is_null($actividad->idMateriaOfertada);
            $preguntas = $actividad->pregunta->keyBy('id');
            $puntajeTotal = $preguntas->sum('puntaje');
            $puntajeObtenido = 0;
            $ahora = now();
            $respuestasGuardar = [];

            foreach ($request->respuestas as $respuesta) {
                $pregunta = $preguntas->get($respuesta['idPregunta']);
                if (!$pregunta)
                    continue;

                $esCorrecta = false;
                $puntaje = 0;
                $respuestaCorrectaTexto = '';

                if (in_array($pregunta->tipoPregunta, ['opcion_multiple', 'verdadero_falso'])) {
                    if (!empty($respuesta['idOpcion'])) {
                        $opcion = $pregunta->opciones->firstWhere('id', $respuesta['idOpcion']);
                        if ($opcion) {
                            // Guardar el texto de la opción elegida
                            $respuestaTexto = $opcion->textoOpcion;
                            if ($opcion->esCorrecta) {
                                $esCorrecta = true;
                                $puntaje = $pregunta->puntaje;
                                $puntajeObtenido += $puntaje;
                            }
                        }
                    }
                }

                if ($pregunta->tipoPregunta === 'abierta') {
                    $respuestaEstudiante = $this->normalizarTextoMayusculas($respuesta['respuestaTexto'] ?? '');
                    $respuestaCorrecta = $this->normalizarTextoMayusculas($pregunta->respuestaTexto ?? '');
                    $respuestaCorrectaTexto = $respuestaEstudiante;

                    if ($respuestaEstudiante === $respuestaCorrecta) {
                        $esCorrecta = true;
                        $puntaje = $pregunta->puntaje;
                        $puntajeObtenido += $puntaje;
                    }
                }

                $respuestasGuardar[] = [
                    'idPregunta' => $pregunta->id,
                    ' idParticipacionActividad' => $participacionActividad->id,
                    'idOpcion' => $respuesta['idOpcion'] ?? null,
                    'respuestaTexto' => $respuestaTexto,
                    'esCorrecta' => $esCorrecta,
                    'puntaje' => $puntaje,
                    'fechaHoraRespuesta' => $ahora,
                    'created_at' => $ahora,
                    'updated_at' => $ahora,
                ];
            }

            Respuesta::insert($respuestasGuardar);

            $notaFinal = !$esGlobal && $puntajeTotal > 0
                ? round(($puntajeObtenido / $puntajeTotal) * $actividad->puntajeActividad, 1)
                : 0;

            $participacionActividad->update([
                'estadoTexto' => EstadoActividadEstudiante::FINALIZADO,
                'fechaHoraFinEntrega' => $ahora,
                'puntajeActividad' => $notaFinal,
            ]);

            return $this->success('Quiz entregado correctamente.', [
                ' idParticipacionActividad' => $participacionActividad->id,
                'puntajeObtenido' => $puntajeObtenido,
                'puntajeTotal' => $puntajeTotal,
                'notaFinal' => $notaFinal,
                'esGlobal' => $esGlobal,
                'fechaHoraFinEntrega' => $ahora,
            ]);
        });
    }
}
