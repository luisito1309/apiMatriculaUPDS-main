<?php

namespace App\Traits;

trait NormalizaTexto
{
    protected function normalizarTextoMayusculas(string $texto): string
    {
        $texto = mb_strtoupper($texto, 'UTF-8');
        return trim(strtr($texto, $this->mapaAcentos()));
    }

    protected function normalizarTextoMinusculas(string $texto): string
    {
        $texto = mb_strtolower($texto, 'UTF-8');
        return trim(strtr($texto, $this->mapaAcentosMinusculas()));
    }

    private function mapaAcentos(): array
    {
        return [
            'Á' => 'A',
            'É' => 'E',
            'Í' => 'I',
            'Ó' => 'O',
            'Ú' => 'U',
            'À' => 'A',
            'È' => 'E',
            'Ì' => 'I',
            'Ò' => 'O',
            'Ù' => 'U',
            'Ä' => 'A',
            'Ë' => 'E',
            'Ï' => 'I',
            'Ö' => 'O',
            'Ü' => 'U',
            'Â' => 'A',
            'Ê' => 'E',
            'Î' => 'I',
            'Ô' => 'O',
            'Û' => 'U',
            'Ñ' => 'N',
        ];
    }

    private function mapaAcentosMinusculas(): array
    {
        return [
            'á' => 'a',
            'é' => 'e',
            'í' => 'i',
            'ó' => 'o',
            'ú' => 'u',
            'à' => 'a',
            'è' => 'e',
            'ì' => 'i',
            'ò' => 'o',
            'ù' => 'u',
            'ä' => 'a',
            'ë' => 'e',
            'ï' => 'i',
            'ö' => 'o',
            'ü' => 'u',
            'â' => 'a',
            'ê' => 'e',
            'î' => 'i',
            'ô' => 'o',
            'û' => 'u',
            'ñ' => 'n',
        ];
    }
}
