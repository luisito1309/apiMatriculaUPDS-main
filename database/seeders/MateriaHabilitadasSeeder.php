<?php

namespace Database\Seeders;

use Illuminate\Database\Console\Seeds\WithoutModelEvents;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;

class MateriaHabilitadasSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        DB::table('materia_habilitadas')->insert([
            [
                'idTurno' => 1, // Mañana
                'idMateria' => 1, // Fundamentos de Matemáticas
                'idUsuario' => 2,
                'codigoMateria' => substr(str_shuffle('ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789'), 0, 9),
                'fechaInicio' => DB::raw('CURRENT_DATE'),
                'fechaFin' => DB::raw('LAST_DAY(CURRENT_DATE)'),
                'estado' => true,
                'capacidad' => 30,
                'created_at' => now(),
                'updated_at' => now(),
            ],
            [
                'idTurno' => 2, // Medio Dia
                'idMateria' => 2, // Álgebra Lineal
                'idUsuario' => 3,
                'codigoMateria' => substr(str_shuffle('ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789'), 0, 9),
                'fechaInicio' => DB::raw('DATE_ADD(CURRENT_DATE, INTERVAL 1 MONTH)'),
                'fechaFin' => DB::raw('LAST_DAY(DATE_ADD(CURRENT_DATE, INTERVAL 1 MONTH))'),
                'estado' => true,
                'capacidad' => 30,
                'created_at' => now(),
                'updated_at' => now(),
            ],
            [
                'idTurno' => 3, // Noche
                'idMateria' => 3, // Cálculo I
                'idUsuario' => 3,
                'codigoMateria' => substr(str_shuffle('ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789'), 0, 9),
                'fechaInicio' => DB::raw('DATE_ADD(CURRENT_DATE, INTERVAL 2 MONTH)'),
                'fechaFin' => DB::raw('LAST_DAY(DATE_ADD(CURRENT_DATE, INTERVAL 2 MONTH))'),
                'estado' => true,
                'capacidad' => 30,
                'created_at' => now(),
                'updated_at' => now(),
            ],
            [
                'idTurno' => 1, // Mañana 
                'idMateria' => 4, // Estadística Descriptiva
                'idUsuario' => 2,
                'codigoMateria' => substr(str_shuffle('ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789'), 0, 9),
                'fechaInicio' => DB::raw('DATE_ADD(CURRENT_DATE, INTERVAL 3 MONTH)'),
                'fechaFin' => DB::raw('LAST_DAY(DATE_ADD(CURRENT_DATE, INTERVAL 3 MONTH))'),
                'estado' => true,
                'capacidad' => 30,
                'created_at' => now(),
                'updated_at' => now(),
            ],
            [
                'idTurno' => 2, // Medio Dia 
                'idMateria' => 5, // Estadística Inferencial
                'idUsuario' => 2,
                'codigoMateria' => substr(str_shuffle('ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789'), 0, 9),
                'fechaInicio' => DB::raw('DATE_ADD(CURRENT_DATE, INTERVAL 4 MONTH)'),
                'fechaFin' => DB::raw('LAST_DAY(DATE_ADD(CURRENT_DATE, INTERVAL 4 MONTH))'),
                'estado' => true,
                'capacidad' => 30,
                'created_at' => now(),
                'updated_at' => now(),
            ],
            [
                'idTurno' => 3, // Noche
                'idMateria' => 6, // Investigación Operativa I
                'idUsuario' => 2,
                'codigoMateria' => substr(str_shuffle('ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789'), 0, 9),
                'fechaInicio' => DB::raw('DATE_ADD(CURRENT_DATE, INTERVAL 5 MONTH)'),
                'fechaFin' => DB::raw('LAST_DAY(DATE_ADD(CURRENT_DATE, INTERVAL 5 MONTH))'),
                'estado' => true,
                'capacidad' => 30,
                'created_at' => now(),
                'updated_at' => now(),
            ],
            [
                'idTurno' => 1, // Mañana 
                'idMateria' => 7, // Técnicas de Investigación
                'idUsuario' => 3,
                'codigoMateria' => substr(str_shuffle('ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789'), 0, 9),
                'fechaInicio' => DB::raw('DATE_ADD(CURRENT_DATE, INTERVAL 6 MONTH)'),
                'fechaFin' => DB::raw('LAST_DAY(DATE_ADD(CURRENT_DATE, INTERVAL 6 MONTH))'),
                'estado' => true,
                'capacidad' => 30,
                'created_at' => now(),
                'updated_at' => now(),
            ],
            [
                'idTurno' => 1, // Mañana 
                'idMateria' => 8, // Emprendedurismo
                'idUsuario' => 3,
                'codigoMateria' => substr(str_shuffle('ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789'), 0, 9),
                'fechaInicio' => DB::raw('DATE_ADD(CURRENT_DATE, INTERVAL 7 MONTH)'),
                'fechaFin' => DB::raw('LAST_DAY(DATE_ADD(CURRENT_DATE, INTERVAL 7 MONTH))'),
                'estado' => true,
                'capacidad' => 30,
                'created_at' => now(),
                'updated_at' => now(),
            ],
            [
                'idTurno' => 3, // Noche
                'idMateria' => 9, // Contabilidad Empresarial I
                'idUsuario' => 2,
                'codigoMateria' => substr(str_shuffle('ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789'), 0, 9),
                'fechaInicio' => DB::raw('DATE_ADD(CURRENT_DATE, INTERVAL 8 MONTH)'),
                'fechaFin' => DB::raw('LAST_DAY(DATE_ADD(CURRENT_DATE, INTERVAL 8 MONTH))'),
                'estado' => true,
                'capacidad' => 30,
                'created_at' => now(),
                'updated_at' => now(),
            ],
            [
                'idTurno' => 3, // Noche
                'idMateria' => 10, // Programación Básica
                'idUsuario' => 2,
                'codigoMateria' => substr(str_shuffle('ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789'), 0, 9),
                'fechaInicio' => DB::raw('DATE_ADD(CURRENT_DATE, INTERVAL 9 MONTH)'),
                'fechaFin' => DB::raw('LAST_DAY(DATE_ADD(CURRENT_DATE, INTERVAL 9 MONTH))'),
                'estado' => true,
                'capacidad' => 30,
                'created_at' => now(),
                'updated_at' => now(),
            ],
            [
                'idTurno' => 3, // Noche
                'idMateria' => 3, // Programación I
                'idUsuario' => 2,
                'codigoMateria' => substr(str_shuffle('ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789'), 0, 9),
                'fechaInicio' => DB::raw('DATE_ADD(CURRENT_DATE, INTERVAL 10 MONTH)'),
                'fechaFin' => DB::raw('LAST_DAY(DATE_ADD(CURRENT_DATE, INTERVAL 10 MONTH))'),
                'estado' => true,
                'capacidad' => 30,
                'created_at' => now(),
                'updated_at' => now(),
            ],
            [
                'idTurno' => 3, // Noche
                'idMateria' => 12, // Programación II
                'idUsuario' => 2,
                'codigoMateria' => substr(str_shuffle('ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789'), 0, 9),
                'fechaInicio' => DB::raw('DATE_ADD(CURRENT_DATE, INTERVAL 3 MONTH)'),
                'fechaFin' => DB::raw('LAST_DAY(DATE_ADD(CURRENT_DATE, INTERVAL 3 MONTH))'),
                'estado' => true,
                'capacidad' => 30,
                'created_at' => now(),
                'updated_at' => now(),
            ],
            [
                'idTurno' => 3, // Noche
                'idMateria' => 13, // Estructuras de Datos
                'idUsuario' => 2,
                'codigoMateria' => substr(str_shuffle('ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789'), 0, 9),
                'fechaInicio' => DB::raw('DATE_ADD(CURRENT_DATE, INTERVAL 12 MONTH)'),
                'fechaFin' => DB::raw('LAST_DAY(DATE_ADD(CURRENT_DATE, INTERVAL 12 MONTH))'),
                'estado' => true,
                'capacidad' => 30,
                'created_at' => now(),
                'updated_at' => now(),
            ],
            [
                'idTurno' => 3, // Noche
                'idMateria' => 14, // Inteligencia Artificial I
                'idUsuario' => 2,
                'codigoMateria' => substr(str_shuffle('ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789'), 0, 9),
                'fechaInicio' => DB::raw('DATE_ADD(CURRENT_DATE, INTERVAL 13 MONTH)'),
                'fechaFin' => DB::raw('LAST_DAY(DATE_ADD(CURRENT_DATE, INTERVAL 13 MONTH))'),
                'estado' => true,
                'capacidad' => 30,
                'created_at' => now(),
                'updated_at' => now(),
            ],
            [
                'idTurno' => 1, // Mañana 
                'idMateria' => 15, // Aplicaciones Móviles I
                'idUsuario' => 2,
                'codigoMateria' => substr(str_shuffle('ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789'), 0, 9),
                'fechaInicio' => DB::raw('DATE_ADD(CURRENT_DATE, INTERVAL 14 MONTH)'),
                'fechaFin' => DB::raw('LAST_DAY(DATE_ADD(CURRENT_DATE, INTERVAL 14 MONTH))'),
                'estado' => true,
                'capacidad' => 30,
                'created_at' => now(),
                'updated_at' => now(),
            ],
            [
                'idTurno' => 3, // Noche
                'idMateria' => 16, // Diseño Web I
                'idUsuario' => 2,
                'codigoMateria' => substr(str_shuffle('ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789'), 0, 9),
                'fechaInicio' => DB::raw('DATE_ADD(CURRENT_DATE, INTERVAL 15 MONTH)'),
                'fechaFin' => DB::raw('LAST_DAY(DATE_ADD(CURRENT_DATE, INTERVAL 15 MONTH))'),
                'estado' => true,
                'capacidad' => 30,
                'created_at' => now(),
                'updated_at' => now(),
            ],
            [
                'idTurno' => 2, // Medio Dia 
                'idMateria' => 17, // Dibujo Industrial Computarizado
                'idUsuario' => 2,
                'codigoMateria' => substr(str_shuffle('ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789'), 0, 9),
                'fechaInicio' => DB::raw('DATE_ADD(CURRENT_DATE, INTERVAL 16 MONTH)'),
                'fechaFin' => DB::raw('LAST_DAY(DATE_ADD(CURRENT_DATE, INTERVAL 16 MONTH))'),
                'estado' => true,
                'capacidad' => 30,
                'created_at' => now(),
                'updated_at' => now(),
            ],
            [
                'idTurno' => 1, // Mañana 
                'idMateria' => 18, // Robótica
                'idUsuario' => 2,
                'codigoMateria' => substr(str_shuffle('ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789'), 0, 9),
                'fechaInicio' => DB::raw('DATE_ADD(CURRENT_DATE, INTERVAL 17 MONTH)'),
                'fechaFin' => DB::raw('LAST_DAY(DATE_ADD(CURRENT_DATE, INTERVAL 17 MONTH))'),
                'estado' => true,
                'capacidad' => 30,
                'created_at' => now(),
                'updated_at' => now(),
            ],
            [
                'idTurno' => 3, // Noche
                'idMateria' => 19, // Programación Numérica y Aplicaciones
                'idUsuario' => 2,
                'codigoMateria' => substr(str_shuffle('ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789'), 0, 9),
                'fechaInicio' => DB::raw('DATE_ADD(CURRENT_DATE, INTERVAL 18 MONTH)'),
                'fechaFin' => DB::raw('LAST_DAY(DATE_ADD(CURRENT_DATE, INTERVAL 18 MONTH))'),
                'estado' => true,
                'capacidad' => 30,
                'created_at' => now(),
                'updated_at' => now(),
            ],
        ]);
    }
}