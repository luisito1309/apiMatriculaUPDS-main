<?php

namespace App\Http\Resources;

class EquipoResource extends BaseResource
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
                'lideres' => EquipoParticipanteResource::collection(
                    $jugadorPartidas->where('rolJugador', 'lider')->values()
                ),
                'jugadores' => EquipoParticipanteResource::collection(
                    $jugadorPartidas->where('rolJugador', 'jugador')->values()
                ),
            ]),

            'totalLideres' => $this->whenLoaded(
                'jugadorPartida',
                fn () => $jugadorPartidas->where('rolJugador', 'lider')->count()
            ),
            'totalJugadores' => $this->whenLoaded(
                'jugadorPartida',
                fn () => $jugadorPartidas->where('rolJugador', 'jugador')->count()
            ),
        ];
    }
}
