<?php

namespace App\Http\Resources;

use Carbon\Carbon;
use Illuminate\Http\Resources\Json\JsonResource;

class ListaRankingResource extends BaseResource
{
    public function toArray($request)
    {
        $tiempo = $this->calcularTiempoTotal(
            $this->fechaHoraInicio,
            $this->fechaHoraFinEntrega
        );
        return [

            'estudiante' => [
                'posicion' => $this->posicion,
                ' idParticipacionActividad' => $this->entero($this->id),
                'idUsuario' => optional($this->usuario)->id,
                'usuario' => optional($this->usuario)->usuario,
                'nombreCompleto' => optional($this->usuario)->nombreCompleto,
                'puntajeActividad' => $this->flotante($this->notaActividad, 1),
                'tiempo' => $tiempo,
                'actividad' => [
                    'idActividad' =>  $this->entero($this->idActividad),
                    'nombreActividad' => optional($this->actividad)->nombreActividad,
                ]
            ],



        ];
    }
}
