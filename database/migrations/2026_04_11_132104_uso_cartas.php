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
        Schema::create('uso_cartas', function (Blueprint $table) {
            $table->id();
            $table->foreignId('idEquipoIntentoCarta')->constrained('equipo_intento_cartas'); 
            $table->foreignId('idUsuario')->constrained('users'); 
            $table->integer('elixirGastado')->default(0);
            $table->dateTime('fechaHora');
            $table->timestamps();

            $table->index('idEquipoIntentoCarta'); 
            $table->index('idUsuario'); 
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('uso_cartas');
    }
};
