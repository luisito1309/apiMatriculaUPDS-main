<?php

namespace Database\Seeders;

use Illuminate\Database\Console\Seeds\WithoutModelEvents;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;

class OpcionSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
          // INSERTAR OPCIONES PARA LA PREGUNTA 1
        DB::table('opciones')->insert([
            ['textoOpcion' => '3', 'esCorrecta' => false, 'idPregunta' => 1],
            ['textoOpcion' => '4', 'esCorrecta' => true,  'idPregunta' => 1],
            ['textoOpcion' => '5', 'esCorrecta' => false, 'idPregunta' => 1],
        ]);

        // INSERTAR OPCIONES PARA LA PREGUNTA 2
        DB::table('opciones')->insert([
            ['textoOpcion' => '3.12', 'esCorrecta' => false, 'idPregunta' => 2],
            ['textoOpcion' => '3.14', 'esCorrecta' => true,  'idPregunta' => 2],
            ['textoOpcion' => '3.15', 'esCorrecta' => false, 'idPregunta' => 2],
        ]);

        // INSERTAR OPCIONES PARA LA PREGUNTA 3
        DB::table('opciones')->insert([
            ['textoOpcion' => '7', 'esCorrecta' => false, 'idPregunta' => 3],
            ['textoOpcion' => '2', 'esCorrecta' => false,  'idPregunta' => 3],
            ['textoOpcion' => '5', 'esCorrecta' => true, 'idPregunta' => 3],
        ]);

        // INSERTAR OPCIONES PARA LA PREGUNTA 4
        DB::table('opciones')->insert([
            ['textoOpcion' => '2.5', 'esCorrecta' => false, 'idPregunta' => 4],
            ['textoOpcion' => '2', 'esCorrecta' => true,  'idPregunta' => 4],
            ['textoOpcion' => '3.2', 'esCorrecta' => false, 'idPregunta' => 4],
        ]);
        // INSERTAR OPCIONES PARA LA PREGUNTA  5
        DB::table('opciones')->insert([
            ['textoOpcion' => '7', 'esCorrecta' => true, 'idPregunta' => 5],
            ['textoOpcion' => '2', 'esCorrecta' => false,  'idPregunta' => 5],
            ['textoOpcion' => '6.8', 'esCorrecta' => false, 'idPregunta' => 5],
        ]);
        // INSERTAR OPCIONES PARA LA PREGUNTA 6
        DB::table('opciones')->insert([
            ['textoOpcion' => '2.5', 'esCorrecta' => false, 'idPregunta' => 6],
            ['textoOpcion' => '5', 'esCorrecta' => true,  'idPregunta' => 6],
            ['textoOpcion' => '4.5', 'esCorrecta' => false, 'idPregunta' => 6],
        ]);




        DB::table('opciones')->insert([

            // Pregunta 7: Objetivo principal
            ['textoOpcion' => 'Explorar la oferta académica de la universidad', 'esCorrecta' => false, 'idPregunta' => 7],
            ['textoOpcion' => 'Explorar la infraestructura y oferta académica de la universidad de forma dinámica', 'esCorrecta' => true,  'idPregunta' => 7],
            ['textoOpcion' => 'Simular clases virtuales con docentes reales', 'esCorrecta' => false, 'idPregunta' => 7],
            ['textoOpcion' => 'Crear un juego recreativo sin contenido educativo', 'esCorrecta' => false, 'idPregunta' => 7],

            // Pregunta 8: Público dirigido
            ['textoOpcion' => 'Estudiantes actualmente matriculados', 'esCorrecta' => false, 'idPregunta' => 8],
            ['textoOpcion' => 'Futuros estudiantes, aspirantes y público interesado', 'esCorrecta' => true,  'idPregunta' => 8],
            ['textoOpcion' => 'Docentes y personal administrativo únicamente', 'esCorrecta' => false, 'idPregunta' => 8],
            ['textoOpcion' => 'Solo estudiantes de ingeniería', 'esCorrecta' => false, 'idPregunta' => 8],

            // Pregunta 9: Tecnologías utilizadas
            ['textoOpcion' => 'AutoCAD y Unreal Engine', 'esCorrecta' => false, 'idPregunta' => 9],
            ['textoOpcion' => 'Blender y Unity', 'esCorrecta' => true, 'idPregunta' => 9],
            ['textoOpcion' => 'SketchUp y Godot', 'esCorrecta' => false, 'idPregunta' => 9],
            ['textoOpcion' => 'CryEngine y 3ds Max', 'esCorrecta' => false, 'idPregunta' => 9],

            // Pregunta 10: Necesidad del proyecto
            ['textoOpcion' => 'Crear una herramienta para que los profesores dicten clases virtuales', 'esCorrecta' => false, 'idPregunta' => 10],
            ['textoOpcion' => 'Solucionar la falta de conocimiento sobre el campus entre futuros estudiantes', 'esCorrecta' => true,  'idPregunta' => 10],
            ['textoOpcion' => 'Desarrollar un videojuego de entretenimiento', 'esCorrecta' => false, 'idPregunta' => 10],
            ['textoOpcion' => 'Crear un mapa interactivo de Santa Cruz', 'esCorrecta' => false, 'idPregunta' => 10],

            // Pregunta 11: Propósito de los mini-juegos
            ['textoOpcion' => 'Agregar diversión sin contenido educativo', 'esCorrecta' => false, 'idPregunta' => 11],
            ['textoOpcion' => 'Reforzar conocimientos clave de forma divertida', 'esCorrecta' => true,  'idPregunta' => 11],
            ['textoOpcion' => 'Ofrecer minijuegos solamente de entretenimiento', 'esCorrecta' => false, 'idPregunta' => 11],
            ['textoOpcion' => 'Controlar el avance del estudiante', 'esCorrecta' => false, 'idPregunta' => 11],

            // Pregunta 12: Función de la base de datos
            ['textoOpcion' => 'Guardar únicamente información de login', 'esCorrecta' => false, 'idPregunta' => 12],
            ['textoOpcion' => 'Registrar usuarios, personalizar la experiencia y recolectar datos', 'esCorrecta' => true,  'idPregunta' => 12],
            ['textoOpcion' => 'Registrar solamente el puntaje de los minijuegos', 'esCorrecta' => false, 'idPregunta' => 12],
            ['textoOpcion' => 'No cumple ninguna función relevante en el proyecto', 'esCorrecta' => false, 'idPregunta' => 12],

            // Pregunta 13: Beneficio para docentes
            ['textoOpcion' => 'Facilitar la introducción del campus a nuevos estudiantes', 'esCorrecta' => true, 'idPregunta' => 13],
            ['textoOpcion' => 'Permitir que los docentes jueguen entre clase y clase', 'esCorrecta' => false, 'idPregunta' => 13],
            ['textoOpcion' => 'Controlar a los estudiantes en tiempo real', 'EsCorrecta' => false, 'idPregunta' => 13],
            ['textoOpcion' => 'Eliminar las visitas presenciales al campus', 'esCorrecta' => false, 'idPregunta' => 13],

            // Pregunta 14: Lógica implementada
            ['textoOpcion' => 'Mediante scripts escritos en Python', 'esCorrecta' => false, 'idPregunta' => 14],
            ['textoOpcion' => 'Programación en C# dentro de Unity', 'esCorrecta' => true,  'idPregunta' => 14],
            ['textoOpcion' => 'Usando CSS y HTML', 'esCorrecta' => false, 'idPregunta' => 14],
            ['textoOpcion' => 'Con JavaScript puro', 'esCorrecta' => false, 'idPregunta' => 14],

            // Pregunta 15: Impacto esperado
            ['textoOpcion' => 'Convertirse en un juego viral', 'esCorrecta' => false, 'idPregunta' => 15],
            ['textoOpcion' => 'Atraer y guiar al futuro estudiante a través de una herramienta moderna', 'esCorrecta' => true,  'idPregunta' => 15],
            ['textoOpcion' => 'Sustituir completamente los recorridos presenciales', 'esCorrecta' => false, 'idPregunta' => 15],
            ['textoOpcion' => 'Reducir el número de estudiantes en la UPDS', 'esCorrecta' => false, 'idPregunta' => 15],

            // Pregunta 16: Opciones de navegación
            ['textoOpcion' => 'Solo ver videos pregrabados', 'esCorrecta' => false, 'idPregunta' => 16],
            ['textoOpcion' => 'Explorar libremente el campus, conocer carreras y completar retos interactivos', 'esCorrecta' => true, 'idPregunta' => 16],
            ['textoOpcion' => 'Acceder únicamente a los menús de configuración', 'esCorrecta' => false, 'idPregunta' => 16],
            ['textoOpcion' => 'Jugar sin interacción con el entorno', 'esCorrecta' => false, 'idPregunta' => 16],
        ]);
    }
}