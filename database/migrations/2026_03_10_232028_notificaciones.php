<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        Schema::create('notificaciones', function (Blueprint $table) {
            $table->id();
            $table->enum('tipoNotificacion', ['actividades', 'resultados', 'logros', 'sistema']);
            $table->string('tituloNotificacion');
            $table->text('mensaje');
            $table->softDeletes(); 
            $table->timestamps();

            $table->index('tipoNotificacion');
        });

        DB::table('notificaciones')->insertOrIgnore([
            [
                'id'       => 1,
                'tipoNotificacion'     => 'sistema',
                'tituloNotificacion'   => 'Nuevo Inicio de sesión',
                'mensaje'  => 'Has iniciado sesión exitosamente en un nuevo dispositivo.',
                'created_at' => now(),
                'updated_at' => now(),
                
            ],
        ]);
    }

    public function down(): void
    {
        Schema::dropIfExists('notificaciones');
    }
};
