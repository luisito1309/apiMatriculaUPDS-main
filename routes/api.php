<?php

use App\Http\Controllers\Api\CertificadoUsuarioController;
use App\Http\Controllers\Api\InscripcionMateriaController;
use App\Http\Controllers\Api\MateriaController;
use App\Http\Controllers\Api\MinijuegoUsuarioController;
use App\Http\Controllers\Api\NotificacionController;
use App\Http\Controllers\Api\PeriodoAcademicoController;
use App\Http\Controllers\Api\QuizClasicoController;
use App\Http\Controllers\Api\QuizRankingController;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route;
use App\Http\Controllers\Api\AuthController;
use App\Http\Controllers\Api\MateriaOfertadaController;
use App\Http\Controllers\Api\BackupController;
use App\Http\Controllers\Api\ActividadesController;
use App\Http\Controllers\Api\TipoActividadesController;
use App\Http\Controllers\Api\RespuestasController;
use Illuminate\Support\Facades\Broadcast;
use App\Http\Controllers\Api\CertificadoEstudiantesController;
use App\Http\Controllers\Api\MisionController;
use App\Http\Controllers\Api\MisionUsuarioController;
use App\Http\Controllers\Api\FacultadController;
use App\Http\Controllers\Api\CarreraController;
use App\Http\Controllers\Api\CarreraEstudianteController;
use App\Http\Controllers\Api\CartasController;
use App\Http\Controllers\Api\MinijuegoController;
use App\Http\Controllers\Api\EquipoController;
use App\Http\Controllers\Api\IslaController;
// =========================
// RUTAS PÚBLICAS

// =========================
Route::post('/register', [AuthController::class, 'register']);
Route::post('/login', [AuthController::class, 'login']);
Route::get('certificados/VerQR/{codigoCertificadoEstudiante}', [CertificadoEstudiantesController::class, 'verQREstudiante']);
Route::get('certificados/VerPdf/{codigoCertificadoEstudiante}', [CertificadoEstudiantesController::class, 'verPdfEstudiantes']);
Route::get('islas/imagen/{codigoIsla}', [IslaController::class, 'verImagenIsla']);
Route::get('/check-embed', function (Illuminate\Http\Request $request) {
    $url = $request->query('url');
    if (!$url) {
        return response()->json(['embeddable' => false, 'error' => 'URL missing'], 400);
    }
    try {
        $response = \Illuminate\Support\Facades\Http::withHeaders([
            'User-Agent' => 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/91.0.4472.124 Safari/537.36'
        ])->withOptions([
            'verify' => false
        ])->timeout(6)->get($url);

        $xFrame = $response->header('X-Frame-Options');
        $csp = $response->header('Content-Security-Policy');

        $embeddable = true;

        if (stripos($xFrame, 'deny') !== false || stripos($xFrame, 'sameorigin') !== false) {
            $embeddable = false;
        }

        if (stripos($csp, 'frame-ancestors') !== false && (stripos($csp, "'self'") !== false || stripos($csp, 'none') !== false)) {
            $embeddable = false;
        }

        return response()->json([
            'embeddable' => $embeddable,
            'x_frame_options' => $xFrame,
            'csp' => $csp,
            'status' => $response->status()
        ]);
    } catch (\Exception $e) {
        return response()->json([
            'embeddable' => false,
            'error' => $e->getMessage()
        ]);
    }
});

// =========================
// RUTAS PROTEGIDAS (JWT)
// =========================
Route::middleware(['is.auth'])->group(function () {
    Route::get('/user', [AuthController::class, 'getUser']);
    Route::put('/user/profile', [AuthController::class, 'updateUser']);
    Route::post('/logout', [AuthController::class, 'logout']);
    Route::post('/refresh', [AuthController::class, 'refresh']);
});


Route::get('/materiaEstudiante/inscripcion/{codigoMateria}', [InscripcionMateriaController::class, 'info']);



// ========================================================
// ================ RUTAS DE CADA MÓDULO ===================
// ========================================================

Route::post('/broadcasting/auth', function (Request $request) {
    return Broadcast::auth($request);
})->middleware(['broadcast.jwt']);

