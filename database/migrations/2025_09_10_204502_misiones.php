<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;
use Illuminate\Support\Facades\DB;

return new class extends Migration {
    public function up(): void
    {
        Schema::create('misiones', function (Blueprint $table) {
            $table->id();
            $table->string('nombreMision');
            $table->integer('puntajeMision')->default(0);
            $table->boolean('estado')->default(true);
            $table->softDeletes();
            $table->timestamps();

            $table->index('estado');
        });


        DB::table('misiones')->insert([
            [
                'nombreMision' => 'Mision de Inscripcion',
                'puntajeMision' => 100,
                'estado' => true,
                'created_at' => now(),
                'updated_at' => now(),
            ],
            [
                'nombreMision' => 'Mision de Exploracion',
                'puntajeMision' => 100,
                'estado' => true,
                'created_at' => now(),
                'updated_at' => now(),


            ],
            [
                'nombreMision' => 'Mision de Prologo',
                'puntajeMision' => 100,
                'estado' => true,
                'created_at' => now(),
                'updated_at' => now(),


            ],
        ]);

    }

    public function down(): void
    {
        Schema::dropIfExists('misiones');
    }
};
