<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;
use Illuminate\Support\Facades\DB;

return new class extends Migration {
    public function up(): void
    {
        Schema::create('facultades', function (Blueprint $table) {
            $table->id();
            $table->string('nombreFacultad');
            $table->boolean('estado')->default(true);
            $table->softDeletes();
            $table->timestamps();

            $table->index('estado');
        });


        DB::table('facultades')->insert
        (
            [
                [
                    'nombreFacultad' => 'Facultad de Ingeniería',
                    'estado' => true,
                    'created_at' => now(),
                    'updated_at' => now(),


                ],
                [
                    'nombreFacultad' => 'Facultad de Ciencias de la Salud',
                    'estado' => true,
                    'created_at' => now(),
                    'updated_at' => now(),


                ],
                [
                    'nombreFacultad' => 'Facultad de Ciencias Sociales',
                    'estado' => true,
                    'created_at' => now(),
                    'updated_at' => now(),


                ],
                [
                    'nombreFacultad' => 'Facultad de Humanidades',
                    'estado' => true,
                    'created_at' => now(),
                    'updated_at' => now(),


                ],
                [
                    'nombreFacultad' => 'Facultad de Ciencias Jurídicas',
                    'estado' => true,
                    'created_at' => now(),
                    'updated_at' => now(),


                ],
                [
                    'nombreFacultad' => 'Facultad de Ciencias Empresariales',
                    'estado' => true,
                    'created_at' => now(),
                    'updated_at' => now(),


                ],


            ]
        );



    }

    public function down(): void
    {
        Schema::dropIfExists('facultades');
    }
};
