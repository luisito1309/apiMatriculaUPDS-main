<?php
// App/Services/MedioPreguntaService.php
namespace App\Services;

use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;

class MedioPreguntaService
{
    private const TIPOS_IMAGEN = ['image/jpeg', 'image/png', 'image/webp', 'image/gif'];
    private const TIPOS_MODELO = ['model/gltf-binary', 'model/gltf+json', 'application/octet-stream'];

    public function subir(UploadedFile $archivo, string $carpeta = 'preguntas'): array
    {
        $mime = $archivo->getMimeType();
        $path = $archivo->store($carpeta, 'public');

        return [
            'tipo' => $this->detectarTipo($mime),
            'url' => $path,
            'nombre' => $archivo->getClientOriginalName(),
            'mime' => $mime,
        ];
    }

    public function eliminar(?array $medio): void
    {
        if ($medio && isset($medio['url'])) {
            Storage::disk('public')->delete($medio['url']);
        }
    }

    private function detectarTipo(string $mime): string
    {
        if (in_array($mime, self::TIPOS_IMAGEN))
            return 'imagen';
        if (in_array($mime, self::TIPOS_MODELO))
            return 'modelo3d';
        return 'desconocido';
    }
}