<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration {
    public function up(): void
    {
        // Tabla carreras_estudiante (pivot) 
        Schema::create('inscripcion_carreras', function (Blueprint $table) {
            $table->id();
            $table->foreignId('idUsuario')->constrained('users');
            $table->foreignId('idCarrera')->constrained('carreras');

            $table->date('fechaInscripcion');
            $table->boolean('estado')->default(true);
            $table->timestamps();
            $table->softDeletes();

            $table->unique(['idUsuario', 'idCarrera']);
            $table->index('idUsuario');
            $table->index('idCarrera');
            $table->index('estado');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('inscripcion_carreras');
    }
};
