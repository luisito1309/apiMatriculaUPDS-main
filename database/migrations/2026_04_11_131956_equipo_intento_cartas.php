<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration {
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        Schema::create('equipo_intento_cartas', function (Blueprint $table) {
            $table->id();
            $table->foreignId('idEquipo')->constrained('equipos');
            $table->foreignId('idCarta')->constrained('cartas');
            $table->foreignId('idActividad')->constrained('actividades');
            $table->integer('numeroIntento')->default(1);
            $table->timestamps();

            $table->index('idEquipo');
            $table->index('idCarta');
            $table->index('idActividad');
        });
 
    }

    public function down(): void
    {
        Schema::dropIfExists('equipo_intento_cartas');
    }
};
