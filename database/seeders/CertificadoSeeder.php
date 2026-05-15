<?php

namespace Database\Seeders;

use Illuminate\Database\Console\Seeds\WithoutModelEvents;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;

class CertificadoSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
         DB::table('certificados')->insert([
            [
                'tituloCertificado' => 'Reconocimiento',
                'nombreCertificado' => 'PROLOGO DE INCRIPCION Y EXPLORACION',
                'codigoCertificado' => substr(str_shuffle('ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789'), 0, 9),
                'descripcion' => 'Certificado otorgado por completar el prologo de inscripcion y exploracion de la universidad.',
                'estado' => true,
                'created_at' => now(),
                'updated_at' => now(),
            ],
            [
                'tituloCertificado' => 'Participación',
                'nombreCertificado' => 'Simulacion virtual 3D: Explorando la UPDS',
                'codigoCertificado' => substr(str_shuffle('ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789'), 0, 9),
                'descripcion' => 'Por haber completado el recorrido de la UPDS.',
                'estado' => true,
                'created_at' => now(),
                'updated_at' => now(),
            ],

        ]);
    }
}