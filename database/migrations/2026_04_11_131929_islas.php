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
        Schema::create('islas', function (Blueprint $table) {
            $table->id();
            $table->string('nombreIsla');
            $table->string('codigoIsla', 9)->unique();
            $table->boolean('estado')->default(true)->index();
            $table->softDeletes();
            $table->timestamps();
        });
 
        DB::table('islas')->insert(
            [
                [
                    'nombreIsla' => 'Default',
                    'codigoIsla' => ('D025E58F9'),
                    'created_at' => now(),
                    'updated_at' => now(),
                ],
                [
                    'nombreIsla' => 'Refugio Invernal',
                    'codigoIsla' => 'NMK3DUT1E',
                    'created_at' => now(),
                    'updated_at' => now(),
                ],
                [
                    'nombreIsla' => 'Santuario Pírico',
                    'codigoIsla' => '5K29NJWCF',
                    'created_at' => now(),
                    'updated_at' => now(),
                ],
                [
                    'nombreIsla' => 'Ciudad Engranaje',
                    'codigoIsla' => 'VBAZ32CPS',
                    'created_at' => now(),
                    'updated_at' => now(),
                ],
                [
                    'nombreIsla' => 'Aldea del Chamán',
                    'codigoIsla' => 'U7JM8RCP2',
                    'created_at' => now(),
                    'updated_at' => now(),
                ],
                [
                    'nombreIsla' => 'Observatorio del Cosmos',
                    'codigoIsla' => 'I50Y86PZD',
                    'created_at' => now(),
                    'updated_at' => now(),
                ],
                [
                    'nombreIsla' => 'Templo del Sol',
                    'codigoIsla' => 'RVL80SJ6H',
                    'created_at' => now(),
                    'updated_at' => now(),
                ],
                [
                    'nombreIsla' => 'Castillo del Vacío',
                    'codigoIsla' => '7RZT2SF68',
                    'created_at' => now(),
                    'updated_at' => now(),
                ],
                [
                    'nombreIsla' => 'Altar de Cristal',
                    'codigoIsla' => 'Q8HTS2LJO',
                    'created_at' => now(),
                    'updated_at' => now(),
                ],
            ]
        ); 

    }

    public function down(): void
    {
        Schema::dropIfExists('islas');
    }
};
