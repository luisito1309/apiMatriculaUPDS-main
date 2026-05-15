<?php

namespace App\Exports;

use App\Models\ActividadEstudiante;
use Illuminate\Support\Carbon;
use Maatwebsite\Excel\Concerns\WithMultipleSheets;
use Maatwebsite\Excel\Concerns\FromCollection;
use Maatwebsite\Excel\Concerns\WithHeadings;
use Maatwebsite\Excel\Concerns\WithTitle;
use Maatwebsite\Excel\Concerns\WithStyles;
use Maatwebsite\Excel\Concerns\WithCharts;
use Maatwebsite\Excel\Concerns\ShouldAutoSize;
use PhpOffice\PhpSpreadsheet\Worksheet\Worksheet;
use PhpOffice\PhpSpreadsheet\Style\Alignment;
use PhpOffice\PhpSpreadsheet\Style\Border;
use PhpOffice\PhpSpreadsheet\Style\Fill;
use PhpOffice\PhpSpreadsheet\Chart\Chart;
use PhpOffice\PhpSpreadsheet\Chart\DataSeries;
use PhpOffice\PhpSpreadsheet\Chart\DataSeriesValues;
use PhpOffice\PhpSpreadsheet\Chart\Legend;
use PhpOffice\PhpSpreadsheet\Chart\PlotArea;
use PhpOffice\PhpSpreadsheet\Chart\Title;

class ActividadResultadosExport implements WithMultipleSheets
{
    protected $idActividad;

    public function __construct($idActividad)
    {
        $this->idActividad = $idActividad;
    }

    public function sheets(): array
    {
        return [
            new ResultadosDataSheet($this->idActividad),
            new ResultadosChartSheet($this->idActividad),
        ];
    }
}

class ResultadosDataSheet implements FromCollection, WithHeadings, WithTitle, WithStyles, ShouldAutoSize
{
    protected $idActividad;

    public function __construct($idActividad)
    {
        $this->idActividad = $idActividad;
    }

    public function collection()
    {
        // ORDENAMIENTO PRO: Puntaje DESC, luego tiempo ASC
        return ActividadEstudiante::with('estudiante')
            ->where('idActividad', $this->idActividad)
            ->withSum(['respuesta as totalPuntaje' => fn($q) => $q->where('esCorrecta', 1)], 'puntaje')
            // Ordenar por puntaje y luego por la diferencia de tiempo (menor tiempo primero)
            ->orderBy('totalPuntaje', 'desc')
            ->orderByRaw('TIMESTAMPDIFF(SECOND, fechaHoraInicio, fechaHoraFinEntrega) ASC')
            ->get()
            ->map(function ($item, $index) {
                $inicio = $item->fechaHoraInicio ? Carbon::parse($item->fechaHoraInicio) : null;
                $fin = $item->fechaHoraFinEntrega ? Carbon::parse($item->fechaHoraFinEntrega) : null;
                $duracionStr = 'N/A';

                if ($inicio && $fin) {
                    $segundos = $inicio->diffInSeconds($fin);
                    $h = floor($segundos / 3600);
                    $m = floor(($segundos % 3600) / 60);
                    $s = $segundos % 60;
                    $duracionStr = ($h > 0) ? sprintf('%02d:%02d:%02d', $h, $m, $s) : sprintf('%02d:%02d', $m, $s);
                }

                return [
                    'pos' => $index + 1,
                    'nombre' => $item->estudiante->nombreCompleto ?? ($item->estudiante->usuario ?? 'N/A'),
                    'pts' => (float) ($item->totalPuntaje ?? 0),
                    'tiempo' => $duracionStr,
                ];
            });
    }

    public function headings(): array
    {
        return ['POS', 'ESTUDIANTE', 'PUNTAJE', 'TIEMPO TOTAL'];
    }
    public function title(): string
    {
        return 'Resultados';
    }

    public function styles(Worksheet $sheet)
    {
        return [
            // Estilo para el encabezado (Fila 1)
            1 => [
                'font' => ['bold' => true, 'color' => ['rgb' => 'FFFFFF'], 'size' => 12],
                'fill' => ['fillType' => Fill::FILL_SOLID, 'startColor' => ['rgb' => '1E293B']],
                'alignment' => ['horizontal' => Alignment::HORIZONTAL_CENTER],
            ],
            // Bordes para toda la tabla
            'A1:D' . ($sheet->getHighestRow()) => [
                'borders' => ['allBorders' => ['borderStyle' => Border::BORDER_THIN, 'color' => ['rgb' => 'CBD5E1']]],
                'alignment' => ['vertical' => Alignment::VERTICAL_CENTER],
            ],
        ];
    }
}

class ResultadosChartSheet implements WithCharts, WithTitle
{
    protected $idActividad;
    public function __construct($idActividad)
    {
        $this->idActividad = $idActividad;
    }

    public function charts()
    {
        $count = ActividadEstudiante::where('idActividad', $this->idActividad)->count();
        if ($count === 0)
            return [];
        $max = min($count, 20);

        $labels = [new DataSeriesValues(DataSeriesValues::DATASERIES_TYPE_STRING, 'Resultados!$B$2:$B$' . ($max + 1), null, $max)];
        $values = [new DataSeriesValues(DataSeriesValues::DATASERIES_TYPE_NUMBER, 'Resultados!$C$2:$C$' . ($max + 1), null, $max)];

        $series = new DataSeries(DataSeries::TYPE_BARCHART, DataSeries::GROUPING_STANDARD, range(0, count($values) - 1), [], $labels, $values);
        $chart = new Chart('chart1', new Title('Puntajes por Estudiante (Top ' . $max . ')'), new Legend(Legend::POSITION_RIGHT, null, false), new PlotArea(null, [$series]));
        $chart->setTopLeftPosition('A1')->setBottomRightPosition('P30');
        return $chart;
    }

    public function title(): string
    {
        return 'Grafico de Resultados';
    }
}
