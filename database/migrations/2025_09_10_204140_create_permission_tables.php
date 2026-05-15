<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;
use Illuminate\Support\Facades\Hash;
use Spatie\Permission\Models\Role;
use Spatie\Permission\Models\Permission;
use App\Models\User;

return new class extends Migration {
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        $teams = config('permission.teams');
        $tableNames = config('permission.table_names');
        $columnNames = config('permission.column_names');
        $pivotRole = $columnNames['role_pivot_key'] ?? 'role_id';
        $pivotPermission = $columnNames['permission_pivot_key'] ?? 'permission_id';

        throw_if(empty($tableNames), new Exception('Error: config/permission.php not loaded. Run [php artisan config:clear] and try again.'));
        throw_if($teams && empty($columnNames['team_foreign_key'] ?? null), new Exception('Error: team_foreign_key on config/permission.php not loaded. Run [php artisan config:clear] and try again.'));

        Schema::create($tableNames['permissions'], static function (Blueprint $table) {
            $table->bigIncrements('id');
            $table->string('name');
            $table->string('guard_name');
            $table->timestamps();
            $table->unique(['name', 'guard_name']);
        });

        Schema::create($tableNames['roles'], static function (Blueprint $table) use ($teams, $columnNames) {
            $table->bigIncrements('id');
            if ($teams || config('permission.testing')) {
                $table->unsignedBigInteger($columnNames['team_foreign_key'])->nullable();
                $table->index($columnNames['team_foreign_key'], 'roles_team_foreign_key_index');
            }
            $table->string('name');
            $table->string('guard_name');
            $table->timestamps();
            if ($teams || config('permission.testing')) {
                $table->unique([$columnNames['team_foreign_key'], 'name', 'guard_name']);
            } else {
                $table->unique(['name', 'guard_name']);
            }
        });

        Schema::create($tableNames['model_has_permissions'], static function (Blueprint $table) use ($tableNames, $columnNames, $pivotPermission, $teams) {
            $table->unsignedBigInteger($pivotPermission);
            $table->string('model_type');
            $table->unsignedBigInteger($columnNames['model_morph_key']);
            $table->index([$columnNames['model_morph_key'], 'model_type'], 'model_has_permissions_model_id_model_type_index');
            $table->foreign($pivotPermission)
                ->references('id')
                ->on($tableNames['permissions'])
                ->onDelete('cascade');
            if ($teams) {
                $table->unsignedBigInteger($columnNames['team_foreign_key']);
                $table->index($columnNames['team_foreign_key'], 'model_has_permissions_team_foreign_key_index');
                $table->primary(
                    [$columnNames['team_foreign_key'], $pivotPermission, $columnNames['model_morph_key'], 'model_type'],
                    'model_has_permissions_permission_model_type_primary'
                );
            } else {
                $table->primary(
                    [$pivotPermission, $columnNames['model_morph_key'], 'model_type'],
                    'model_has_permissions_permission_model_type_primary'
                );
            }
        });

        Schema::create($tableNames['model_has_roles'], static function (Blueprint $table) use ($tableNames, $columnNames, $pivotRole, $teams) {
            $table->unsignedBigInteger($pivotRole);
            $table->string('model_type');
            $table->unsignedBigInteger($columnNames['model_morph_key']);
            $table->index([$columnNames['model_morph_key'], 'model_type'], 'model_has_roles_model_id_model_type_index');
            $table->foreign($pivotRole)
                ->references('id')
                ->on($tableNames['roles'])
                ->onDelete('cascade');
            if ($teams) {
                $table->unsignedBigInteger($columnNames['team_foreign_key']);
                $table->index($columnNames['team_foreign_key'], 'model_has_roles_team_foreign_key_index');
                $table->primary(
                    [$columnNames['team_foreign_key'], $pivotRole, $columnNames['model_morph_key'], 'model_type'],
                    'model_has_roles_role_model_type_primary'
                );
            } else {
                $table->primary(
                    [$pivotRole, $columnNames['model_morph_key'], 'model_type'],
                    'model_has_roles_role_model_type_primary'
                );
            }
        });

        Schema::create($tableNames['role_has_permissions'], static function (Blueprint $table) use ($tableNames, $pivotRole, $pivotPermission) {
            $table->unsignedBigInteger($pivotPermission);
            $table->unsignedBigInteger($pivotRole);
            $table->foreign($pivotPermission)
                ->references('id')
                ->on($tableNames['permissions'])
                ->onDelete('cascade');
            $table->foreign($pivotRole)
                ->references('id')
                ->on($tableNames['roles'])
                ->onDelete('cascade');
            $table->primary([$pivotPermission, $pivotRole], 'role_has_permissions_permission_id_role_id_primary');
        });

        app('cache')
            ->store(config('permission.cache.store') != 'default' ? config('permission.cache.store') : null)
            ->forget(config('permission.cache.key'));



        $tablas = [
            'backup' => [
                'permisos' => ['index'],
                'extras' => ['tablas', 'datos', 'mensual', 'rango', 'restaurar', 'descargar']
            ],

            'notificaciones' => [
                'permisos' => ['index'],
                'extras' => ['leer', 'leerTodas']
            ],
            'periodos' => [
                'permisos' => [],
                'extras' => ['sistemaAcademico']
            ],
            'materias' => [
                'permisos' => ['index'],
                'extras' => []
            ],
            'materiaEstudiantes' => [
                'permisos' => ['index', 'store'],
                'extras' => ['aceptarEstudiante']
            ],
            'materiaHabilitadas' => [
                'permisos' => ['index', 'store'],
                'extras' => []
            ],
            'tiposActividades' => [
                'permisos' => ['index'],
                'extras' => []
            ],
            'actividades' => [
                'permisos' => ['store', 'update', 'show'],
                'extras' => [
                    'materia',
                    'personal',
                    'global',
                    'resultado',
                    'realizado',
                    'rankingDetalle',
                    'exportarResultado',
                ]
            ],
            'minijuegos' => [
                'permisos' => ['index'],
                'extras' => ['info']
            ],
            'cartas' => [
                'permisos' => ['index'],
                'extras' => []
            ],
            'certificados' => [
                'permisos' => [],
                'extras' => ['indexUsuario']
            ],
            'islas' => [
                'permisos' => ['index'],
                'extras' => []
            ],

            'facultades' => [
                'permisos' => ['store', 'update', 'destroy'],
                'extras' => []
            ],
            'carreras' => [
                'permisos' => ['store', 'update', 'destroy'],
                'extras' => []
            ],



            // 'misiones' => [
            //     'permisos' => ['listar', 'crear', 'eliminar'],
            //     'extras' => []
            // ],



        ];


        /*

        // Insertar permisos  
        $tablas = [
            'roles' => [
                'permisos' => ['indexRoles', 'index', 'show', 'store', 'update', 'destroy'],
                'extras'   => ['asignarRolUsuario', 'indexUsuariosPorRol']
            ],
            'permissions' => [
                'permisos' => ['index', 'show', 'store', 'update', 'destroy'],
                'extras'   => ['asignarPermisosRol', 'indexPermisosRol']
            ],

            'users' => [
                'permisos' => ['index', 'show', 'store', 'update', 'destroy'],
                'extras'   => [
                    'all',
                    'updateEstado',
                    'EstudiantesActivos',
                    'EstudiantesAll',
                    'DocenteActivos',
                    'DocenteAll',
                    'Admin',
                    'indexUsuariosSinRol',
                    'certificadoEstudiante',
                ]
            ],

            'facultades' => [
                'permisos' => ['index', 'show', 'store', 'update', 'destroy'],
                'extras'   => ['all', 'updateEstado']
            ],
            'misiones' => [
                'permisos' => ['index'],
                'extras'   => []
            ],
            'tareaMisiones' => [
                'permisos' => ['index', 'show'],
                'extras'   => []
            ],
            'tareaUsuario' => [
                'permisos' => ['index', 'store'],
                'extras'   => ['updateEstado']
            ],
            'carreras' => [
                'permisos' => ['index', 'show', 'store', 'update', 'destroy'],
                'extras'   => ['all', 'updateEstado']
            ],
            'carreraEstudiantes' => [
                'permisos' => ['indexP', 'index', 'show', 'store', 'update', 'destroy'],
                'extras'   => ['all', 'indexCarreraEstudiante', 'updateEstado']
            ],
            'materias' => [
                'permisos' => ['index', 'show', 'store', 'update', 'destroy'],
                'extras'   => ['all', 'updateEstado', 'indexMateriaCarrera']
            ],
            'materiaCarrera' => [
                'permisos' => ['index', 'show', 'store', 'update', 'destroy'],
                'extras'   => ['all']
            ],
            'turnos' => [
                'permisos' => ['index', 'show', 'store', 'update', 'destroy'],
                'extras'   => []
            ],

            'materiaHabilitadas' => [
                'permisos' => ['index', 'indexDocente',  'show', 'store', 'update', 'destroy'],
                'extras'   => [
                    'all',
                    'updateEstado',
                    'index',
                    'verAlumnosMateria',
                    'indexCodMateria',
                ]
            ],
            'materiaEstudiantes' => [
                'permisos' => ['index', 'show', 'store', 'update', 'destroy'],
                'extras'   => ['all', 'updateEstado',]
            ],
            'tipoActividades' => [
                'permisos' => ['index', 'show', 'store', 'update', 'destroy'],
                'extras'   => []
            ],
            'actividades' => [
                'permisos' => ['indexDocente', 'indexEstudiante', 'index', 'show', 'store', 'update', 'destroy'],
                'extras'   => [
                    'all',
                    'copy',
                    // Permisos del lobby
                    'jugadoresConectados',           // Estudiante ver jugadores
                    'jugadoresConectadosDocente',    // Docente ver jugadores
                    'conectarJugadores',             // Conectarse al lobby
                    'desconectarJugadores',          // Desconectarse del lobby
                    'obtenerEstado',                 // Verificar si actividad inició
                    // Permisos de control
                    'iniciar',                       // Docente iniciar actividad
                    'obtenerProgreso',               // Docente ver progreso en tiempo real
                    'obtenerResultados',             // Docente ver resultados finales
                    // ✅ NUEVOS: Permisos de intentos
                    'verificarIntentos',             // Verificar intentos disponibles
                    'obtenerDetalleIntento',         // Ver detalle de un intento específico
                    'actividadesSinMateria',          // 
                    'indexDocente',
                    'iniciar',
                ]
            ],
            'actividadesBases' => [
                'permisos' => ['index', 'show', 'store', 'update', 'destroy'],
                'extras'   => ['all']
            ],
            'actividadEstudiantes' => [
                'permisos' => ['indexP', 'index', 'show', 'store', 'update', 'destroy'],
                'extras'   => ['all']
            ],
            'quizBases' => [
                'permisos' => ['index', 'show', 'store', 'update', 'destroy'],
                'extras'   => []
            ],
            'preguntas' => [
                'permisos' => ['index', 'show', 'store', 'update', 'destroy'],
                'extras'   => [
                    'storeOpciones',
                    'obtenerPreguntas',  // Para que el estudiante obtenga preguntas del quiz
                ]
            ],
            'preguntaBases' => [
                'permisos' => ['index', 'show', 'store', 'update', 'destroy'],
                'extras'   => []
            ],
            'opciones' => [
                'permisos' => ['index', 'show', 'store', 'update', 'destroy'],
                'extras'   => []
            ],
            'opcionBases' => [
                'permisos' => ['index', 'show', 'store', 'update', 'destroy'],
                'extras'   => []
            ],
            'respuestas' => [
                'permisos' => ['indexP', 'index', 'show', 'store', 'update', 'destroy'],
                'extras'   => [
                    'guardar',      // Guardar respuesta individual
                    'finalizar',    // Finalizar quiz
                    'obtenerRespuestas' // Obtener respuestas de un estudiante
                ]
            ],
        ];

        */
        // Crear permisos en la BD
        foreach ($tablas as $tabla => $config) {
            foreach ($config['permisos'] as $permiso) {
                Permission::firstOrCreate([
                    'name' => "$permiso.$tabla",
                    'guard_name' => 'api'
                ]);
            }
            foreach ($config['extras'] as $extra) {
                Permission::firstOrCreate([
                    'name' => "$extra.$tabla",
                    'guard_name' => 'api'
                ]);
            }
        }


        // Roles
        $roles = [
            'Admin' => Role::firstOrCreate(['name' => 'Admin', 'guard_name' => 'api']),
            'Docente' => Role::firstOrCreate(['name' => 'Docente', 'guard_name' => 'api']),
            'Estudiante' => Role::firstOrCreate(['name' => 'Estudiante', 'guard_name' => 'api']),
        ];

        /*
        // Permisos por rol
        $permisosPorRol = [
            'Estudiante' => [
                // TAREAS
                'show.tareaMisiones',
                'index.tareaUsuario',
                'store.tareaUsuario',
                'updateEstado.tareaUsuario',

                // ✅ ACTIVIDADES - PERMISOS ESTUDIANTE
                'index.actividades',
                'all.actividades',
                'show.actividades',
                'indexEstudiante.actividades',
                'jugadoresConectados.actividades',      // Ver jugadores en el lobby
                'conectarJugadores.actividades',        // Conectarse al lobby
                'desconectarJugadores.actividades',     // Desconectarse del lobby
                'obtenerEstado.actividades',            // Verificar si la actividad inició
                'verificarIntentos.actividades',        // ✅ NUEVO: Verificar intentos disponibles
                'obtenerDetalleIntento.actividades',    // ✅ NUEVO: Ver detalle de intentos

                // ✅ ACTIVIDAD ESTUDIANTE
                'indexP.actividadEstudiantes',
                'store.actividadEstudiantes',

                // ✅ PREGUNTAS - PERMISOS ESTUDIANTE
                'index.preguntas',
                'obtenerPreguntas.preguntas',           // Obtener preguntas del quiz

                // ✅ OPCIONES
                'index.opciones',

                // ✅ RESPUESTAS - PERMISOS ESTUDIANTE
                'indexP.respuestas',
                'store.respuestas',
                'guardar.respuestas',                   // Guardar respuesta individual
                'finalizar.respuestas',                 // Finalizar quiz
                'obtenerRespuestas.respuestas',         // Ver sus propias respuestas

                // CARRERAS
                'index.carreras',
                'store.carreraEstudiantes',
                'indexCarreraEstudiante.carreraEstudiantes',

                // MATERIAS
                'indexMateriaCarrera.materias',
                'store.materiaEstudiantes',
                'index.materiaEstudiantes',

            ],

            'Docente' => [
                // CARRERAS
                'index.carreras',

                // TIPO ACTIVIDADES
                'index.tipoActividades',

                // ✅ ACTIVIDADES - PERMISOS DOCENTE
                'index.actividades',
                'all.actividades',
                'store.actividades',
                'copy.actividades',
                'update.actividades',
                'destroy.actividades',
                'show.actividades',
                'indexDocente.actividades',
                'jugadoresConectadosDocente.actividades',  // Ver jugadores en el lobby
                'conectarJugadores.actividades',           // Conectarse al lobby (opcional)
                'desconectarJugadores.actividades',        // Desconectarse del lobby (opcional)
                'iniciar.actividades',                     // Iniciar actividad
                'obtenerProgreso.actividades',             // Ver progreso en tiempo real
                'obtenerResultados.actividades',           // Ver resultados detallados
                'obtenerEstado.actividades',               // Ver estado de la actividad
                'verificarIntentos.actividades',           // ✅ NUEVO: Ver intentos de estudiantes
                'obtenerDetalleIntento.actividades',       // ✅ NUEVO: Ver detalle de intentos
                'actividadesSinMateria.actividades',
                'indexDocente.actividades',
                'iniciar.actividades',

                // ACTIVIDADES BASE
                'index.actividadesBases',

                // ACTIVIDAD ESTUDIANTE
                'index.actividadEstudiantes',
                'store.actividadEstudiantes',
                'update.actividadEstudiantes',

                // ✅ PREGUNTAS - PERMISOS DOCENTE
                'index.preguntas',
                'store.preguntas',
                'storeOpciones.preguntas',
                'update.preguntas',
                'destroy.preguntas',
                'show.preguntas',
                'index.preguntaBases',

                // ✅ OPCIONES - PERMISOS DOCENTE
                'index.opciones',
                'store.opciones',
                'update.opciones',
                'destroy.opciones',
                'show.opciones',
                'index.opcionBases',

                // ✅ RESPUESTAS - PERMISOS DOCENTE
                'index.respuestas',
                'show.respuestas',
                'obtenerRespuestas.respuestas',            // Ver respuestas de estudiantes

                // TURNOS
                'index.turnos',

                // MATERIAS
                'indexMateriaCarrera.materias',
                'indexDocente.materiaHabilitadas',
                'store.materiaHabilitadas',
                'verAlumnosMateria.materiaHabilitadas',
                'indexCodMateria.materiaHabilitadas',

            ],

            'Admin' => [] // Admin obtiene todos los permisos
        ];
        */

        // Permisos por rol
        $permisosPorRol = [
            'Estudiante' => [

                // NOTIFICACIONES
                'index.notificaciones',
                'leer.notificaciones',
                'leerTodas.notificaciones',

                // MATERIA ESTUDIANTE
                'index.materiaEstudiantes',
                'store.materiaEstudiantes',

                // ACTIVIDAD GLOVAL                
                'store.actividades',
                'update.actividades',
                'show.actividades',
                'materia.actividades',
                'personal.actividades',
                'global.actividades',
                'resultado.actividades',
                'realizado.actividades',
                'rankingDetalle.actividades',
                'exportarResultado.actividades',

                // TIPOS DE ACTIVIDADES 
                'index.tiposActividades',

                //MINIJUEGOS
                'info.minijuegos',
                'index.minijuegos',
                // CERTIFICADO USUARIO
                'indexUsuario.certificados',

                //ISLAS
                'index.islas'

            ],

            'Docente' => [
                // NOTIFICACIONES
                'index.notificaciones',
                'leer.notificaciones',
                'leerTodas.notificaciones',

                // MATERIA HABILITADA
                'index.materiaHabilitadas',
                'store.materiaHabilitadas',

                //MATERIA ESTUDIANTE
                'aceptarEstudiante.materiaEstudiantes',

                // TIPOS DE ACTIVIDADES 
                'index.tiposActividades',

                //MATERIAS
                'index.materias',
                // PERIODOS ACADEMICOS 
                'sistemaAcademico.periodos',

                // ACTIVIDAD GLOVAL
                'store.actividades',
                'update.actividades',
                'show.actividades',
                'materia.actividades',
                'personal.actividades',
                'global.actividades',
                'resultado.actividades',
                'realizado.actividades',
                'rankingDetalle.actividades',
                'exportarResultado.actividades',

                //MINIJUEGOS
                'info.minijuegos',
                'index.minijuegos',

                // CERTIFICADO USUARIO
                'indexUsuario.certificados',

                //ISLAS
                'index.islas'
            ],

            'Admin' => [] // Admin obtiene todos los permisos
        ];
        // Asignar permisos a cada rol
        foreach ($permisosPorRol as $rol => $permisos) {
            $roles[$rol]->givePermissionTo($permisos);
        }

        // Admin = todos los permisos
        $roles['Admin']->givePermissionTo(Permission::all());

        // =========================
        // 🔹 Usuarios base
        // =========================
        $admin = User::create([
            'usuario' => 'ZeryiD',
            'password' => Hash::make('Navia1234'),
            'puntajeGlobal' => 999999,
            'estado' => 'activo'
        ]);
        $admin->assignRole('Admin');

        $docente = User::create([
            'usuario' => 'Docente',
            'password' => Hash::make('12345'),
            'puntajeGlobal' => 0,
            'estado' => 'activo'
        ]);
        $docente->assignRole('Docente');

        $docente = User::create([
            'usuario' => 'Docente1',
            'password' => Hash::make('12345'),
            'puntajeGlobal' => 0,
            'estado' => 'activo'
        ]);
        $docente->assignRole('Docente');

        $estudiante = User::create([
            'usuario' => 'Estudiante',
            'password' => Hash::make('12345'),
            'puntajeGlobal' => 0,
            'estado' => 'activo'
        ]);
        $estudiante->assignRole('Estudiante');

        $estudiante = User::create([
            'usuario' => 'Sergio Navia R',
            'password' => Hash::make('12345'),
            'puntajeGlobal' => 99999
        ]);
        $estudiante->assignRole('Estudiante');

        $estudiante = User::create([
            'usuario' => 'SamuelP',
            'password' => Hash::make('12345'),
            'puntajeGlobal' => 0,
            'estado' => 'inactivo'
        ]);
        $estudiante->assignRole('Estudiante');

        $estudiante = User::create([
            'usuario' => 'Brandon',
            'password' => Hash::make('12345'),
            'puntajeGlobal' => 0,
            'estado' => 'activo'
        ]);
        $estudiante->assignRole('Estudiante');

        $estudiante = User::create([
            'usuario' => 'SamuelC',
            'password' => Hash::make('12345'),
            'puntajeGlobal' => 0,
            'estado' => 'inactivo'
        ]);
        $estudiante->assignRole('Estudiante');

        $estudiante = User::create([
            'usuario' => 'Sait',
            'password' => Hash::make('12345'),
            'puntajeGlobal' => 0,
            'estado' => 'activo'
        ]);
        $estudiante->assignRole('Estudiante');

        $estudiante = User::create([
            'usuario' => 'Jonathan',
            'password' => Hash::make('12345'),
            'puntajeGlobal' => 0,
            'estado' => 'activo'
        ]);
        $estudiante->assignRole('Estudiante');

        // USERS 
        $estudiante = User::create([
            'usuario' => 'WilmerCampos',
            'password' => Hash::make('12345'),
            'puntajeGlobal' => 0,
            'estado' => 'activo'
        ]);
        $estudiante->assignRole('Estudiante');

        $estudiante = User::create([
            'usuario' => 'GinethSalo',
            'password' => Hash::make('12345'),
            'puntajeGlobal' => 0,
            'estado' => 'activo'
        ]);
        $estudiante->assignRole('Estudiante');

        $estudiante = User::create([
            'usuario' => 'EstudianteGenerico1',
            'password' => Hash::make('12345'),
            'puntajeGlobal' => 0,
            'estado' => 'activo'
        ]);
        $estudiante->assignRole('Estudiante');

        $estudiante = User::create([
            'usuario' => 'EstudianteGenerico2',
            'password' => Hash::make('12345'),
            'puntajeGlobal' => 0,
            'estado' => 'activo'
        ]);
        $estudiante->assignRole('Estudiante');

        $estudiante = User::create([
            'usuario' => 'EstudianteGenerico3',
            'password' => Hash::make('12345'),
            'puntajeGlobal' => 0,
            'estado' => 'activo'
        ]);
        $estudiante->assignRole('Estudiante');

        $estudiante = User::create([
            'usuario' => 'EstudianteGenerico4',
            'password' => Hash::make('12345'),
            'puntajeGlobal' => 0,
            'estado' => 'activo'
        ]);
        $estudiante->assignRole('Estudiante');

        $estudiante = User::create(attributes: [
            'usuario' => 'Julian',
            'password' => Hash::make('12345'),
            'puntajeGlobal' => 0,
            'estado' => 'activo'
        ]);
        $estudiante->assignRole('Estudiante');

        $estudiante = User::create([
            'usuario' => 'Alex',
            'password' => Hash::make('12345'),
            'puntajeGlobal' => 0,
            'estado' => 'inactivo'
        ]);
        $estudiante->assignRole('Estudiante');

        $estudiante = User::create([
            'usuario' => 'Jesus',
            'password' => Hash::make('12345'),
            'puntajeGlobal' => 0,
            'estado' => 'activo'
        ]);
        $estudiante->assignRole('Estudiante');

        $estudiante = User::create([
            'usuario' => 'Juan',
            'password' => Hash::make('12345'),
            'puntajeGlobal' => 0,
            'estado' => 'activo'
        ]);
        $estudiante->assignRole('Estudiante');

        $estudiante = User::create([
            'usuario' => 'Willy',
            'password' => Hash::make('12345'),
            'puntajeGlobal' => 0,
            'estado' => 'activo'
        ]);
        $estudiante->assignRole('Estudiante');

        $estudiante = User::create([
            'usuario' => 'Karla',
            'password' => Hash::make('12345'),
            'puntajeGlobal' => 0,
            'estado' => 'activo'
        ]);
        $estudiante->assignRole('Estudiante');

        $estudiante = User::create([
            'usuario' => 'JoseL',
            'password' => Hash::make('12345'),
            'puntajeGlobal' => 0,
            'estado' => 'activo'
        ]);
        $estudiante->assignRole('Estudiante');

        $estudiante = User::create([
            'usuario' => 'Keila',
            'password' => Hash::make('SergioTeAmo'),
            'puntajeGlobal' => 0,
            'estado' => 'activo'
        ]);
        $estudiante->assignRole('Estudiante');

        $estudiante = User::create([
            'usuario' => 'Mario',
            'password' => Hash::make('12345'),
            'puntajeGlobal' => 0,
            'estado' => 'activo'
        ]);
        $estudiante->assignRole('Estudiante');

        $estudiante = User::create([
            'usuario' => 'Dixon',
            'password' => Hash::make('12345'),
            'puntajeGlobal' => 0,
            'estado' => 'activo'
        ]);
        $estudiante->assignRole('Estudiante');

        $estudiante = User::create([
            'usuario' => 'Salvatierra',
            'password' => Hash::make('12345'),
            'puntajeGlobal' => 0,
            'estado' => 'suspendido'
        ]);
        $estudiante->assignRole('Estudiante');

        $estudiante = User::create([
            'usuario' => 'Roman',
            'password' => Hash::make('12345'),
            'puntajeGlobal' => 0,
            'estado' => 'suspendido'
        ]);
        $estudiante->assignRole('Estudiante');

        $estudiante = User::create([
            'usuario' => 'Mirian',
            'password' => Hash::make('12345'),
            'puntajeGlobal' => 0,
            'estado' => 'suspendido'
        ]);
        $estudiante->assignRole('Estudiante');

        $estudiante = User::create([
            'usuario' => 'Marcos',
            'password' => Hash::make('12345'),
            'puntajeGlobal' => 0,
            'estado' => 'suspendido'
        ]);
        $estudiante->assignRole('Estudiante');

        $estudiante = User::create([
            'usuario' => 'Lizi',
            'password' => Hash::make('12345'),
            'puntajeGlobal' => 0,
            'estado' => 'suspendido'
        ]);
        $estudiante->assignRole('Estudiante');

        $estudiante = User::create([
            'usuario' => 'Alit',
            'password' => Hash::make('12345'),
            'puntajeGlobal' => 0,
            'estado' => 'suspendido'
        ]);
        $estudiante->assignRole('Estudiante');

        $estudiante = User::create([
            'usuario' => 'Maria',
            'password' => Hash::make('12345'),
            'puntajeGlobal' => 0,
            'estado' => 'suspendido'
        ]);
        $estudiante->assignRole('Estudiante');

        $estudiante = User::create([
            'usuario' => 'Alejandra',
            'password' => Hash::make('12345'),
            'puntajeGlobal' => 0,
            'estado' => 'suspendido'
        ]);
        $estudiante->assignRole('Estudiante');

        $admin = User::create([
            'usuario' => 'SeAdmin',
            'password' => Hash::make('Adm_007'),
            'puntajeGlobal' => 0,
            'estado' => 'activo'
        ]);
        $admin->assignRole('Admin');
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        $tableNames = config('permission.table_names');

        if (empty($tableNames)) {
            throw new \Exception('Error: config/permission.php not found and defaults could not be merged. Please publish the package configuration before proceeding, or drop the tables manually.');
        }

        Schema::drop($tableNames['role_has_permissions']);
        Schema::drop($tableNames['model_has_roles']);
        Schema::drop($tableNames['model_has_permissions']);
        Schema::drop($tableNames['roles']);
        Schema::drop($tableNames['permissions']);
    }
};
