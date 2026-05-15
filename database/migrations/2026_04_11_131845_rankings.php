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
        Schema::create('rankings', function (Blueprint $table) {
            $table->id();
            $table->foreignId('idActividad')->constrained('actividades');
            $table->foreignId('idUsuario')->constrained('users');
            $table->integer('puntaje')->default(0);
            $table->integer('posicion')->default(0);
            $table->integer('tiempo')->default(0);
            $table->timestamps();

            $table->index('idActividad');
            $table->index('idUsuario');
            $table->index('posicion');
        });

        
    }

    public function down(): void
    {
        Schema::dropIfExists('rankings');
    }
};
