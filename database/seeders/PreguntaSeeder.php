<?php

namespace Database\Seeders;

use Illuminate\Database\Console\Seeds\WithoutModelEvents;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;

class PreguntaSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
       
        // INSERTAR PREGUNTAS
        DB::table('preguntas')->insert([
            [
                'tipoPregunta' => 'opcion_multiple',
                'enunciado' => '¿Cuál es el resultado de 2 + 2?',
                'puntaje' => 5.0,
                'idActividad' => 1,
                'respuestaEsperadaTexto' => null,
            ],
            [
                'tipoPregunta' => 'opcion_multiple',
                'enunciado' => '¿Cuál es el valor de π aproximado a dos decimales?',
                'puntaje' => 5.0,
                'idActividad' => 1,
                'respuestaEsperadaTexto' => null,
            ],
            [
                'tipoPregunta' => 'opcion_multiple',
                'enunciado' => '¿Cuál es el resultado de 2 + 3?',
                'puntaje' => 5.0,
                'idActividad' => 1,
                'respuestaEsperadaTexto' => null,
            ],
            [
                'tipoPregunta' => 'opcion_multiple',
                'enunciado' => '¿Cuál es el resultado de 10- 8?',
                'puntaje' => 5.0,
                'idActividad' => 1,
                'respuestaEsperadaTexto' => null,
            ],
            [
                'tipoPregunta' => 'opcion_multiple',
                'enunciado' => '¿Cuál es el resultado de 5+2?',
                'puntaje' => 5.0,
                'idActividad' => 1,
                'respuestaEsperadaTexto' => null,
            ],
            [
                'tipoPregunta' => 'opcion_multiple',
                'enunciado' => '¿Cuál es el resultado de 100 / 20?',
                'puntaje' => 5.0,
                'idActividad' => 1,
                'respuestaEsperadaTexto' => null,
            ],
        ]);



        
        DB::table('preguntas')->insert([
            [
                'tipoPregunta' => 'opcion_multiple',
                'enunciado' => '¿Cuál es el objetivo principal del proyecto interactivo "UPDS THE GAME"?',
                'puntaje' => 10.0,
                'idActividad' => 3,
                'respuestaEsperadaTexto' => null,
            ],
            [
                'tipoPregunta' => 'opcion_multiple',
                'enunciado' => '¿A qué público está dirigido principalmente este proyecto?',
                'puntaje' => 10.0,
                'idActividad' => 3,
                'respuestaEsperadaTexto' => null,
            ],
            [
                'tipoPregunta' => 'opcion_multiple',
                'enunciado' => '¿Qué herramientas se usaron para el desarrollo del entorno virtual?',
                'puntaje' => 10.0,
                'idActividad' => 3,
                'respuestaEsperadaTexto' => null,
            ],
            [
                'tipoPregunta' => 'opcion_multiple',
                'enunciado' => '¿Qué necesidad motivó la creación del juego educativo?',
                'puntaje' => 10.0,
                'idActividad' => 3,
                'respuestaEsperadaTexto' => null,
            ],
            [
                'tipoPregunta' => 'opcion_multiple',
                'enunciado' => '¿Cuál es el propósito de los mini-juegos integrados en la experiencia?',
                'puntaje' => 10.0,
                'idActividad' => 3,
                'respuestaEsperadaTexto' => null,
            ],
            [
                'tipoPregunta' => 'opcion_multiple',
                'enunciado' => '¿Qué función cumple la base de datos dentro del juego?',
                'puntaje' => 10.0,
                'idActividad' => 3,
                'respuestaEsperadaTexto' => null,
            ],
            [
                'tipoPregunta' => 'opcion_multiple',
                'enunciado' => '¿Qué beneficio ofrece el juego a los docentes de la universidad?',
                'puntaje' => 10.0,
                'idActividad' => 3,
                'respuestaEsperadaTexto' => null,
            ],
            [
                'tipoPregunta' => 'opcion_multiple',
                'enunciado' => '¿Cómo se implementa la lógica del juego en el entorno virtual?',
                'puntaje' => 10.0,
                'idActividad' => 3,
                'respuestaEsperadaTexto' => null,
            ],
            [
                'tipoPregunta' => 'opcion_multiple',
                'enunciado' => '¿Qué impacto se espera que tenga el proyecto en la universidad?',
                'puntaje' => 10.0,
                'idActividad' => 3,
                'respuestaEsperadaTexto' => null,
            ],
            [
                'tipoPregunta' => 'opcion_multiple',
                'enunciado' => '¿Qué opciones ofrece el juego a los usuarios para explorar el campus?',
                'puntaje' => 10.0,
                'idActividad' => 3,
                'respuestaEsperadaTexto' => null,
            ],
        ]);

    }
}