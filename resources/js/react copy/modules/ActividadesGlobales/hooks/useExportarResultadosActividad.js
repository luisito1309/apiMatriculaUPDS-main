import { useState } from "react";
import { exportarResultadosActividad } from "../services/actividad.service";
import { adaptExportFilename } from "../adapters/export.adapter";

export const useExportarResultadosActividad = () => {
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);

    const descargarExcel = async (codigoActividad) => {
        setLoading(true);
        setError(null);

        try {
            const blob = await exportarResultadosActividad(codigoActividad);

            const fileName = adaptExportFilename(codigoActividad);

            // Crear URL del archivo
            const url = window.URL.createObjectURL(new Blob([blob]));

            const link = document.createElement("a");
            link.href = url;
            link.setAttribute("download", fileName);

            document.body.appendChild(link);
            link.click();

            link.remove();
            window.URL.revokeObjectURL(url);
        } catch (err) {
            const msg =
                err?.response?.data?.message ??
                err.message ??
                "Error al exportar resultados";

            setError(msg);
        } finally {
            setLoading(false);
        }
    };

    return {
        descargarExcel,
        loading,
        error,
    };
};