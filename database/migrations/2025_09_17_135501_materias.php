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
        // Materias
        Schema::create('materias', function (Blueprint $table) {
            $table->id();
            $table->string('nombreMateria')->unique();
            $table->text('descripcion')->nullable();
            $table->boolean('estado')->default(true);
            $table->softDeletes();
            $table->timestamps();

            $table->index('estado');
        });

        DB::table('materias')->insert([
            [
                'nombreMateria' => 'Fundamentos de Matemáticas',
                'descripcion' => 'Estudio de conceptos básicos de matemáticas, incluyendo números, operaciones y resolución de problemas.',
                'estado' => true,
                'created_at' => now(),
                'updated_at' => now(),
            ],
            [
                'nombreMateria' => 'Álgebra Lineal',
                'descripcion' => 'Análisis de vectores, matrices, espacios vectoriales y sistemas de ecuaciones lineales.',
                'estado' => true,
                'created_at' => now(),
                'updated_at' => now(),
            ],
            [
                'nombreMateria' => 'Cálculo I',
                'descripcion' => 'Introducción al cálculo diferencial e integral de funciones de una variable.',
                'estado' => true,
                'created_at' => now(),
                'updated_at' => now(),
            ],
            [
                'nombreMateria' => 'Estadística Descriptiva',
                'descripcion' => 'Métodos para resumir, organizar y representar datos de manera significativa.',
                'estado' => true,
                'created_at' => now(),
                'updated_at' => now(),
            ],
            [
                'nombreMateria' => 'Estadística Inferencial',
                'descripcion' => 'Técnicas para realizar inferencias y tomar decisiones a partir de datos muestrales.',
                'estado' => true,
                'created_at' => now(),
                'updated_at' => now(),
            ],
            [
                'nombreMateria' => 'Investigación Operativa I',
                'descripcion' => 'Aplicación de modelos matemáticos para la toma de decisiones óptimas en organizaciones.',
                'estado' => true,
                'created_at' => now(),
                'updated_at' => now(),
            ],
            [
                'nombreMateria' => 'Técnicas de Investigación',
                'descripcion' => 'Métodos y estrategias para planificar, ejecutar y presentar investigaciones académicas.',
                'estado' => true,
                'created_at' => now(),
                'updated_at' => now(),
            ],
            [
                'nombreMateria' => 'Emprendedurismo',
                'descripcion' => 'Desarrollo de habilidades para crear, gestionar y evaluar proyectos empresariales innovadores.',
                'estado' => true,
                'created_at' => now(),
                'updated_at' => now(),
            ],
            [
                'nombreMateria' => 'Contabilidad Empresarial I',
                'descripcion' => 'Introducción a los principios contables, registros financieros y elaboración de estados contables.',
                'estado' => true,
                'created_at' => now(),
                'updated_at' => now(),
            ],
            [
                'nombreMateria' => 'Programación Básica',
                'descripcion' => 'Fundamentos de programación, estructuras de control y resolución de problemas mediante código.',
                'estado' => true,
                'created_at' => now(),
                'updated_at' => now(),
            ],
            [
                'nombreMateria' => 'Programación I',
                'descripcion' => 'Desarrollo de aplicaciones simples utilizando conceptos básicos de programación estructurada.',
                'estado' => true,
                'created_at' => now(),
                'updated_at' => now(),
            ],
            [
                'nombreMateria' => 'Programación II',
                'descripcion' => 'Programación avanzada con estructuras de datos, funciones y conceptos de programación orientada a objetos.',
                'estado' => true,
                'created_at' => now(),
                'updated_at' => now(),
            ],
            [
                'nombreMateria' => 'Estructuras de Datos',
                'descripcion' => 'Estudio de listas, pilas, colas, árboles y grafos para organizar y manipular información.',
                'estado' => true,
                'created_at' => now(),
                'updated_at' => now(),
            ],
            [
                'nombreMateria' => 'Inteligencia Artificial I',
                'descripcion' => 'Introducción a técnicas de IA, algoritmos de búsqueda y resolución de problemas inteligentes.',
                'estado' => true,
                'created_at' => now(),
                'updated_at' => now(),
            ],
            [
                'nombreMateria' => 'Aplicaciones Móviles I',
                'descripcion' => 'Diseño y desarrollo de aplicaciones móviles utilizando herramientas y lenguajes modernos.',
                'estado' => true,
                'created_at' => now(),
                'updated_at' => now(),
            ],
            [
                'nombreMateria' => 'Diseño Web I',
                'descripcion' => 'Creación de páginas web básicas utilizando HTML, CSS y principios de diseño responsivo.',
                'estado' => true,
                'created_at' => now(),
                'updated_at' => now(),
            ],
            [
                'nombreMateria' => 'Dibujo Industrial Computarizado',
                'descripcion' => 'Representación de planos y modelos en 2D y 3D mediante software de diseño asistido por computadora.',
                'estado' => true,
                'created_at' => now(),
                'updated_at' => now(),
            ],
            [
                'nombreMateria' => 'Robótica',
                'descripcion' => 'Estudio de la construcción, programación y control de robots para aplicaciones prácticas.',
                'estado' => true,
                'created_at' => now(),
                'updated_at' => now(),
            ],
            [
                'nombreMateria' => 'Programación Numérica y Aplicaciones',
                'descripcion' => 'Aplicación de técnicas de programación para resolver problemas numéricos y científicos.',
                'estado' => true,
                'created_at' => now(),
                'updated_at' => now(),
            ],


        ]);
    }

    public function down(): void
    {
        Schema::dropIfExists('materias');
    }
};
