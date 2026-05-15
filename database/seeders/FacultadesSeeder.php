<?php

namespace Database\Seeders;

 use Illuminate\Database\Console\Seeds\WithoutModelEvents;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;

class FacultadesSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
         DB::table('facultades')->insert([
            ['nombreFacultad' => 'Facultad de Ingeniería', 'estado' => true],
            ['nombreFacultad' => 'Facultad de Ciencias Jurídicas', 'estado' => true],
            ['nombreFacultad' => 'Facultad de Ciencias Sociales', 'estado' => true],
            ['nombreFacultad' => 'Facultad de Ciencias de la Salud', 'estado' => true],
            ['nombreFacultad' => 'Facultad de Ciencias Empresariales', 'estado' => true], 

        ]);
    }
}