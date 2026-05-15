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
        Schema::create('notificacion_usuarios', function (Blueprint $table) {
            $table->id();
            $table->foreignId('idUsuario')->constrained('users');
            $table->foreignId('idNotificacion')->constrained('notificaciones');
            $table->json('detalle')->nullable();
            $table->boolean('isLeido')->default(false);
            $table->dateTime('fechaHoraLeido')->nullable();
            $table->dateTime('fechaHoraEnvio');
            $table->timestamps();

            $table->index('idUsuario');
            $table->index('idNotificacion');
            $table->index('isLeido');            
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('notificacion_usuarios');
    }
};
