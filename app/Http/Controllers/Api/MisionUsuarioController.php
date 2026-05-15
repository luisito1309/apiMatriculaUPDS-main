<?php

namespace App\Http\Controllers\Api;

use App\Models\MisionUsuario;
use Illuminate\Http\Request;

class MisionUsuarioController extends BaseController
{
    /**
     * Listar misiones de usuarios con filtros.
     */
    public function index(Request $request)
    {
        return $this->handle(function () use ($request) {
            $query = MisionUsuario::with(['mision', 'estudiante'])
                ->filter([
                    'idMision'      => $request->idMision,
                    'idUsuario'  => $request->idUsuario,
                    'nombreMision'  => $request->search,
                    'estado'        => $request->estado,
                ])
                ->orderBy('created_at', 'desc');

            $paginator = $query->paginate($request->get('per_page', 10));

            return $this->paginated($paginator, 'Misiones de usuarios obtenidas correctamente');
        });
    }

    /**
     * Guardar una nueva relación de misión y usuario.
     */
    public function store(Request $request)
    {
        return $this->handle(function () use ($request) {
            $data = $this->validateRequest($request->all(), [
                'idMision'      => 'required|exists:misiones,id',
                'idUsuario'  => 'required|exists:users,id',
                'estado'        => 'required|in:realizado,no realizado',
            ]);

            // Comprobar si ya existe para actualizar o simplemente crear uno nuevo
            $misionUsuario = MisionUsuario::updateOrCreate(
                ['idMision' => $data['idMision'], 'idUsuario' => $data['idUsuario']],
                ['estado' => $data['estado']]
            );

            return $this->stored($misionUsuario, 'Progreso de misión registrado correctamente');
        });
    }

    /**
     * Eliminar la relación de misión y usuario.
     * Como es una tabla con llave compuesta, requerimos ambos IDs.
     */
    public function destroy(Request $request)
    {
        return $this->handle(function () use ($request) {
            $data = $this->validateRequest($request->all(), [
                'idMision'      => 'required|exists:misiones,id',
                'idUsuario'  => 'required|exists:users,id',
            ]);

            $misionUsuario = MisionUsuario::where('idMision', $data['idMision'])
                ->where('idUsuario', $data['idUsuario'])
                ->firstOrFail();

            $misionUsuario->delete();

            return $this->deleted('Registro de misión eliminado');
        });
    }
}
