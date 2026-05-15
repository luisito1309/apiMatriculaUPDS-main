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
        // RESPUESTAS
        Schema::create('respuesta_usuarios', function (Blueprint $table) {
            $table->id();
            $table->foreignId('idPregunta')->constrained('preguntas');
            $table->foreignId('idParticipacionActividad')->constrained('participacion_actividades');
            $table->text('respuestaTexto')->nullable();
            $table->boolean('esCorrecta')->default(false);
            $table->integer('puntaje')->default(0);
            $table->dateTime('fechaHoraRespuesta');
            $table->timestamps();

            $table->index('idPregunta');
            $table->index('idParticipacionActividad');
            $table->index('esCorrecta');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('respuesta_usuarios');
    }
};
