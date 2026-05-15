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

        // MateriaHabilitadas
        Schema::create('materia_ofertadas', function (Blueprint $table) {
            $table->id();
            $table->foreignId('idMateria')
                ->constrained('materias');

            $table->foreignId('idPeriodo')
                ->constrained('periodo_academicos');

            $table->string('gestion');
            $table->string('codigoMateriaOfertada', 9)->unique();
            $table->enum('turno', ['mañana', 'medio_dia', 'tarde', 'noche']);
            $table->date('fechaInicio');
            $table->date('fechaFin')->nullable();
            $table->integer('capacidad')->default(20);
            $table->boolean('estado')->default(true);
            $table->softDeletes();
            $table->timestamps();


            $table->index('idMateria');
            $table->index('idPeriodo');
            $table->index('turno');
            $table->index('estado');
        });
    }



    public function down(): void
    {
        Schema::dropIfExists('materia_ofertadas');
    }
};
