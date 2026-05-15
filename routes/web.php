<?php

use Illuminate\Support\Facades\Route;

// Ruta para cualquier path web, React maneja las rutas
Route::view('/{any}', 'app')->where('any', '.*');



/*
Route::get('/', function () {
    return view('welcome');
});
 */

