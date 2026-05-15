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
        Schema::create('cartas', function (Blueprint $table) {
            $table->id();
            $table->string('nombreCarta');
            $table->text('descripcionCarta')->nullable();
            $table->string('codigoCarta', 9)->unique();
            $table->enum('tipoCarta', ['ataque', 'defensa']);
            $table->integer('costoElixir')->default(0);
            $table->integer('daño')->default(0);
            $table->integer('duracionDaño')
                ->nullable()
                ->default(0);
            $table->integer('dañoBloqueado')
                ->nullable()
                ->default(0);
            $table->integer('usoMaximo')
                ->nullable()
                ->default(3);
            $table->boolean('estado')->default(true);
            $table->softDeletes();
            $table->timestamps();

            $table->index('tipoCarta');
            $table->index('estado');
        });

        
        DB::table('cartas')->insert(
            [
                [
                    'nombreCarta' => 'Meteoritos',
                    'descripcionCarta' => NULL,
                    'codigoCarta' => 'TAN8JHY72',
                    'tipoCarta' => 'ataque',
                    'costoElixir' => 7,
                    'daño' => 950,
                    'duracionDaño' => NULL,
                    'dañoBloqueado' => NULL,
                    'usoMaximo' => 3,
                    'created_at' => now(),
                    'updated_at' => now(),                    
                ],
                [
                    'nombreCarta' => 'Misiles',
                    'descripcionCarta' => NULL,
                    'codigoCarta' => 'S8EGURB0X',
                    'tipoCarta' => 'ataque',
                    'costoElixir' => 6,
                    'daño' => 750,
                    'duracionDaño' => NULL,
                    'dañoBloqueado' => NULL,
                    'usoMaximo' => 4,
                    'created_at' => now(),
                    'updated_at' => now(),
                ],
                [
                    'nombreCarta' => 'Lluvia de Piedras con lava',
                    'descripcionCarta' => NULL,
                    'codigoCarta' => 'CPYQDJSA4',
                    'tipoCarta' => 'ataque',
                    'costoElixir' => 5,
                    'daño' => 600,
                    'duracionDaño' => NULL,
                    'dañoBloqueado' => NULL,
                    'usoMaximo' => NULL,
                    'created_at' => now(),
                    'updated_at' => now(),
                ],
                [
                    'nombreCarta' => 'Lluvia de Truenos',
                    'descripcionCarta' => NULL,
                    'codigoCarta' => 'P4FKN0WOX',
                    'tipoCarta' => 'ataque',
                    'costoElixir' => 5,
                    'daño' => 600,
                    'duracionDaño' => NULL,
                    'dañoBloqueado' => NULL,
                    'usoMaximo' => NULL,
                    'created_at' => now(),
                    'updated_at' => now(),
                ],
                [
                    'nombreCarta' => 'Lluvia de acido',
                    'descripcionCarta' => NULL,
                    'codigoCarta' => '0468GOC57',
                    'tipoCarta' => 'ataque',
                    'costoElixir' => 4,
                    'daño' => 500,
                    'duracionDaño' => NULL,
                    'dañoBloqueado' => NULL,
                    'usoMaximo' => NULL,
                    'created_at' => now(),
                    'updated_at' => now(),
                ],
            ]
        );


    }

    public function down(): void
    {
        Schema::dropIfExists('cartas');
    }
};
