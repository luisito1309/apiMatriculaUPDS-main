import { useState } from "react";
import { backupService } from "../services/backup.service";

export const useBackupActions = () => {
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);

    const run = async (operation) => {
        setLoading(true);
        setError(null);
        try {
            return await operation();
        } catch (err) {
            const code = err.response?.data?.code;
            const msg = err.response?.data?.message ?? "Error en la operación";
            setError({ code, message: msg, data: err.response?.data?.data });
            throw err;
        } finally {
            setLoading(false);
        }
    };

   return {
       loading,
       error,
       clearError: () => setError(null),
       generarTablas: () => run(() => backupService.generarTablas()),
       generarDatos: () => run(() => backupService.generarDatos()),
       generarMensual: (mes) => run(() => backupService.generarMensual(mes)),
       generarRango: (rango) => run(() => backupService.generarRango(rango)),
       restaurar: (payload) => run(() => backupService.restaurar(payload)),
       descargar: (payload) => run(() => backupService.descargar(payload)),
   };
};
