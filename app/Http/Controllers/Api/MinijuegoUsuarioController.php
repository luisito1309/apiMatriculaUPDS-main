<?php

namespace App\Http\Controllers\Api;

use Illuminate\Http\Request;
use App\Http\Controllers\Api\BaseController;
use App\Http\Resources\Minijuego\MinijuegoUsuarioResource;
use App\Services\Minijuego\MinijuegoUsuarioService;

class MinijuegoUsuarioController extends BaseController
{
    public function __construct(protected MinijuegoUsuarioService $service)
    {
    }

    public function store(Request $request)
    {
        return $this->handle(function () use ($request) {

            $data = $this->validateRequest($request->all(), [
                'idActividad' => 'required|integer|exists:actividades,id',
                'puntaje' => 'required|integer|min:0',
                'isCompletado' => 'required|boolean',
                'fechaHoraInicio' => 'required|date',
            ]);

            $resultado = $this->service->guardarResultado($data, auth()->id());

            return $this->stored(
                new MinijuegoUsuarioResource($resultado),
                'Resultado del minijuego guardado correctamente'
            );
        });
    }
}