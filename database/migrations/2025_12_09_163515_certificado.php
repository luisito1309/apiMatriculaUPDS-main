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
        Schema::create('certificados', function (Blueprint $table) {
            $table->id();
            $table->enum('tipoCertificado', ['Reconocimiento', 'Participación', 'Finalización']);
            $table->string('tituloCertificado')->unique();
            $table->string('codigoCertificado', 9)->unique();
            $table->string('descripcion')->nullable();
            $table->boolean('estado')->default(true);
            $table->softDeletes();
            $table->timestamps();

            $table->index('tipoCertificado');
            $table->index('estado');
        });

        DB::table('certificados')->insert([
            [
                'tipoCertificado' => 'Reconocimiento',
                'tituloCertificado' => 'PROLOGO DE INCRIPCION Y EXPLORACION',
                'codigoCertificado' => 'LHCIJ5T81',
                'descripcion' => 'Certificado otorgado por completar el prologo de inscripcion y exploracion de la universidad.',
                'estado' => true,
                'created_at' => now(),
                'updated_at' => now(),
               


            ],
            [
                'tipoCertificado' => 'Participación',
                'tituloCertificado' => 'Simulacion virtual 3D: Explorando la UPDS',
                'codigoCertificado' => 'AT6BS7CWF',
                'descripcion' => 'Por haber completado el recorrido de la UPDS.',
                'estado' => true,
                'created_at' => now(),
                'updated_at' => now(),
               


            ],

        ]);
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('certificados');
    }
};
