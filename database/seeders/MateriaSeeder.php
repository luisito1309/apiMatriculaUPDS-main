<?php

namespace Database\Seeders;

use Illuminate\Database\Console\Seeds\WithoutModelEvents;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;

class MateriaSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
         DB::table('materias')->insert([
            ['nombreMateria' => 'Fundamentos de Matemáticas', 'descripcion' => 'Estudio de conceptos básicos de matemáticas, incluyendo números, operaciones y resolución de problemas.', 'estado' => true],
            ['nombreMateria' => 'Álgebra Lineal', 'descripcion' => 'Análisis de vectores, matrices, espacios vectoriales y sistemas de ecuaciones lineales.', 'estado' => true],
            ['nombreMateria' => 'Cálculo I', 'descripcion' => 'Introducción al cálculo diferencial e integral de funciones de una variable.', 'estado' => true],
            ['nombreMateria' => 'Estadística Descriptiva', 'descripcion' => 'Métodos para resumir, organizar y representar datos de manera significativa.', 'estado' => true],
            ['nombreMateria' => 'Estadística Inferencial', 'descripcion' => 'Técnicas para realizar inferencias y tomar decisiones a partir de datos muestrales.', 'estado' => true],
            ['nombreMateria' => 'Investigación Operativa I', 'descripcion' => 'Aplicación de modelos matemáticos para la toma de decisiones óptimas en organizaciones.', 'estado' => true],
            ['nombreMateria' => 'Técnicas de Investigación', 'descripcion' => 'Métodos y estrategias para planificar, ejecutar y presentar investigaciones académicas.', 'estado' => true],
            ['nombreMateria' => 'Emprendedurismo', 'descripcion' => 'Desarrollo de habilidades para crear, gestionar y evaluar proyectos empresariales innovadores.', 'estado' => true],
            ['nombreMateria' => 'Contabilidad Empresarial I', 'descripcion' => 'Introducción a los principios contables, registros financieros y elaboración de estados contables.', 'estado' => true],
            ['nombreMateria' => 'Programación Básica', 'descripcion' => 'Fundamentos de programación, estructuras de control y resolución de problemas mediante código.', 'estado' => true],
            ['nombreMateria' => 'Programación I', 'descripcion' => 'Desarrollo de aplicaciones simples utilizando conceptos básicos de programación estructurada.', 'estado' => true],
            ['nombreMateria' => 'Programación II', 'descripcion' => 'Programación avanzada con estructuras de datos, funciones y conceptos de programación orientada a objetos.', 'estado' => true],
            ['nombreMateria' => 'Estructuras de Datos', 'descripcion' => 'Estudio de listas, pilas, colas, árboles y grafos para organizar y manipular información.', 'estado' => true],
            ['nombreMateria' => 'Inteligencia Artificial I', 'descripcion' => 'Introducción a técnicas de IA, algoritmos de búsqueda y resolución de problemas inteligentes.', 'estado' => true],
            ['nombreMateria' => 'Aplicaciones Móviles I', 'descripcion' => 'Diseño y desarrollo de aplicaciones móviles utilizando herramientas y lenguajes modernos.', 'estado' => true],
            ['nombreMateria' => 'Diseño Web I', 'descripcion' => 'Creación de páginas web básicas utilizando HTML, CSS y principios de diseño responsivo.', 'estado' => true],
            ['nombreMateria' => 'Dibujo Industrial Computarizado', 'descripcion' => 'Representación de planos y modelos en 2D y 3D mediante software de diseño asistido por computadora.', 'estado' => true],
            ['nombreMateria' => 'Robótica', 'descripcion' => 'Estudio de la construcción, programación y control de robots para aplicaciones prácticas.', 'estado' => true],
            ['nombreMateria' => 'Programación Numérica y Aplicaciones', 'descripcion' => 'Aplicación de técnicas de programación para resolver problemas numéricos y científicos.', 'estado' => true],
         

        ]);
    }
}