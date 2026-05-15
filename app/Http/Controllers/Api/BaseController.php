<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use Illuminate\Http\Exceptions\HttpResponseException;
use Illuminate\Database\Eloquent\ModelNotFoundException;
use Illuminate\Validation\ValidationException;
use Exception;
use Illuminate\Support\Facades\Validator;
use App\Traits\AuthChecks;

class BaseController extends Controller
{
    use AuthChecks;
    /*
    |--------------------------------------------------------------------------
    | RESPUESTAS GENERALES
    |--------------------------------------------------------------------------
    */

    protected function success($message = 'Operación exitosa', $data = null, $code = 200)
    {
        return response()->json([
            'status'    => 'success',
            'code'      => $code,
            'message'   => $message,
            'data'      => $data,
            'timestamp' => now()->toISOString(),
        ], $code);
    }

    protected function error($message = 'Ocurrió un error', $code = 400, $data = null)
    {
        return response()->json([
            'status'    => 'error',
            'code'      => $code,
            'message'   => $message,
            'data'      => $data,
            'timestamp' => now()->toISOString(),
        ], $code);
    }

    /*
    |--------------------------------------------------------------------------
    | RESPUESTAS ESPECÍFICAS
    |--------------------------------------------------------------------------
    */

    protected function responseCreated($message = 'Registro creado', $data = null)
    {
        return $this->success($message, $data, 201);
    }

    protected function responseUpdated($message = 'Registro actualizado', $data = null)
    {
        return $this->success($message, $data, 200);
    }

    protected function responseDeleted($message = 'Registro eliminado')
    {
        return $this->success($message, null, 200);
    }

    protected function responseNotFound($message = 'Recurso no encontrado')
    {
        return $this->error($message, 404);
    }

    protected function responseUnauthorized($message = 'No autorizado')
    {
        return $this->error($message, 401);
    }

    protected function responseForbidden($message = 'Acceso denegado')
    {
        return $this->error($message, 403);
    }


    protected function responseServerError($message = 'Error interno del servidor')
    {
        return $this->error($message, 500);
    }

    /*
    |--------------------------------------------------------------------------
    | MÉTODO TRY-CATCH GLOBAL
    |--------------------------------------------------------------------------
    */

    protected function handle(callable $callback)
    {
        try {
            return $callback();
        } catch (ModelNotFoundException $e) {
            return $this->responseNotFound();
        } catch (HttpResponseException $e) {
            throw $e;
        } catch (Exception $e) {
            return $this->responseServerError($e->getMessage());
        }
    }




    protected function validateRequest(array $data, array $rules, array $messages = [])
    {
        $validator = Validator::make($data, $rules, $messages);

        if ($validator->fails()) {
            throw new ValidationException($validator);
        }

        return $validator->validated();
    }

    /*
    |--------------------------------------------------------------------------
    | RESPUESTA PAGINADA
    |--------------------------------------------------------------------------
    */

    protected function paginated($paginator, $resource, $message = 'Datos obtenidos')
    {

        return $this->success($message, [
            'items' => $resource::collection($paginator->items()),
            'pagination' => [
                // // 🔢 TOTAL DE REGISTROS EN TODA LA BD (sin paginar)
                'total'        => $paginator->total(),
                // 🔢 CANTIDAD DE REGISTROS EN ESTA PÁGINA
                'count'        => $paginator->count(),
                // 📄 CUÁNTOS REGISTROS POR PÁGINA
                'per_page'     => $paginator->perPage(), // 10
                // 📍 PÁGINA ACTUAL
                'current_page' => $paginator->currentPage(),
                // 📚 TOTAL DE PÁGINAS
                'total_pages'  => $paginator->lastPage(),
            ]
        ]);
    }

    /*
    |--------------------------------------------------------------------------
    | RESPUESTA DE LISTA SIMPLE
    |--------------------------------------------------------------------------
    */

    protected function collection($data, $message = 'Lista obtenida')
    {
        return $this->success($message, $data);
    }

    /*
    |--------------------------------------------------------------------------
    | RESPUESTA DE RECURSO ÚNICO
    |--------------------------------------------------------------------------
    */

    protected function item($data, $message = 'Registro obtenido')
    {
        return $this->success($message, $data);
    }

    /*
    |--------------------------------------------------------------------------
    | RESPUESTA PARA GUARDAR
    |--------------------------------------------------------------------------
    */

    protected function stored($data, $message = 'Registro creado correctamente')
    {
        return $this->responseCreated($message, $data);
    }

    /*
    |--------------------------------------------------------------------------
    | RESPUESTA PARA ACTUALIZAR
    |--------------------------------------------------------------------------
    */

    protected function updated($data, $message = 'Registro actualizado correctamente')
    {
        return $this->responseUpdated($message, $data);
    }

    /*
    |--------------------------------------------------------------------------
    | RESPUESTA PARA ELIMINAR
    |--------------------------------------------------------------------------
    */

    protected function deleted($message = 'Registro eliminado correctamente')
    {
        return $this->responseDeleted($message);
    }
}
