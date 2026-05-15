<?php

namespace Database\Seeders;

use Illuminate\Database\Console\Seeds\WithoutModelEvents;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;

class TurnosSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
         DB::table('turnos')->insert([
            [
                'nombreTurno' => 'Mañana',
                'created_at' => now(),
                'updated_at' => now(),
            ],
            [
                'nombreTurno' => 'Medio Dia',
                'created_at' => now(),
                'updated_at' => now(),
            ],
            [
                'nombreTurno' => 'Tarde',
                'created_at' => now(),
                'updated_at' => now(),
            ],
            [
                'nombreTurno' => 'Noche',
                'created_at' => now(),
                'updated_at' => now(),
            ],
         
        ]);
    }
}