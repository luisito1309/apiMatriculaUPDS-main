<?php

namespace Database\Seeders;

use Illuminate\Database\Console\Seeds\WithoutModelEvents;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;

class ActividadesSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
       DB::table('actividades')->insert([
            [
                'nombreActividad' => 'Quiz Fundamentos de Matemáticas 1',
                'descripcion' => 'Actividad tipo Quiz sobre conceptos básicos de Fundamentos de Matemáticas.',
                'tiempoMinutos' => 10,
                'intentoMaximo' => 1,
                ' puntajeActividad' => 20,
                'estado' => true,
                'codigoActividad' => substr(str_shuffle('ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789'), 0, 9),
                'idTipoActividad' => 1,     // Quiz
                'idMateriaOfertada' => 1, // Fundamentos de Matemáticas
                'idActividadBase' => null,  // sin actividad base
                'created_at' => now(),
                'updated_at' => now(),
            ],
            [
                'nombreActividad' => 'Quiz Fundamentos de Matemáticas 2',
                'descripcion' => 'Actividad tipo Quiz sobre conceptos Intermedios de Fundamentos de Matemáticas.',
                'tiempoMinutos' => 10,
                'intentoMaximo' => 1,
                ' puntajeActividad' => 30,
                'estado' => true,
                'codigoActividad' => substr(str_shuffle('ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789'), 0, 9),
                'idTipoActividad' => 1,     // Quiz
                'idMateriaOfertada' => 1, // Fundamentos de Matemáticas
                'idActividadBase' => null,  // sin actividad base
                'created_at' => now(),
                'updated_at' => now(),
            ],
            [
                'nombreActividad' => '¡A Jugar! La Prueba de Fuego sobre Nuestro Avance en "UPDS THE GAME"',
                'descripcion' => '¡Bienvenidos a "La Prueba de Fuego" de UPDS THE GAME! ¿Listos para sumergirse en el fascinante universo de nuestro proyecto de investigación?',
                'tiempoMinutos' => 15,
                'intentoMaximo' => 1,
                ' puntajeActividad' => null,
                'estado' => true,
                'codigoActividad' => substr(str_shuffle('ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789'), 0, 9),
                'idTipoActividad' => 1,     // Quiz
                'idMateriaOfertada' => null,
                'idActividadBase' => null,  // sin actividad base
                'created_at' => now(),
                'updated_at' => now(),
            ],
        ]);
    }
}