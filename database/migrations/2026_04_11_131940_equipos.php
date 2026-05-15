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
        Schema::create('equipos', function (Blueprint $table) {
            $table->id();
            $table->foreignId('idActividad')->constrained('actividades');
            $table->foreignId('idIsla')->constrained('islas');
            $table->string('nombreEquipo');
            $table->string('codigoEquipo', 9)->unique();
            $table->integer('posicion')->default(0);
            $table->integer('vidaEquipo')->default(0);
            $table->integer('elixir')->default(0);
            $table->enum('estado', ['activo', 'inactivo', 'destruido'])->default('activo');
            $table->timestamps();
            $table->softDeletes();

            $table->index('idActividad');
            $table->index('idIsla');
            $table->index('estado');
        });

    }

    public function down(): void
    {
        Schema::dropIfExists('equipos');
    }
};