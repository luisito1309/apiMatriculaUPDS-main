<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;
use Illuminate\Support\Facades\DB;

return new class extends Migration {
    public function up(): void
    {
        Schema::create('actividad_minijuego_elixirs', function (Blueprint $table) {
            $table->id();
            $table->foreignId('idMinijuego')->constrained('minijuegos');
            $table->foreignId('idActividad')->constrained('actividades');
            $table->integer('elixirRecompensa')->default(0);
            $table->timestamps();

            $table->unique(['idMinijuego', 'idActividad']);
            $table->index('idMinijuego');
            $table->index('idActividad');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('actividad_minijuego_elixirs');
    }
};
