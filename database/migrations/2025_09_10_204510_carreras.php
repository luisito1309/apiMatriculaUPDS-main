<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;
use Illuminate\Support\Facades\DB;

return new class extends Migration {
    public function up(): void
    {
        Schema::create('carreras', function (Blueprint $table) {
            $table->id();
            $table->foreignId('idFacultad')
                ->constrained('facultades');

            $table->string('nombreCarrera');
            $table->text('descripcion')->nullable();
            $table->boolean('estado')->default(true);
            $table->timestamps();
            $table->softDeletes();
            $table->index('idFacultad');
            $table->index('estado');
        });


        DB::table('carreras')->insert([
            [
                'idFacultad' => 1,
                'nombreCarrera' => 'Ingeniería Industrial',
                'descripcion' => 'Carrera de 5 años. Aprenderás gestión de procesos, logística, optimización industrial y mejora continua empresarial.',
                'estado' => true,
                'created_at' => now(),
                'updated_at' => now(),



            ],

            [
                'idFacultad' => 1,
                'nombreCarrera' => 'Ingeniería en Sistemas',
                'descripcion' => 'Carrera de 5 años. Aprenderás programación, desarrollo de software, bases de datos y gestión de sistemas informáticos.',
                'estado' => true,
                'created_at' => now(),
                'updated_at' => now(),



            ],

            [
                'idFacultad' => 2,
                'nombreCarrera' => 'Medicina',
                'descripcion' => 'Carrera de 6 años. Aprenderás diagnóstico clínico, tratamiento médico, anatomía humana y prevención de enfermedades.',
                'estado' => true,
                'created_at' => now(),
                'updated_at' => now(),



            ],

            [
                'idFacultad' => 3,
                'nombreCarrera' => 'Psicología',
                'descripcion' => 'Carrera de 5 años. Aprenderás conducta humana, evaluación psicológica, terapia y desarrollo emocional en diferentes contextos.',
                'estado' => true,
                'created_at' => now(),
                'updated_at' => now(),



            ],

            [
                'idFacultad' => 3,
                'nombreCarrera' => 'Comunicacion Social',
                'descripcion' => 'Carrera de 4 años. Aprenderás comunicación digital, periodismo, producción audiovisual y estrategias de contenido para medios.',
                'estado' => true,
                'created_at' => now(),
                'updated_at' => now(),



            ],

        ]);


    }

    public function down(): void
    {
        Schema::dropIfExists('carreras');
    }
};
