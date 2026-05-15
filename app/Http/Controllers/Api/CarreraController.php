<?php

namespace App\Http\Controllers\Api;

use App\Http\Resources\CarreraResource;
use App\Models\Carrera;
use Illuminate\Http\Request;

class CarreraController extends BaseController
{
    public function indexCarrera(Request $request)
    {
        return $this->handle(function () use ($request) {
            $perPage = $request->input('per_page', 10);

            $carreras = Carrera::with('facultad')
                ->filter($request->all())
                ->orderBy('nombreCarrera')
                ->paginate($perPage);

            return $this->paginated($carreras, CarreraResource::class);
        });
    }

    public function showCarrera($id)
    {
        return $this->handle(function () use ($id) {
            $carrera = Carrera::with('facultad')->findOrFail($id);
            return $this->item(new CarreraResource($carrera));
        });
    }

    public function storeCarrera(Request $request)
    {
        return $this->handle(function () use ($request) {
            $data = $this->validateRequest($request->all(), [
                'idFacultad' => 'required|integer|exists:facultades,idFacultad',
                'nombreCarrera' => 'required|string|max:150|unique:carreras,nombreCarrera',
                'descripcion' => 'nullable|string',
                'estado' => 'boolean',
            ]);

            $carrera = Carrera::create($data);
            $carrera->load('facultad');

            return $this->stored(new CarreraResource($carrera));
        });
    }

    public function updateCarrera(Request $request, $id)
    {
        return $this->handle(function () use ($request, $id) {
            $carrera = Carrera::findOrFail($id);

            $data = $this->validateRequest($request->all(), [
                'idFacultad' => 'required|integer|exists:facultades,idFacultad',
                'nombreCarrera' => 'required|string|max:150|unique:carreras,nombreCarrera,' . $id . ',idCarrera',
                'descripcion' => 'nullable|string',
                'estado' => 'boolean',
            ]);

            $carrera->update($data);
            $carrera->load('facultad');

            return $this->updated(new CarreraResource($carrera));
        });
    }

    public function destroy($id)
    {
        return $this->handle(function () use ($id) {
            $carrera = Carrera::findOrFail($id);
            $carrera->delete();
            return $this->deleted();
        });
    }
}
