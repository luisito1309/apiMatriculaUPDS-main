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
        Schema::create('equipo_usuarios', function (Blueprint $table) {
            $table->id();
            $table->foreignId('idEquipo')->constrained('equipos');
            $table->foreignId('idUsuario')->constrained('users');
            $table->boolean('esLider')->default(false);
            $table->integer('numeroIntento')->default(1);
            $table->timestamps();

            $table->unique(['idEquipo', 'idUsuario']);
            $table->index('idEquipo');
            $table->index('idUsuario');
        });
 
        
    }
 
    public function down(): void
    {
        Schema::dropIfExists('equipo_usuarios');
    }
};