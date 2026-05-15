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
        Schema::create('actividades', function (Blueprint $table) {
            $table->id();
            $table->foreignId('idTipoActividad')->constrained('tipo_actividades');
            $table->foreignId('idMateriaOfertada')
                ->nullable()
                ->constrained('materia_ofertadas');
            $table->foreignId('idMinijuego')
                ->nullable()
                ->constrained('minijuegos');
            $table->foreignId('idUsuario')
                ->nullable()
                ->constrained('users');

            $table->string('nombreActividad');
            $table->text('descripcion')->nullable();
            $table->string('codigoActividad', 9)->unique();
            $table->boolean('isGlobal')->default(false);
            $table->integer('tiempoMinutos')->default(5);
            $table->integer('intentoMaximo')->default(1);
            $table->integer('puntajeActividad')->default(0);
            $table->enum('estadoActividad', ['borrador', 'programada', 'en_curso', 'finalizada', 'cancelada'])->default('borrador');
            $table->dateTime('fechaHoraInicio')->nullable();
            $table->dateTime('fechaHoraFin')->nullable();

            $table->boolean('preguntasAleatorias')->default(false);
            $table->boolean('respuestasAleatorias')->default(false);

            $table->softDeletes();
            $table->timestamps();

            $table->index('idTipoActividad');
            $table->index('idMateriaOfertada');
            $table->index('idMinijuego');
            $table->index('idUsuario');
            $table->index('estadoActividad');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('actividades');
    }
};
