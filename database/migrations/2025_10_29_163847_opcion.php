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
        // OPCIONES
        Schema::create('opciones', function (Blueprint $table) {
            $table->id();
            $table->foreignId('idPregunta') 
                ->constrained('preguntas')
                ->onDelete('cascade');
                
            $table->string('textoOpcion');
            $table->boolean('esCorrecta');
            $table->integer('idPin')->nullable();
            $table->timestamps();

            $table->index('idPregunta');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('opciones');
    }
};