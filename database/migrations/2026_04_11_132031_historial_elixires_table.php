<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        Schema::create('historial_elixirs', function (Blueprint $table) {
            $table->id();
            $table->foreignId('idEquipo')->constrained('equipos');
            $table->integer('idReferencia');
            $table->enum('tipoFuente', ['respuesta_usuarios', 'minijuego_usuarios']);
            $table->integer('cantidad')->default(0);
            $table->dateTime('fechaHora');
            $table->timestamps();

            $table->index('idEquipo');
            $table->index('tipoFuente');
            $table->index('idReferencia');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('historial_elixirs');
    }
};
