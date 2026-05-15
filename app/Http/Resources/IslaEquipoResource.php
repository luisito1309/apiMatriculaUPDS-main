<?php

namespace App\Http\Resources;

class IslaEquipoResource extends BaseResource
{
    public function toArray($request): array
    {
        $jugadorPartidas = $this->whenLoaded('jugadorPartida', fn () => $this->jugadorPartida);

        return [
            'id' => $this->entero($this->id),
            'nombreEquipo' => $this->nombreEquipo,
            'codigoEquipo' => $this->codigoEquipo,
            'estado' => $this->enum($this->estado),
            'vidaEquipo' => $this->entero($this->vidaEquipo),

            'grupo' => $this->whenLoaded('grupo', fn () => [
                'idGrupo' => $this->entero($this->grupo->id),
                'numeroGrupo' => $this->entero($this->grupo->numeroGrupo),
                'posicionX' => $this->flotante($this->grupo->posicionX, 3),
                'posicionY' => $this->flotante($this->grupo->posicionY, 3),
            ]),

            'isla' => $this->whenLoaded('isla', fn () => $this->isla ? [
                'idIsla' => $this->entero($this->isla->id),
                'nombreIsla' => $this->isla->nombreIsla,
                'codigoIsla' => $this->isla->codigoIsla,
            ] : null),
            'participantes' => $this->whenLoaded('jugadorPartida', fn () => [
                'lideres' => $jugadorPartidas->where('rolJugador', 'lider')->values()
                ->map(fn ($jugador) => [
                    'id' => $jugador->actividadEstudiante?->estudiante?->id,
                    'usuario' => $jugador->actividadEstudiante?->estudiante?->usuario,
                    'nombreCompleto' => $jugador->actividadEstudiante?->estudiante?->nombreCompleto,
                    // ✅ cartas del líder
                    'cartas' => $jugador->jugadorCarta->map(fn ($jc) => [
                        'id' => $jc->carta?->id,
                        'nombreCarta' => $jc->carta?->nombreCarta,
                        'codigoCarta' => $jc->carta?->codigoCarta,
                    ]),
                ]),
            ]),
        ];
    }
}
