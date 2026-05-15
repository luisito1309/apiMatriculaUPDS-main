<?php

namespace Database\Seeders;

use Illuminate\Database\Console\Seeds\WithoutModelEvents;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;

class MateriaCarreraSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
          // Inserción de materias por carrera
        DB::table('materia_carreras')->insert([
            // Materias para ambas carreras
            ['idCarrera' => 1, 'idMateria' => 1], // Fundamentos de Matemáticas - Industrial
            ['idCarrera' => 2, 'idMateria' => 1], // Fundamentos de Matemáticas - Sistemas
            ['idCarrera' => 1, 'idMateria' => 2], // Álgebra Lineal - Industrial
            ['idCarrera' => 2, 'idMateria' => 2], // Álgebra Lineal - Sistemas
            ['idCarrera' => 1, 'idMateria' => 3], // Cálculo I - Industrial
            ['idCarrera' => 2, 'idMateria' => 3], // Cálculo I - Sistemas
            ['idCarrera' => 1, 'idMateria' => 4], // Estadística Descriptiva - Industrial
            ['idCarrera' => 2, 'idMateria' => 4], // Estadística Descriptiva - Sistemas
            ['idCarrera' => 1, 'idMateria' => 5], // Estadística Inferencial - Industrial
            ['idCarrera' => 2, 'idMateria' => 5], // Estadística Inferencial - Sistemas
            ['idCarrera' => 1, 'idMateria' => 6], // Investigación Operativa I - Industrial
            ['idCarrera' => 2, 'idMateria' => 6], // Investigación Operativa I - Sistemas
            ['idCarrera' => 1, 'idMateria' => 7], // Técnicas de Investigación - Industrial
            ['idCarrera' => 2, 'idMateria' => 7], // Técnicas de Investigación - Sistemas
            ['idCarrera' => 1, 'idMateria' => 8], // Emprendedurismo - Industrial
            ['idCarrera' => 2, 'idMateria' => 8], // Emprendedurismo - Sistemas
            ['idCarrera' => 1, 'idMateria' => 9], // Contabilidad Empresarial I - Industrial
            ['idCarrera' => 2, 'idMateria' => 9], // Contabilidad Empresarial I - Sistemas

            // Materias solo Ingeniería en Sistemas
            ['idCarrera' => 2, 'idMateria' => 10], // Programación Básica
            ['idCarrera' => 2, 'idMateria' => 11], // Programación I
            ['idCarrera' => 2, 'idMateria' => 12], // Programación II
            ['idCarrera' => 2, 'idMateria' => 13], // Estructuras de Datos
            ['idCarrera' => 2, 'idMateria' => 14], // Inteligencia Artificial I
            ['idCarrera' => 2, 'idMateria' => 15], // Aplicaciones Móviles I
            ['idCarrera' => 2, 'idMateria' => 16], // Diseño Web I

            // Materias solo Ingeniería Industrial
            ['idCarrera' => 1, 'idMateria' => 17], // Dibujo Industrial Computarizado
            ['idCarrera' => 1, 'idMateria' => 18], // Robótica
            ['idCarrera' => 1, 'idMateria' => 19], // Programación Numérica y Aplicaciones



        ]);
    }
}