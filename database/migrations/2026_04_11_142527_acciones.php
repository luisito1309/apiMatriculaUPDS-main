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
        Schema::create('acciones', function (Blueprint $table) {
            $table->id();
            $table->foreignId('idUsoCarta')->constrained('uso_cartas');
            $table->foreignId('idEquipoAtacante')->constrained('equipos');
            $table->foreignId('idEquipoDefensor')->constrained('equipos');
            $table->integer('dañoInfligido')->default(0);
            $table->integer('dañoBloqueado')->default(0);
            $table->integer('vidaAntes')->default(0);
            $table->integer('vidaDespues')->default(0);
            $table->dateTime('fechaHora');
            $table->timestamps();

            $table->index('idUsoCarta');
            $table->index('idEquipoAtacante');
            $table->index('idEquipoDefensor');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('acciones');
    }
};
