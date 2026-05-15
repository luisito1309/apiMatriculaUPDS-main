<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;
use Illuminate\Support\Facades\DB;

return new class extends Migration {
    public function up(): void
    {
        Schema::create('minijuego_usuarios', function (Blueprint $table) {
            $table->id();
            $table->foreignId('idMinijuego')->constrained('minijuegos');
            $table->foreignId('idActividad')
                ->nullable()
                ->constrained('actividades');
            $table->foreignId('idUsuario')->constrained('users');
            $table->integer('puntaje')->default(0);
            $table->integer('elixirGanado')->default(0);
            $table->boolean('isCompletado')->default(false);
            $table->dateTime('fechaHoraInicio')->nullable();
            $table->dateTime('fechaHoraFin')->nullable();
            $table->timestamps();

            $table->index('idMinijuego');
            $table->index('idActividad');
            $table->index('idUsuario');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('minijuego_usuarios');
    }
};
