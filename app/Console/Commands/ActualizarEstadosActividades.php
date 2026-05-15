<?php

namespace App\Console\Commands;

use App\Enums\Actividades\EstadoActividad;
use App\Models\Actividad;
use Illuminate\Console\Command;

class ActualizarEstadosActividades extends Command
{
    protected $signature = 'actividades:actualizar-estados';
    protected $description = 'Cambia estados de actividades según fechas';

    public function handle(): int
    {
        $ahora = now();

        // PROGRAMADA → EN_CURSO
        Actividad::where('estadoActividad', EstadoActividad::PROGRAMADA)
            ->where('fechaHoraInicio', '<=', $ahora)
            ->where('fechaHoraFin', '>', $ahora)
            ->get()
            ->each(fn($a) => $a->update(['estadoActividad' => EstadoActividad::EN_CURSO]));

        // EN_CURSO → FINALIZADA
        Actividad::where('estadoActividad', EstadoActividad::EN_CURSO)
            ->where('fechaHoraFin', '<=', $ahora)
            ->get()
            ->each(fn($a) => $a->update(['estadoActividad' => EstadoActividad::FINALIZADA]));

        // PROGRAMADA → FINALIZADA (vencida sin iniciar)
        Actividad::where('estadoActividad', EstadoActividad::PROGRAMADA)
            ->where('fechaHoraFin', '<=', $ahora)
            ->update(['estadoActividad' => EstadoActividad::FINALIZADA]);

        $this->info('Estados actualizados ✅');
        return Command::SUCCESS;
    }
}