// Notificaciones
Route::prefix('notificaciones')->group(function () {
    Route::get('/', [NotificacionController::class, 'indexNotificacion'])
        ->middleware('is.auth:index.notificaciones');
    Route::patch('/{id}/leida', [NotificacionController::class, 'marcarLeida'])
        ->middleware('is.auth:leer.notificaciones');
    Route::patch('/todas-leidas', [NotificacionController::class, 'marcarTodasLeidas'])
        ->middleware('is.auth:leerTodas.notificaciones');
});

/*
// ------------------ MISIONES ------------------
Route::prefix('misiones')->group(function () {
    Route::get('/', [MisionController::class, 'index'])
        ->middleware('is.auth:listar.misiones');
    Route::post('/', [MisionController::class, 'store'])
        ->middleware('is.auth:crear.misiones');
    Route::delete('/{id}', [MisionController::class, 'destroy'])
        ->middleware('is.auth:eliminar.misiones');
});

// ------------------ MISION USUARIOS ------------------
Route::prefix('mision-usuarios')->group(function () {
    Route::get('/', [MisionUsuarioController::class, 'index'])
        ->middleware('is.auth:index.misionUsuarios');
    Route::post('/', [MisionUsuarioController::class, 'store']);
    //->middleware('is.auth:store.misionUsuarios');
    Route::delete('/', [MisionUsuarioController::class, 'destroy'])
        ->middleware('is.auth:destroy.misionUsuarios');
});

Route::prefix('minijuegoUsuarios')->group(function () {

    Route::post('/resultado', [MinijuegoUsuarioController::class, 'store'])
        ->middleware('is.auth');
});

// ------------------ RESPUESTAS ------------------
Route::prefix('respuestas')->group(function () {
    Route::post('/guardar', [RespuestasController::class, 'guardar'])
        ->middleware('is.auth');
    Route::post('/finalizar', [RespuestasController::class, 'finalizar'])
        ->middleware('is.auth');
    Route::get('/estudiante/{ idParticipacionActividad}', [RespuestasController::class, 'obtenerRespuestasEstudiante'])
        ->middleware('is.auth');
});

// ------------------ CARRERAS ESTUDIANTES ------------------
Route::prefix('carreras-estudiantes')->group(function () {
    Route::post('/', [CarreraEstudianteController::class, 'store']);
    //->middleware('is.auth:store.carrerasEstudiantes');
});

*/


// ------------------ Backup ------------------
// Route::prefix('backup')->group(function () {
//     Route::get('/', [BackupController::class, 'indexBackup'])
//         ->middleware('is.auth:listar.backup');
//     Route::get('/tablas', [BackupController::class, 'backupTablas'])
//         ->middleware('is.auth:tablas.backup');
//     Route::get('/datos', [BackupController::class, 'backupDatos'])
//         ->middleware('is.auth:datos.backup');
//     Route::get('/mes/{mes}', [BackupController::class, 'backupMensual'])
//         ->middleware('is.auth:mensual.backup');
//     Route::get('/rango', [BackupController::class, 'backupRango'])
//         ->middleware('is.auth:rango.backup');
//     Route::post('/restaurar', [BackupController::class, 'restaurarBackup'])
//         ->middleware('is.auth:restaurar.backup');
// });

Route::prefix('backup')->group(function () {
    Route::get('/', [BackupController::class, 'indexBackup'])
        ->middleware('is.auth:index.backup');
    Route::get('/tablas', [BackupController::class, 'backupTablas'])
        ->middleware('is.auth:tablas.backup');
    Route::get('/datos', [BackupController::class, 'backupDatos'])
        ->middleware('is.auth:datos.backup');
    Route::get('/mes/{mes}', [BackupController::class, 'backupMensual'])
        ->middleware('is.auth:mensual.backup');
    Route::get('/rango', [BackupController::class, 'backupRango'])
        ->middleware('is.auth:rango.backup');
    Route::post('/restaurar', [BackupController::class, 'restaurarBackup'])
        ->middleware('is.auth:restaurar.backup');
    Route::post('/descargar', [BackupController::class, 'descargarBackup'])
        ->middleware(['is.auth:descargar.backup', 'throttle:10,1']);
});



