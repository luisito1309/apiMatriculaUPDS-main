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
        // PREGUNTA
        Schema::create('preguntas', function (Blueprint $table) {
            $table->id();
            $table->foreignId('idActividad')->constrained('actividades');
            $table->enum('tipoPregunta', ['opcion_multiple', 'verdadero_falso', 'abierta', 'emparejar', 'emparejar3D']);
            $table->text('enunciado');
            $table->json('medioPregunta')->nullable();
            $table->integer('puntaje');
            $table->integer('orden')->default(0);
            $table->text('respuestaCorrectaTexto')->nullable();
           
            $table->timestamps();
            $table->softDeletes();

            $table->index('idActividad');
            $table->index('tipoPregunta');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('preguntas');
    }
};
