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
        // Actividades
        Schema::create('participacion_actividades', function (Blueprint $table) {
            $table->id();
            $table->foreignId('idActividad')->constrained('actividades');
            $table->foreignId('idUsuario')->constrained('users');
            $table->dateTime('fechaHoraInicio')->nullable();
            $table->dateTime('fechaHoraFinEntrega')->nullable();
            $table->integer('notaActividad')->default(0);
            $table->integer('numeroIntento')->default(1);
            $table->enum('estadoProceso', ['pendiente', 'en_ejecucion', 'finalizado'])->default('pendiente');
            $table->timestamps();

            $table->index('idActividad');
            $table->index('idUsuario');
            $table->index('estadoProceso');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('participacion_actividades');
    }
};
