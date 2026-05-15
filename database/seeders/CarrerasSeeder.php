<?php

namespace Database\Seeders;

use Illuminate\Database\Console\Seeds\WithoutModelEvents;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;

use Carbon\Carbon;

class CarrerasSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {

        DB::table('carreras')->insert([

            // Facultad 1: Ingeniería
            ['nombreCarrera' => 'Ingeniería Industrial', 'estado' => true, 'idFacultad' => 1],
            ['nombreCarrera' => 'Ingeniería en Sistemas', 'estado' => true, 'idFacultad' => 1],
            ['nombreCarrera' => 'Psicología', 'estado' => true, 'idFacultad' => 1],

        ]);

        // Relacionar Estudiantes con Carreras
        DB::table('carreras_estudiantes')->insert([
            [
                'idCarrera' => 2,        // Ingeniería en Sistemas
                'idUsuario' => 4,     // Estudiante
                'fechaInscripcion' => Carbon::now()->format('Y-m-d'),
                'estado' => true,
                'created_at' => now(),
                'updated_at' => now(),
            ],
            [
                'idCarrera' => 1,        // Ingeniería Industrial
                'idUsuario' => 4,     // Estudiante
                'fechaInscripcion' => Carbon::now()->format('Y-m-d'),
                'estado' => true,
                'created_at' => now(),
                'updated_at' => now(),
            ],
            [
                'idCarrera' => 2,        // Ingeniería en Sistemas
                'idUsuario' => 5,     // Sergio 
                'fechaInscripcion' => Carbon::now()->format('Y-m-d'),
                'estado' => true,
                'created_at' => now(),
                'updated_at' => now(),
            ],

            [
                'idCarrera' => 2,        // Ingeniería en Sistemas
                'idUsuario' => 6,     // SamuelP 
                'fechaInscripcion' => Carbon::now()->format('Y-m-d'),
                'estado' => true,
                'created_at' => now(),
                'updated_at' => now(),
            ],
            [
                'idCarrera' => 2,        // Ingeniería en Sistemas
                'idUsuario' => 7,     // Brandon 
                'fechaInscripcion' => Carbon::now()->format('Y-m-d'),
                'estado' => true,
                'created_at' => now(),
                'updated_at' => now(),
            ],

            [
                'idCarrera' => 2,        // Ingeniería en Sistemas
                'idUsuario' => 8,     // SamuelC  
                'fechaInscripcion' => Carbon::now()->format('Y-m-d'),
                'estado' => true,
                'created_at' => now(),
                'updated_at' => now(),
            ],

            [
                'idCarrera' => 2,        // Ingeniería en Sistemas
                'idUsuario' => 9,     // Sait
                'fechaInscripcion' => Carbon::now()->format('Y-m-d'),
                'estado' => true,
                'created_at' => now(),
                'updated_at' => now(),
            ],

            [
                'idCarrera' => 2,        // Ingeniería en Sistemas
                'idUsuario' => 10,     // Jhonatan
                'fechaInscripcion' => Carbon::now()->format('Y-m-d'),
                'estado' => true,
                'created_at' => now(),
                'updated_at' => now(),
            ],

            [
                'idCarrera' => 2,        // Ingeniería en Sistemas
                'idUsuario' => 11,     // WilmerCampos
                'fechaInscripcion' => Carbon::now()->format('Y-m-d'),
                'estado' => true,
                'created_at' => now(),
                'updated_at' => now(),
            ],

            [
                'idCarrera' => 2,        // Ingeniería en Sistemas
                'idUsuario' => 12,     // GinethSalo
                'fechaInscripcion' => Carbon::now()->format('Y-m-d'),
                'estado' => true,
                'created_at' => now(),
                'updated_at' => now(),
            ],


            [
                'idCarrera' => 2,        // Ingenieria de sistemas
                'idUsuario' => 17,     // Julian
                'fechaInscripcion' => Carbon::now()->format('Y-m-d'),
                'estado' => true,
                'created_at' => now(),
                'updated_at' => now(),
            ],

            [
                'idCarrera' => 2,        // Ingenieria de sistemas
                'idUsuario' => 18,     // Alex
                'fechaInscripcion' => Carbon::now()->format('Y-m-d'),
                'estado' => true,
                'created_at' => now(),
                'updated_at' => now(),
            ],

            [
                'idCarrera' => 2,         // Ingenieria de sistemas   
                'idUsuario' => 19,     // Jesus
                'fechaInscripcion' => Carbon::now()->format('Y-m-d'),
                'estado' => true,
                'created_at' => now(),
                'updated_at' => now(),
            ],

            [
                'idCarrera' => 2,        //  Ingenieria de sistemas 
                'idUsuario' => 20,     // Juan
                'fechaInscripcion' => Carbon::now()->format('Y-m-d'),
                'estado' => true,
                'created_at' => now(),
                'updated_at' => now(),
            ],

            [
                'idCarrera' => 2,        //  Ingenieria de sistemas 
                'idUsuario' => 21,     // Willy
                'fechaInscripcion' => Carbon::now()->format('Y-m-d'),
                'estado' => true,
                'created_at' => now(),
                'updated_at' => now(),
            ],

            [
                'idCarrera' => 2,        //  Ingenieria de sistemas 
                'idUsuario' => 22,     // Karla
                'fechaInscripcion' => Carbon::now()->format('Y-m-d'),
                'estado' => true,
                'created_at' => now(),
                'updated_at' => now(),
            ],

            [
                'idCarrera' => 2,        //  Ingenieria de sistemas 
                'idUsuario' => 23,     // JoelL
                'fechaInscripcion' => Carbon::now()->format('Y-m-d'),
                'estado' => true,
                'created_at' => now(),
                'updated_at' => now(),
            ],




        ]);
    }
}
