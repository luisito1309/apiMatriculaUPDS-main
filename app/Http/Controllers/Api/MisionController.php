<?php

namespace App\Http\Controllers\Api;

use App\Models\Mision;
use Illuminate\Http\Request;

class MisionController extends BaseController
{
    /**
     * Listar todas las misiones.
     */
    public function index(Request $request)
    {
        return $this->handle(function () use ($request) {
            $query = Mision::orderBy('created_at', 'desc');

            if ($request->has('search')) {
                $query->where('nombreMision', 'like', '%' . $request->search . '%');
            }

            $paginator = $query->paginate($request->get('per_page', 10));

            return $this->paginated($paginator, 'Misiones obtenidas correctamente');
        });
    }

    /**
     * Crear una nueva misión.
     */
    public function store(Request $request)
    {
        return $this->handle(function () use ($request) {
            $data = $this->validateRequest($request->all(), [
                'nombreMision' => 'required|string|max:255',
            ]);

            $mision = Mision::create($data);

            return $this->stored($mision, 'Misión creada correctamente');
        });
    }

    /**
     * Eliminar una misión.
     */
    public function destroy($id)
    {
        return $this->handle(function () use ($id) {
            $mision = Mision::findOrFail($id);
            $mision->delete();

            return $this->deleted('Misión eliminada correctamente');
        });
    }
}
