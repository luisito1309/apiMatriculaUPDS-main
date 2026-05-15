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
        Schema::create('sala_usuarios', function (Blueprint $table) {
            $table->id();
            $table->foreignId('idActividad')->constrained('actividades');
            $table->foreignId('idUsuario')->constrained('users');
            $table->enum('estado',['ingreso_sala', 'salio_sala', 'finalizo_actividad', 'no_disponible']) ;
            $table->timestamps();

            $table->index('idActividad');
            $table->index('idUsuario');
            $table->index('estado');
        });

        
    }

    public function down(): void
    {
        Schema::dropIfExists('sala_usuarios');
    }
};
