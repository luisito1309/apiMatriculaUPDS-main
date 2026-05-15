<?php

namespace App\Http\Resources;

class QuizClasicoResource extends BaseResource
{
    protected int $intentosUsados;
    protected int $intentosRestantes;
    protected $ultimaParticipacion;
    protected bool $conPreguntas;
    protected ?int $idParticipacionEnCurso;

    // En el constructor, agrega $todasParticipaciones
    public function __construct(
        $resource,
        int $intentosUsados,
        int $intentosRestantes,
        $ultimaParticipacion = null,
        bool $conPreguntas = false,
        ?int $idParticipacionEnCurso = null,
        $todasParticipaciones = null   // ← NUEVO
    ) {
        parent::__construct($resource);
        $this->intentosUsados = $intentosUsados;
        $this->intentosRestantes = $intentosRestantes;
        $this->ultimaParticipacion = $ultimaParticipacion;
        $this->conPreguntas = $conPreguntas;
        $this->idParticipacionEnCurso = $idParticipacionEnCurso;
        $this->todasParticipaciones = $todasParticipaciones ?? collect();  // ← NUEVO
    }

    public function toArray($request): array
    {
        $agotoIntentos = $this->intentosRestantes <= 0;
        $enCurso = $this->idParticipacionEnCurso !== null;
        $mostrarPreguntas = $this->conPreguntas || $enCurso;

        return [
            'idActividad' => $this->entero($this->id),
            'codigoActividad' => $this->codigoActividad,
            'nombreActividad' => $this->nombreActividad,
            'descripcion' => $this->descripcion ?? '',
            'tiempoMinutos' => $this->entero($this->tiempoMinutos),
            'intentoMaximo' => $this->entero($this->intentoMaximo),
            'puntajeActividad' => $this->entero($this->puntajeActividad),
            'preguntasAleatorias' => $this->boolean($this->preguntasAleatorias),
            'respuestasAleatorias' => $this->boolean($this->respuestasAleatorias),
            'intentosUsados' => $this->intentosUsados,
            'intentosRestantes' => $this->intentosRestantes,
            'agotoIntentos' => $agotoIntentos,
            'enCurso' => $enCurso,                   // ← nuevo
            'idParticipacionEnCurso' => $this->idParticipacionEnCurso, // ← nuevo
            'totalPreguntas' => $this->when(!$mostrarPreguntas, fn() => $this->resource->pregunta->count()),
            'preguntas' => $this->when($mostrarPreguntas, fn() => $this->buildPreguntas()),
            'ultimoResultado' => $this->when($agotoIntentos, fn() => $this->buildUltimoResultado()),
            'historialIntentos' => $this->buildHistorialIntentos(),
        ];
    }
    // ─── PRIVADOS ─────────────────────────────────────────────────────────────

    private function buildPreguntas(): array
    {
        return $this->resource->pregunta->map(fn($pregunta) => [
            'idPregunta' => $pregunta->id,
            'enunciado' => $pregunta->enunciado,
            'tipoPregunta' => $pregunta->tipoPregunta->value ?? $pregunta->tipoPregunta,
            'puntaje' => $pregunta->puntaje,
            'orden' => $pregunta->orden,
            'medioPregunta' => $pregunta->medioPregunta
                ? [
                    'tipo' => $pregunta->medioPregunta['tipo'],
                    'url' => asset('storage/' . $pregunta->medioPregunta['url']),  // ← ya lo tenías
                    'nombre' => $pregunta->medioPregunta['nombre'],
                    'mime' => $pregunta->medioPregunta['mime'],
                    'pines' => $pregunta->medioPregunta['pines'] ?? [],  // ← agregar esto
                ]
                : null,
            'opciones' => $pregunta->opcion->map(fn($o) => [
                'idOpcion' => $o->id,
                'textoOpcion' => $o->textoOpcion,
                'idPin' => $o->idPin,
            ])->values()->toArray(),
        ])->values()->toArray();
    }

    private function buildUltimoResultado(): ?array
    {
        if (!$this->ultimaParticipacion)
            return null;

        return [
            'puntajeActividad' => $this->ultimaParticipacion->puntajeActividad,
            'puntajeMaximo' => $this->puntajeActividad,
            'fechaEntrega' => optional($this->ultimaParticipacion->fechaHoraFinEntrega)->format('d/m/Y H:i'),
            'numeroIntento' => $this->ultimaParticipacion->numeroIntento,
            'respuestas' => $this->ultimaParticipacion->respuestaUsuario->map(fn($r) => [
                'enunciado' => $r->pregunta->enunciado ?? '',
                'respuestaDada' => $r->respuestaTexto,
                'esCorrecta' => $r->esCorrecta,
                'puntaje' => $r->puntaje,
            ])->values()->toArray(),
        ];
    }
    private function buildHistorialIntentos(): array
    {
        return $this->todasParticipaciones
            ->sortBy('numeroIntento')
            ->map(fn($p) => [
                'numeroIntento' => $p->numeroIntento,
                'puntaje' => $p->notaActividad ?? 0,
                'puntajeMaximo' => $this->resource->puntajeActividad,
                'fechaEntrega' => optional($p->fechaHoraFinEntrega)->format('d/m/Y H:i'),
                'estadoProceso' => $p->estadoProceso?->value ?? $p->estadoProceso,
            ])
            ->values()
            ->toArray();
    }
}