<?php

namespace App\Http\Requests;

use Illuminate\Contracts\Validation\ValidationRule;
use Illuminate\Foundation\Http\FormRequest;

class StoreActividadRequest extends FormRequest
{
    /**
     * Determine if the user is authorized to make this request.
     */
    public function authorize(): bool
    {
        return true;
    }

    /**
     * Get the validation rules that apply to the request.
     *
     * @return array<string, ValidationRule|array<mixed>|string>
     */
    public function rules(): array
    {
        return [
            // ACTIVIDADES
            'nombreActividad' => 'required|string|max:255',
            'descripcion' => 'nullable|string',
            'tiempoMinutos' => 'required|integer|min:1',
            'intentoMaximo' => 'required|integer|min:1',
            'puntajeActividad' => 'required|numeric|min:0|max:100',
            'estadoActividad' => 'required|in:borrador,programada,en_curso,finalizada,cancelada',
            'fechaHoraInicio' => 'nullable|date',
            'fechaHoraFin' => 'nullable|date|after_or_equal:fechaHoraInicio',
            'preguntasAleatorias' => 'required|boolean',
            'respuestasAleatorias' => 'required|boolean',

            'idTipoActividad' => 'required|exists:tipo_actividades,id',
            'idMateriaOfertada' => 'nullable|exists:materia_ofertadas,id',
            'idMinijuego' => 'nullable|exists:minijuegos,id',

            // PREGUNTAS
            'preguntas' => 'nullable|array',
            'preguntas.*.tipoPregunta' => 'required|in:opcion_multiple,verdadero_falso,abierta,emparejar,emparejar3D',
            'preguntas.*.enunciado' => 'required|string',
            'preguntas.*.puntaje' => 'required|integer|min:1',
            'preguntas.*.respuestaTexto' => 'nullable|string',
            // OPCIONES
            'preguntas.*.opciones' => 'nullable|array',
            'preguntas.*.opciones.*.textoOpcion' => 'required|string',
            'preguntas.*.opciones.*.esCorrecta' => 'required|boolean',
            'preguntas.*.opciones.*.idPin' => 'nullable|string', // ← nuevo
            'preguntas.*.pines' => 'nullable|string',  // ← JSON string
        ];
    }

    public function withValidator($validator)
    {
        $validator->after(function ($validator) {

            $tipoActividad = $this->idTipoActividad;
            $preguntas = $this->preguntas ?? [];

            // 🔥 MiniJuego = 4
            if ($tipoActividad == 4 && !empty($preguntas)) {
                $validator->errors()->add('preguntas', 'Un minijuego no debe tener preguntas');
                return;
            }

            if ($tipoActividad != 4 && empty($preguntas)) {
                $validator->errors()->add('preguntas', 'La actividad tipo quiz debe tener preguntas');
                return;
            }
            foreach ($preguntas as $index => $pregunta) {

                $tipo = $pregunta['tipoPregunta'] ?? null;

                // 🔹 ABIERTA
                if ($tipo === 'abierta') {
                    $respuestaTexto = trim($pregunta['respuestaTexto'] ?? '');
                    if ($respuestaTexto === '') {
                        $validator->errors()->add(
                            "preguntas.$index.respuestaTexto",
                            "La respuestaTexto es obligatoria para preguntas abiertas"
                        );
                    }
                    continue;
                }

                // 🔹 EMPAREJAR 3D
                if ($tipo === 'emparejar3D') {
                    $pinesRaw = $pregunta['pines'] ?? null;
                    $pines = $pinesRaw ? json_decode($pinesRaw, true) : [];

                    if (empty($pines)) {
                        $validator->errors()->add(
                            "preguntas.$index.pines",
                            "Una pregunta emparejar3D debe tener al menos un pin"
                        );
                        continue;
                    }

                    foreach ($pines as $pi => $pin) {
                        $opciones = collect($pin['opciones'] ?? []);
                        $correctas = $opciones->where('esCorrecta', true);

                        if ($opciones->isEmpty()) {
                            $validator->errors()->add(
                                "preguntas.$index.pines.$pi.opciones",
                                "El PIN " . ($pi + 1) . " debe tener al menos una opción"
                            );
                        }

                        if ($correctas->isEmpty()) {
                            $validator->errors()->add(
                                "preguntas.$index.pines.$pi.opciones",
                                "El PIN " . ($pi + 1) . " debe tener una opción correcta"
                            );
                        }
                    }

                    continue;
                }

                // 🔹 OPCIONES (opcion_multiple / verdadero_falso)
                $opciones = collect($pregunta['opciones'] ?? []);
                $correctas = $opciones
                    ->where('esCorrecta', true)
                    ->pluck('textoOpcion')
                    ->map(fn($v) => trim($v))
                    ->values();

                // 🔹 OPCION MULTIPLE
                if ($tipo === 'opcion_multiple') {
                    if ($correctas->isEmpty()) {
                        $validator->errors()->add(
                            "preguntas.$index.opciones",
                            "Debe haber al menos una opción correcta"
                        );
                    }
                    if ($opciones->count() < 2) {
                        $validator->errors()->add(
                            "preguntas.$index.opciones",
                            "Debe haber al menos 2 opciones"
                        );
                    }
                }

                // 🔹 VERDADERO / FALSO
                if ($tipo === 'verdadero_falso') {
                    if ($correctas->count() !== 1) {
                        $validator->errors()->add(
                            "preguntas.$index.opciones",
                            "Debe haber exactamente una opción correcta"
                        );
                    }
                }
            }
             
        });
    }
}
