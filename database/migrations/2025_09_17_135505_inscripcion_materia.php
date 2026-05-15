<?php

use Illuminate\Support\Facades\Schema;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Database\Migrations\Migration;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Carbon;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('inscripcion_materias', function (Blueprint $table) {
            $table->id();
            $table->foreignId('idMateriaOfertada')->constrained('materia_ofertadas');
            $table->foreignId('idUsuario')->constrained('users');
            $table->integer('puntajeObtenido')->default(0);
            $table->enum('estado', ['en_espera', 'inscrito', 'aprobado', 'reprobado'])->default('en_espera');
            $table->timestamps();
            $table->softDeletes();

            $table->index('idMateriaOfertada');
            $table->index('idUsuario');
            $table->index('estado');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('inscripcion_materias');
    }
};
