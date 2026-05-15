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
        Schema::create('certificado_usuarios', function (Blueprint $table) {
            $table->id();
            $table->foreignId('idCertificado')->constrained('certificados');
            $table->foreignId('idUsuario')->constrained('users');
            $table->string('codigoCertificadoUsuario', 9 )->unique();
            $table->dateTime('fechaHoraRecibido');
            $table->timestamps();

            $table->index('idCertificado');
            $table->index('idUsuario');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('certificado_estudiantes');
    }
};
