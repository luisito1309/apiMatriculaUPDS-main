<?php

namespace App\Http\Resources;

use Illuminate\Support\Facades\Auth;
use Illuminate\Http\Resources\Json\JsonResource;
use Carbon\Carbon;
use App\Traits\AuthChecks;


class BaseResource extends JsonResource
{
    use AuthChecks;
    /*
    |--------------------------------------------------------------------------
    | 📅 FORMATEOS DE FECHA
    |--------------------------------------------------------------------------
    */

    protected function soloFecha($value)
    {
        return $value ? Carbon::parse($value)->format('d-m-Y') : null;
    }

    protected function soloHora($value)
    {
        return $value ? Carbon::parse($value)->format('H:i') : null;
    }

    protected function fechaHora($value)
    {
        return $value ? Carbon::parse($value)->format('d-m-Y H:i') : null;
    }

    protected function fechaHumana($value)
    {
        return $value ? Carbon::parse($value)->diffForHumans() : null;
    }

    // 🔢 NUMÉRICOS
    protected function decimal($value, $decimals = 2)
    {
        return $value !== null ? number_format($value, $decimals, '.', '') : null;
    }
    protected function flotante($value, $decimals = 2)
    {
        if ($value === null) return null;

        // Si es BigDecimal (Laravel 11/12 + Brick)
        if (is_object($value) && method_exists($value, 'toFloat')) {
            return round($value->toFloat(), $decimals);
        }

        // fallback normal
        return round((float) $value, $decimals);
    }

    protected function entero($value)
    {
        return $value !== null ? (int) $value : null;
    }

    protected function boolean($value)
    {
        return (bool) $value;
    }

    //🧾 ENUMS

    protected function enum($enum)
    {
        if (!$enum) return null;

        return $this->formatEnumLabel($enum->value);
    }

    protected function formatEnumLabel($value)
    {
        if (!$value) return null;

        return ucwords(str_replace('_', ' ', $value));
    }

    // 🧩 JSON / ARRAYS


    protected function json($value)
    {
        return is_string($value) ? json_decode($value, true) : $value;
    }


    /*
|--------------------------------------------------------------------------
| CALCULAR TIEMPO TOTAL EN SEGUNDOS Y FORMATO HH:MM:SS
|--------------------------------------------------------------------------
*/

    protected function calcularTiempoTotal($from, $to = null): array
    {
        $from = \Carbon\Carbon::parse($from);
        $to = $to ? \Carbon\Carbon::parse($to) : now();

        $totalSegundos = $from->diffInSeconds($to);

        $horas = intdiv($totalSegundos, 3600);
        $minutos = intdiv($totalSegundos % 3600, 60);
        $segundos = $totalSegundos % 60;

        $tiempoTotal = sprintf('%02d:%02d:%02d', $horas, $minutos, $segundos);

        return [
            'totalSegundos' => $totalSegundos,
            'tiempoTotal'   => $tiempoTotal,
        ];
    }

    //🔗 RELACIONES SEGURAS
    // --------------------------------------------------------------------------
    // 🔗 MUCHOS A UNO (belongsTo)
    // --------------------------------------------------------------------------
    // Ejemplo: Actividad → pertenece a Usuario
    // FK en este modelo (idUsuario)

    protected function belongsToRelation($relation, $resourceClass)
    {
        return $this->whenLoaded($relation, function () use ($relation, $resourceClass) {
            // 👉 Devuelve UN solo recurso
            return new $resourceClass($this->$relation);
        });
    }

    //--------------------------------------------------------------------------
    // 🔗 UNO A MUCHOS (hasMany)
    //--------------------------------------------------------------------------
    // Ejemplo: Actividad → tiene muchas Preguntas

    protected function hasManyRelation($relation, $resourceClass)
    {
        return $this->whenLoaded($relation, function () use ($relation, $resourceClass) {
            // 👉 Devuelve una colección de recursos
            return $resourceClass::collection($this->$relation);
        });
    }


    //--------------------------------------------------------------------------
    // 🔗 UNO A UNO (hasOne)
    //--------------------------------------------------------------------------
    //Ejemplo: Usuario → tiene un Perfil

    protected function hasOneRelation($relation, $resourceClass)
    {
        return $this->whenLoaded($relation, function () use ($relation, $resourceClass) {
            // 👉 Devuelve UN solo recurso
            return new $resourceClass($this->$relation);
        });
    }


    //--------------------------------------------------------------------------
    // 🔗 MUCHOS A MUCHOS (belongsToMany)
    //--------------------------------------------------------------------------
    //Ejemplo: Modelo → tiene muchas Categorías

    protected function belongsToManyRelation($relation, $resourceClass)
    {
        return $this->whenLoaded($relation, function () use ($relation, $resourceClass) {
            // 👉 Devuelve una colección
            return $resourceClass::collection($this->$relation);
        });
    }
}
