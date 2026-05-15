<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;
use Illuminate\Support\Facades\DB;

return new class extends Migration {
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        // Tipos de actividades
        Schema::create('tipo_actividades', function (Blueprint $table) {
            $table->id();
            $table->string('nombreTipoActividad')->unique();
            $table->string('descripcion')->nullable();
            $table->boolean('estado')->default(true)->index();
            $table->softDeletes();
            $table->timestamps();
        });
       
        DB::table('tipo_actividades')->insert([
            [
                'nombreTipoActividad' => 'Quiz Ranking',
                'descripcion' => 'Evaluación en tiempo real donde los estudiantes compiten y visualizan su posición en el ranking en vivo conforme van respondiendo.',
                'created_at' => now(),
                'updated_at' => now(),
                
            ],
            [
                'nombreTipoActividad' => 'Quiz Clasico',
                'descripcion' => 'Evaluación individual disponible dentro de un rango de fechas definido por el docente, el estudiante la realiza a su propio ritmo.',
                'created_at' => now(),
                'updated_at' => now(),
                
            ],
            [
                'nombreTipoActividad' => 'Quiz Grupal',
                'descripcion' => 'Dinámica competitiva por equipos donde los participantes responden preguntas para generar elixir y su líder usa cartas para atacar a los equipos rivales.',
                'created_at' => now(),
                'updated_at' => now(),
                
            ],
            [
                'nombreTipoActividad' => 'MiniJuego',
                'descripcion' => 'Actividad interactiva desarrollada en Unity que el docente puede asignar como tarea académica, orientada al aprendizaje mediante simulación y entretenimiento.',
                'created_at' => now(),
                'updated_at' => now(),
                
            ],
        ]);
       

    }

    public function down(): void
    {
        Schema::dropIfExists('tipo_actividades');
    }
};
