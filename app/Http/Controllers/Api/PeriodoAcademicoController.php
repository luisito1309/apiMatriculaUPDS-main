<?php

namespace App\Http\Controllers\Api;


use App\Http\Resources\PeriodoAcademicoResource;
use App\Models\PeriodoAcademico;
use Illuminate\Support\Facades\DB;
use Illuminate\Http\Request;

class PeriodoAcademicoController extends BaseController
{
    public function indexPorSistema(Request $request)
    {
        return $this->handle(function () use ($request) {
            $this->validateRequest($request->all(), [
                'sistema' => 'required|string|in:modular,semestral',
            ]);

            $mesActual = strtolower(
                \Carbon\Carbon::now()->locale('es')->isoFormat('MMMM')
            );

            $mesesOrden = [
                'enero' => 1,
                'febrero' => 2,
                'marzo' => 3,
                'abril' => 4,
                'mayo' => 5,
                'junio' => 6,
                'julio' => 7,
                'agosto' => 8,
                'septiembre' => 9,
                'octubre' => 10,
                'noviembre' => 11,
                'diciembre' => 12,
            ];

            $numActual = $mesesOrden[$mesActual] ?? 0;

            $periodos = PeriodoAcademico::where('sistema', $request->sistema)
                ->where('estado', true)
                ->get()
                ->filter(function ($periodo) use ($mesActual, $numActual, $mesesOrden) {

                    $mesRaw = $periodo->getRawOriginal('mes');

                    // Sin rango → mes exacto (modular, verano, invierno)
                    if (!str_contains($mesRaw, '_')) {
                        return $mesRaw === $mesActual;
                    }

                    // Con rango → verificar si mes actual está dentro
                    [$inicio, $fin] = explode('_', $mesRaw);

                    $numInicio = $mesesOrden[$inicio] ?? 0;
                    $numFin = $mesesOrden[$fin] ?? 0;

                    // Rango normal: febrero → julio
                    if ($numInicio <= $numFin) {
                        return $numActual >= $numInicio && $numActual <= $numFin;
                    }

                    // Rango que cruza año: agosto → enero
                    return $numActual >= $numInicio || $numActual <= $numFin;
                })
                ->values();

            return $this->collection(PeriodoAcademicoResource::collection($periodos));
        });
    }

}