// ------------------ TIPO DE ACTIVIDADES------------------
Route::prefix('tiposActividades')->group(function () {
    Route::get('/', [TipoActividadesController::class, 'indexTipoActividad'])
        ->middleware('is.auth:index.tiposActividades');
});
Route::prefix('cartas')->group(
    function () {
        Route::get('/', [CartasController::class, 'indexCarta'])
            ->middleware('is.auth:index.cartas');
    }
);
Route::prefix('islas')->group(
    function () {
        Route::get('/', [IslaController::class, 'indexIsla'])
            ->middleware('is.auth:index.cartas');
    }
);
Route::prefix('minijuegos')->group(function () {
    Route::get('/', [MinijuegoController::class, 'indexMinijuego'])
        ->middleware('is.auth:index.minijuegos');
    Route::get('/info/{codigoActividad}', [MinijuegoController::class, 'minijuegoInfo'])
        ->middleware('is.auth:info.minijuegos');
});


Route::prefix('periodos')->group(function () {
    Route::get('/sistema', [PeriodoAcademicoController::class, 'indexPorSistema'])
        ->middleware('is.auth:sistemaAcademico.periodos');

});

Route::prefix('materias')->group(function () {
    Route::get('/', [MateriaController::class, 'indexMateria'])
        ->middleware('is.auth:index.materias');
});

// ------------------ FACULTADES ------------------
Route::prefix('facultades')->group(function () {
    Route::get('/', [FacultadController::class, 'indexFacultades']);

    Route::get('/{id}', [FacultadController::class, 'show']);

    Route::post('/', [FacultadController::class, 'store'])
        ->middleware('is.auth:store.facultades');
    Route::put('/{id}', [FacultadController::class, 'update'])
        ->middleware('is.auth:update.facultades');
    Route::delete('/{id}', [FacultadController::class, 'destroy'])
        ->middleware('is.auth:destroy.facultades');
});

// ------------------ CARRERAS ------------------
Route::prefix('carreras')->group(function () {
    Route::get('/', [CarreraController::class, 'indexCarrera']);
    Route::get('/{id}', [CarreraController::class, 'showCarrera']);

    Route::post('/', [CarreraController::class, 'storeCarrera'])
        ->middleware('is.auth:store.carreras');
    Route::put('/{id}', [CarreraController::class, 'updateCarrera'])
        ->middleware('is.auth:update.carreras');
    Route::delete('/{id}', [CarreraController::class, 'destroy'])
        ->middleware('is.auth:destroy.carreras');
});

// ------------------ MATERIA ESTUDIANTES ------------------
Route::prefix('materiaEstudiantes')->group(function () {
    Route::get('/', [InscripcionMateriaController::class, 'indexInscripcionMateria'])
        ->middleware('is.auth:index.materiaEstudiantes');

    Route::post('/inscripcion/{codigoMateria}', [InscripcionMateriaController::class, 'inscribir'])
        ->middleware('is.auth:store.materiaEstudiantes'); // inscribirse
    Route::patch('/inscripcion/{idInscripcion}/aceptar', [InscripcionMateriaController::class, 'aceptar'])
        ->middleware('is.auth:aceptarEstudiante.materiaEstudiantes');// docente acepta
});



// ------------------ MATERIA HABILITADAS ------------------
Route::prefix('materiaHabilitadas')->group(function () {
    Route::get('/', [MateriaOfertadaController::class, 'indexMateriaOfertada'])
        ->middleware('is.auth:index.materiaHabilitadas');
    Route::post('/crear', [MateriaOfertadaController::class, 'storeMateriaOfertada'])
        ->middleware('is.auth:store.materiaHabilitadas');

    //Route::patch('/inscripcion/{idInscripcion}/estado', [InscripcionMateriaController::class, 'cambiarEstado']);

});


