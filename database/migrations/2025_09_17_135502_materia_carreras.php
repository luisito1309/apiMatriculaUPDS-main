<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;
use Illuminate\Support\Facades\DB;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        Schema::create('materia_carreras', function (Blueprint $table) {
            $table->id();
            
            $table->foreignId('idMateria') 
                ->constrained('materias');

            $table->foreignId('idCarrera')
                ->constrained('carreras');
                 
            $table->timestamps();

            $table->unique(['idMateria', 'idCarrera']);
            $table->index('idMateria');
            $table->index('idCarrera');
        });
    }
 
    public function down(): void
    {
        Schema::dropIfExists('materia_carreras');
    }
};
