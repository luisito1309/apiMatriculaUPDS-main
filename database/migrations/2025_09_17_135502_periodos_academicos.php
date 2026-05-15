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
        Schema::create('periodo_academicos', function (Blueprint $table) {
            $table->id();
            $table->string('nombrePeriodo')->unique();
            $table->enum('mes', [
                'enero',
                'febrero',
                'marzo',
                'abril',
                'mayo',
                'junio',
                'julio',
                'agosto',
                'septiembre',
                'octubre',
                'noviembre',
                'diciembre',
                'febrero_julio',
                'agosto_enero'
            ]);
            $table->enum('sistema', ['modular', 'semestral']);
            $table->enum('temporada', ['regular', 'verano', 'invierno']);
            $table->boolean('estado')->default(true);
            $table->softDeletes();
            $table->timestamps();

            $table->index('estado');
            $table->index('mes');
            $table->index('sistema');

        });


        DB::table('periodo_academicos')->insert(
            [
                [
                    'nombrePeriodo' => 'Modulo I-I',
                    'mes' => 'febrero',
                    'sistema' => 'modular',
                    'temporada' => 'regular',
                    'estado' => true,
                    'created_at' => now(),
                    'updated_at' => now(),
                     


                ],
                [
                    'nombrePeriodo' => 'Modulo I-II',
                    'mes' => 'marzo',
                    'sistema' => 'modular',
                    'temporada' => 'regular',
                    'estado' => true,
                    'created_at' => now(),
                    'updated_at' => now(),
                     


                ],
                [
                    'nombrePeriodo' => 'Modulo I-III',
                    'mes' => 'abril',
                    'sistema' => 'modular',
                    'temporada' => 'regular',
                    'estado' => true,
                    'created_at' => now(),
                    'updated_at' => now(),
                    


                ],
                [
                    'nombrePeriodo' => 'Modulo I-IV',
                    'mes' => 'mayo',
                    'sistema' => 'modular',
                    'temporada' => 'regular',
                    'estado' => true,
                    'created_at' => now(),
                    'updated_at' => now(),
                    


                ],
                [
                    'nombrePeriodo' => 'Modulo I-V',
                    'mes' => 'junio',
                    'sistema' => 'modular',
                    'temporada' => 'regular',
                    'estado' => true,
                    'created_at' => now(),
                    'updated_at' => now(),
                    


                ],
                [
                    'nombrePeriodo' => 'Modulo I-VI',
                    'mes' => 'julio',
                    'sistema' => 'modular',
                    'temporada' => 'regular',
                    'estado' => true,
                    'created_at' => now(),
                    'updated_at' => now(),
                   


                ],

                [
                    'nombrePeriodo' => 'Modulo II-I',
                    'mes' => 'agosto',
                    'sistema' => 'modular',
                    'temporada' => 'regular',
                    'estado' => true,
                    'created_at' => now(),
                    'updated_at' => now(),
                    

                ],
                [
                    'nombrePeriodo' => 'Modulo II-II',
                    'mes' => 'septiembre',
                    'sistema' => 'modular',
                    'temporada' => 'regular',
                    'estado' => true,
                    'created_at' => now(),
                    'updated_at' => now(),
                     


                ],
                [
                    'nombrePeriodo' => 'Modulo II-III',
                    'mes' => 'octubre',
                    'sistema' => 'modular',
                    'temporada' => 'regular',
                    'estado' => true,
                    'created_at' => now(),
                    'updated_at' => now(),
                     


                ],
                [
                    'nombrePeriodo' => 'Modulo II-IV',
                    'mes' => 'noviembre',
                    'sistema' => 'modular',
                    'temporada' => 'regular',
                    'estado' => true,
                    'created_at' => now(),
                    'updated_at' => now(),
                     

                ],
                [
                    'nombrePeriodo' => 'Modulo II-V',
                    'mes' => 'diciembre',
                    'sistema' => 'modular',
                    'temporada' => 'regular',
                    'estado' => true,
                    'created_at' => now(),
                    'updated_at' => now(),
                     

                ],
                [
                    'nombrePeriodo' => 'Modulo II-VI',
                    'mes' => 'enero',
                    'sistema' => 'modular',
                    'temporada' => 'regular',
                    'estado' => true,
                    'created_at' => now(),
                    'updated_at' => now(),
                    

                ],

                [
                    'nombrePeriodo' => 'VERANO - MODULAR',
                    'mes' => 'enero',
                    'sistema' => 'modular',
                    'temporada' => 'verano',
                    'estado' => true,
                    'created_at' => now(),
                    'updated_at' => now(),
                    

                ],
                [
                    'nombrePeriodo' => 'INVIERNO - MODULAR',
                    'mes' => 'agosto',
                    'sistema' => 'modular',
                    'temporada' => 'invierno',
                    'estado' => true,
                    'created_at' => now(),
                    'updated_at' => now(),
                     
                ],

                [
                    'nombrePeriodo' => 'SEMESTRE I',
                    'mes' => 'febrero_julio',
                    'sistema' => 'semestral',
                    'temporada' => 'regular',
                    'estado' => true,
                    'created_at' => now(),
                    'updated_at' => now(),
                    

                ],
                [
                    'nombrePeriodo' => 'SEMESTRE II',
                    'mes' => 'agosto_enero',
                    'sistema' => 'semestral',
                    'temporada' => 'regular',
                    'estado' => true,
                    'created_at' => now(),
                    'updated_at' => now(),
                    
                ],

                [
                    'nombrePeriodo' => 'VERANO - SEMESTRAL',
                    'mes' => 'enero',
                    'sistema' => 'semestral',
                    'temporada' => 'verano',
                    'estado' => true,
                    'created_at' => now(),
                    'updated_at' => now(),
                    
                ],
                [
                    'nombrePeriodo' => 'INVIERNO - SEMESTRAL',
                    'mes' => 'agosto',
                    'sistema' => 'semestral',
                    'temporada' => 'invierno',
                    'estado' => true,
                    'created_at' => now(),
                    'updated_at' => now(),
                     
                ],

            ]
        );

    }



    public function down(): void
    {
        Schema::dropIfExists('periodo_academicos');
    }
};