Route::prefix('actividades')->group(function () {


    Route::get('/materia/{codigoMateria}', [ActividadesController::class, 'indexActividadCodigoMateria'])
        ->middleware('is.auth:materia.actividades');

    Route::get('/personal', [ActividadesController::class, 'indexUsuarioActividad'])
        ->middleware('is.auth:personal.actividades');

    Route::get('/global', [ActividadesController::class, 'indexActividadGlobal'])
        ->middleware('is.auth:global.actividades');

    // actividades global realizados
    Route::get('/resultado', [ActividadesController::class, 'indexActividadRealizada'])
        ->middleware('is.auth:resultado.actividades');

    // actividades con sus respuestas 
    Route::get('/realizado/{codigoActividad}', [ActividadesController::class, 'resultadoActividadPersonal'])
        ->middleware('is.auth:realizado.actividades');

    Route::post('/', [ActividadesController::class, 'store'])
        ->middleware('is.auth:store.actividades');


    Route::get('/listaRanking/{codigoActividad}', [ActividadesController::class, 'listaRankingActividad'])
        ->middleware('is.auth:rankingDetalle.actividades');
    Route::get('/exportarResultados/{codigoActividad}', [ActividadesController::class, 'exportarResultados'])
        ->middleware('is.auth:exportarResultado.actividades');


    Route::post('/entrar/{codigoActividad}', [ActividadesController::class, 'entrarSalaActividad'])
        ->middleware('is.auth');
    Route::post('/salir/{codigoActividad}', [ActividadesController::class, 'salirSalaActividad'])
        ->middleware('is.auth');

    Route::post('/iniciar/{codigoActividad}', [ActividadesController::class, 'iniciarActividadDocente'])
        ->middleware('is.auth');

    Route::post('/finalizar/{codigoActividad}', [ActividadesController::class, 'finalizarActividadDocente'])->middleware('is.auth')
        ->middleware('is.auth');


    // // estudiante
    // Route::get('/porCodigo/{codigoActividad}', [ActividadesController::class, 'actividadesPorCodigoActividad'])
    //     ->middleware('is.auth:show.actividades');

});



// ------------------ CERTIFICADOS ------------------
Route::prefix('certificados')->group(function () {
    Route::get('/usuarios', [CertificadoUsuarioController::class, 'misCertificados'])
        ->middleware('is.auth:indexUsuario.certificados');
    /*
        Route::get('/', [CertificadoEstudiantesController::class, 'index'])
        ->middleware('is.auth:index.certificados');

        Route::get('/estudiantes', [CertificadoEstudiantesController::class, 'CertificadoEstudiantes'])
        ->middleware('is.auth:estudiantes.certificados');

        // lista de estudiantes con certificado
        Route::get('/ListaEstudiantes', [CertificadoEstudiantesController::class, 'listarCertificadosEstudiantes']);

        // lsita de estudiantes por tipo de certificado
        Route::get('/a/{codigoCertificado}', [CertificadoEstudiantesController::class, 'indexCertificadoEstudiantes']);

        // lista detalle del certificado
        Route::get('/estudiantes/{codigoCertificadoEstudiante}', [CertificadoEstudiantesController::class, 'showCertificadoEstudiantes']);

        Route::post('/{idCertificado}', [CertificadoEstudiantesController::class, 'store']);
      */
});



Route::prefix('quiz-clasico')->group(function () {
    Route::get('/{codigoActividad}', [QuizClasicoController::class, 'showQuizClasico']);
    Route::post('/{codigoActividad}/iniciar', [QuizClasicoController::class, 'iniciarQuiz']);
    Route::post('/{idParticipacion}/entregar', [QuizClasicoController::class, 'entregarQuiz']);
});
Route::prefix('quiz-ranking')->group(function () {
    Route::post('/{codigoActividad}/iniciar-sala', [QuizRankingController::class, 'iniciarSala']);
    Route::get('/{codigoActividad}', [QuizRankingController::class, 'showQuizRanking']);
    Route::post('/{codigoActividad}/iniciar', [QuizRankingController::class, 'iniciarQuiz']);
    Route::post('/{idParticipacion}/responder', [QuizRankingController::class, 'responderPregunta']);
});

Route::prefix('equipos')->group(function () {
    Route::get('/actividades/{codigoActividad}', [EquipoController::class, 'indexEquipo'])
        ->middleware('is.auth');
    Route::get('/isla/{codigoActividad}', [EquipoController::class, 'islasEquipo'])
        ->middleware('is.auth');
    Route::post('/actividades/{codigoActividad}', [EquipoController::class, 'storeEquipo'])
        ->middleware('is.auth');
    Route::patch('/configurar/{codigoEquipo}', [EquipoController::class, 'configurarEquipo']);
});



Route::get('/PruebaAE/{id}', [ActividadesController::class, 'PruebaAE']);
