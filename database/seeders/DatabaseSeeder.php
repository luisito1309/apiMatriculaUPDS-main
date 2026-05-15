<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;

class DatabaseSeeder extends Seeder
{
    /**
     * Seed the application's database.
     */
    public function run(): void
    {
        // Most seeders are redundant or refer to missing tables.
        // We only call the ones that are necessary and safe.
        $this->call([
            // UsuarioSeeder::class,
            RolPermisosSeeder::class,
            // FacultadesSeeder::class,
            // MisionTareaMSeeder::class,
            // CarrerasSeeder::class,
            // MateriaSeeder::class,
            // TurnosSeeder::class,
            // MateriaCarreraSeeder::class,
            MateriaHabilitadasSeeder::class,
            // MateriaEstudianteSeeder::class,
            TipoActividadSeeder::class,
            ActividadesSeeder::class,
            PreguntaSeeder::class,
            OpcionSeeder::class,
            CertificadoSeeder::class,
            ActividadUsuarioOnlineSeeder::class,
        ]);
    }
}
