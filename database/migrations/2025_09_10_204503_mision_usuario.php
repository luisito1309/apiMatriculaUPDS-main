<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;
use Illuminate\Support\Facades\DB;

return new class extends Migration {
    public function up(): void
    {

        Schema::create('mision_usuarios', function (Blueprint $table) {
            $table->id();
            $table->foreignId('idMision')->constrained('misiones');
            $table->foreignId('idUsuario')->constrained('users');
            $table->dateTime('fechaHoraRealizado')->nullable();
            $table->enum('estado', ['realizado', 'en_curso', 'no_realizado'])->default('no_realizado');
            $table->timestamps();

            $table->index('idMision');
            $table->index('idUsuario');
            $table->index('estado');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('mision_usuarios');
    }
};
