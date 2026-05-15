<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;
use Illuminate\Support\Facades\DB;

return new class extends Migration {
    public function up(): void
    {
        Schema::create('minijuegos', function (Blueprint $table) {
            $table->id();
            $table->string('nombreMinijuego');
            $table->enum('tipoMinijuego', ['academico', 'entretenimiento', 'web_elixir', 'web']);
            $table->boolean('estado')->default(true);
            $table->softDeletes();
            $table->timestamps();

            $table->index('tipoMinijuego');
            $table->index('estado');
        });


        DB::table('minijuegos')->insert([
            [
                'nombreMinijuego' => 'Ping pong',
                'tipoMinijuego' => 'entretenimiento',
                'estado' => true,
                'created_at' => now(),
                'updated_at' => now(),
                

            ],
            [
                'nombreMinijuego' => 'Industrial Procesos',
                'tipoMinijuego' => 'academico',
                'estado' => true,
                'created_at' => now(),
                'updated_at' => now(),
               

            ],
            [
                'nombreMinijuego' => 'Fundamentos de matematicas',
                'tipoMinijuego' => 'academico',
                'estado' => true,
                'created_at' => now(),
                'updated_at' => now(),
              

            ],
        ]);

    }

    public function down(): void
    {
        Schema::dropIfExists('minijuegos');
    }
};
