<?php

namespace Database\Seeders;

use Illuminate\Database\Console\Seeds\WithoutModelEvents;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;

class MateriaEstudianteSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        // LISTA DE MATERIAS HABILITADAS
        // 1  → Fundamentos de Matemáticas
        // 2  → Álgebra Lineal
        // 3  → Cálculo I
        // 4  → Estadística Descriptiva
        // 5  → Estadística Inferencial
        // 6  → Investigación Operativa I
        // 7  → Técnicas de Investigación
        // 8  → Emprendedurismo
        // 9  → Contabilidad Empresarial I
        // 10 → Programación Básica
        // 11 → Programación I
        // 12 → Programación II
        // 13 → Estructuras de Datos
        // 14 → Inteligencia Artificial I
        // 15 → Aplicaciones Móviles I
        // 16 → Diseño Web I
        // 17 → Dibujo Industrial Computarizado
        // 18 → Robótica
        // 19 → Programación Numérica y Aplicaciones

        DB::table('materia_estudiantes')->insert([
            // Estudiante - Industrial (10 materias)

            ['idUsuario' => 4, 'idMateriaOfertada' => 1, 'puntajeObtenido' => 78, 'estado' => true, 'created_at' => now(), 'updated_at' => now()],
            ['idUsuario' => 4, 'idMateriaOfertada' => 2, 'puntajeObtenido' => 62, 'estado' => true, 'created_at' => now(), 'updated_at' => now()],
            ['idUsuario' => 4, 'idMateriaOfertada' => 3, 'puntajeObtenido' => 45, 'estado' => false, 'created_at' => now(), 'updated_at' => now()],
            ['idUsuario' => 4, 'idMateriaOfertada' => 4, 'puntajeObtenido' => 91, 'estado' => true, 'created_at' => now(), 'updated_at' => now()],
            ['idUsuario' => 4, 'idMateriaOfertada' => 9, 'puntajeObtenido' => 96, 'estado' => true, 'created_at' => now(), 'updated_at' => now()],
            ['idUsuario' => 4, 'idMateriaOfertada' => 10, 'puntajeObtenido' => 100, 'estado' => true, 'created_at' => now(), 'updated_at' => now()],

            // Estudiante Sergio - Sistemas (10 materias)

            ['idUsuario' => 5, 'idMateriaOfertada' => 1, 'puntajeObtenido' => 88, 'estado' => true, 'created_at' => now(), 'updated_at' => now()],
            ['idUsuario' => 5, 'idMateriaOfertada' => 10, 'puntajeObtenido' => 67, 'estado' => true, 'created_at' => now(), 'updated_at' => now()],
            ['idUsuario' => 5, 'idMateriaOfertada' => 11, 'puntajeObtenido' => 53, 'estado' => true, 'created_at' => now(), 'updated_at' => now()],

            // Estudiante SamuelP - Sistemas 

            ['idUsuario' => 6, 'idMateriaOfertada' => 1, 'puntajeObtenido' => 66, 'estado' => true, 'created_at' => now(), 'updated_at' => now()],
            ['idUsuario' => 6, 'idMateriaOfertada' => 10, 'puntajeObtenido' => 44, 'estado' => false, 'created_at' => now(), 'updated_at' => now()],
            ['idUsuario' => 6, 'idMateriaOfertada' => 11, 'puntajeObtenido' => 79, 'estado' => true, 'created_at' => now(), 'updated_at' => now()],

            // Estudiante Brandon - Sistemas 

            ['idUsuario' => 7, 'idMateriaOfertada' => 1, 'puntajeObtenido' => 52, 'estado' => true, 'created_at' => now(), 'updated_at' => now()],
            ['idUsuario' => 7, 'idMateriaOfertada' => 10, 'puntajeObtenido' => 35, 'estado' => false, 'created_at' => now(), 'updated_at' => now()],
            ['idUsuario' => 7, 'idMateriaOfertada' => 11, 'puntajeObtenido' => 91, 'estado' => true, 'created_at' => now(), 'updated_at' => now()],

            // Estudiante SamuelC - Sistemas 
            ['idUsuario' => 8, 'idMateriaOfertada' => 10, 'puntajeObtenido' => 49, 'estado' => false, 'created_at' => now(), 'updated_at' => now()],
            ['idUsuario' => 8, 'idMateriaOfertada' => 11, 'puntajeObtenido' => 82, 'estado' => true, 'created_at' => now(), 'updated_at' => now()],

            // Estudiante Sait - Sistemas 

            ['idUsuario' => 9, 'idMateriaOfertada' => 1, 'puntajeObtenido' => 55, 'estado' => true, 'created_at' => now(), 'updated_at' => now()],
            ['idUsuario' => 9, 'idMateriaOfertada' => 10, 'puntajeObtenido' => 47, 'estado' => false, 'created_at' => now(), 'updated_at' => now()],
            ['idUsuario' => 9, 'idMateriaOfertada' => 11, 'puntajeObtenido' => 70, 'estado' => true, 'created_at' => now(), 'updated_at' => now()],

            // Jonatha             
            ['idUsuario' => 10, 'idMateriaOfertada' => 1, 'puntajeObtenido' => 55, 'estado' => true, 'created_at' => now(), 'updated_at' => now()],

            // Ing WilmerCampos
            ['idUsuario' => 11, 'idMateriaOfertada' => 1, 'puntajeObtenido' => 55, 'estado' => true, 'created_at' => now(), 'updated_at' => now()],

            // Lic GinethSalo 
            ['idUsuario' => 12, 'idMateriaOfertada' => 1, 'puntajeObtenido' => 55, 'estado' => true, 'created_at' => now(), 'updated_at' => now()],


            // Julian
            ['idUsuario' => 17, 'idMateriaOfertada' => 1, 'puntajeObtenido' => 55, 'estado' => true, 'created_at' => now(), 'updated_at' => now()],

            // Alex
            ['idUsuario' => 18, 'idMateriaOfertada' => 1, 'puntajeObtenido' => 55, 'estado' => true, 'created_at' => now(), 'updated_at' => now()],

            // Jesus
            ['idUsuario' => 19, 'idMateriaOfertada' => 1, 'puntajeObtenido' => 55, 'estado' => true, 'created_at' => now(), 'updated_at' => now()],

            // Juan
            ['idUsuario' => 20, 'idMateriaOfertada' => 1, 'puntajeObtenido' => 55, 'estado' => true, 'created_at' => now(), 'updated_at' => now()],

            // Willy 
            ['idUsuario' => 20, 'idMateriaOfertada' => 1, 'puntajeObtenido' => 55, 'estado' => true, 'created_at' => now(), 'updated_at' => now()],

            // Karla
            ['idUsuario' => 22, 'idMateriaOfertada' => 1, 'puntajeObtenido' => 55, 'estado' => true, 'created_at' => now(), 'updated_at' => now()],

            // JoelL
            ['idUsuario' => 23, 'idMateriaOfertada' => 1, 'puntajeObtenido' => 55, 'estado' => true, 'created_at' => now(), 'updated_at' => now()],

        ]);
    }
}