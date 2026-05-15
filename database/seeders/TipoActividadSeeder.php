<?php

namespace Database\Seeders;

use Illuminate\Database\Console\Seeds\WithoutModelEvents;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;

class TipoActividadSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
         DB::table('tipo_actividades')->insert([
            ['nombreTipoActividad' => 'Quiz', 'created_at' => now(), 'updated_at' => now()],
            ['nombreTipoActividad' => 'MiniJuego', 'created_at' => now(), 'updated_at' => now()],
        ]);
    }
}