<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration {
    public function up(): void
    {
        Schema::create('backup_logs', function (Blueprint $table) {
            $table->id();
            $table->foreignId('idUsuario')->nullable()->constrained('users');
            $table->string('accion', 30)->index();
            $table->string('nombreArchivo')->nullable();
            $table->unsignedBigInteger('tamañoBytes')->nullable();
            $table->string('ip', 45)->nullable();
            $table->string('userAgent', 500)->nullable();
            $table->boolean('exitoso')->default(true);
            $table->text('mensaje')->nullable();
            $table->json('detalle')->nullable();
            $table->timestamps();

            $table->index(['idUsuario', 'created_at']);
            $table->index(['accion', 'exitoso']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('backup_logs');
    }
};