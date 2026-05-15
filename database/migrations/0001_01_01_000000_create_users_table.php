<?php

use App\Models\UbicacionUsuario;
use App\Models\User;
use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration {
    /**
     * Run the migrations.
     */
    public function up(): void
    {


        Schema::create('users', function (Blueprint $table) {
            $table->id();
            $table->string('usuario')->unique();
            $table->string('nombreCompleto')->nullable();
            $table->string('correo')->nullable()->unique();
            $table->string('password');
            $table->integer('puntajeGlobal')->default(0);
            $table->enum('estado', ['activo', 'inactivo', 'suspendido'])->default('activo');
            $table->boolean('isOnline')->default(false);
            $table->enum('perfilEstado', ['completo', 'incompleto', 'observado'])
                ->nullable()
                ->default('incompleto');
            $table->softDeletes();
            $table->timestamps();

            $table->index('estado');
            $table->index('perfilEstado');
            $table->index('isOnline');
        });


        Schema::create('password_reset_tokens', function (Blueprint $table) {
            $table->string('usuario')->primary();
            $table->string('token');
            $table->timestamp('created_at')->nullable();
        });

        Schema::create('sessions', function (Blueprint $table) {
            $table->string('id')->primary();
            $table->foreignId('user_id')->nullable()->index();
            $table->string('ip_address', 45)->nullable();
            $table->text('user_agent')->nullable();
            $table->longText('payload');
            $table->integer('last_activity')->index();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('users');
        Schema::dropIfExists('password_reset_tokens');
        Schema::dropIfExists('sessions');
    }
};
