<?php

namespace App\Http\Controllers\Api;

use App\Http\Resources\MateriaSimpleResource;
use App\Http\Resources\MateriaResource;
use App\Models\Materia;
use Illuminate\Support\Facades\DB;
use Illuminate\Http\Request;

class MateriaController extends BaseController
{

    public function indexMateria(request $request)
    {
        return $this->handle(function () use ($request) {
            $materias = Materia::where('estado', true)
                ->when(
                    $request->search,
                    fn($q) =>
                    $q->where('nombreMateria', 'like', '%' . $request->search . '%')
                )
                ->select('id', 'nombreMateria')
                ->get();

            return $this->collection(MateriaSimpleResource::collection($materias));
        });
    }

}