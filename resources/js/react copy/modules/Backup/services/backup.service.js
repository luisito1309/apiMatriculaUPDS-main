import api from "../../../service/apiClient";
import { backupAdapter } from "./adapters/backup.adapter";

const ENDPOINT = "/backup";

export const backupService = {
    // ─── LISTAR ───────────────────────────────────────────────────────
    index: async () => {
        const { data } = await api.get(ENDPOINT);
        return {
            items: backupAdapter.toCollection(data.data),
            pagination: null,
        };
    },

    // ─── GENERAR (descargas como blob) ────────────────────────────────
    generarTablas: async () => {
        const response = await api.get(`${ENDPOINT}/tablas`, {
            responseType: "blob",
        });
        return descargarBlob(response, "backup_tablas.sql");
    },

    generarDatos: async () => {
        const response = await api.get(`${ENDPOINT}/datos`, {
            responseType: "blob",
        });
        return descargarBlob(response, "backup_datos.sql");
    },

    generarMensual: async (mes) => {
        const response = await api.get(`${ENDPOINT}/mes/${mes}`, {
            responseType: "blob",
        });
        return descargarBlob(response, `backup_mensual_${mes}.sql`);
    },

    generarRango: async ({ desde, hasta }) => {
        const response = await api.get(`${ENDPOINT}/rango`, {
            params: { desde, hasta },
            responseType: "blob",
        });
        return descargarBlob(response, `backup_rango_${desde}_${hasta}.sql`);
    },

    // ─── RESTAURAR ────────────────────────────────────────────────────
    restaurar: async ({
        archivo,
        nombreArchivo,
        password,
        claveMaestra,
        forceReplace,
    }) => {
        const formData = new FormData();
        formData.append("password_confirmacion", password);
        if (claveMaestra) formData.append("clave_maestra", claveMaestra);
        if (forceReplace) formData.append("force_replace", "1");
        if (archivo) formData.append("archivo", archivo);
        if (nombreArchivo) formData.append("nombre_archivo", nombreArchivo);

        const { data } = await api.post(`${ENDPOINT}/restaurar`, formData, {
            headers: { "Content-Type": "multipart/form-data" },
        });
        return data;
    },
    // ─── DESCARGAR BACKUP EXISTENTE ───────────────────────────────────────
    descargar: async ({ nombreArchivo, password, claveMaestra }) => {
        const formData = new FormData();
        formData.append("nombre_archivo", nombreArchivo);
        formData.append("password_confirmacion", password);
        if (claveMaestra) formData.append("clave_maestra", claveMaestra);

        const response = await api.post(`${ENDPOINT}/descargar`, formData, {
            headers: { "Content-Type": "multipart/form-data" },
            responseType: "blob",
        });

        // Si el backend devolvió JSON de error camuflado en blob, parsearlo
        const contentType = response.headers["content-type"] || "";
        if (contentType.includes("application/json")) {
            const text = await response.data.text();
            throw {
                response: { data: JSON.parse(text), status: response.status },
            };
        }

        return descargarBlob(response, nombreArchivo);
    }
};

// ─── HELPER PARA DESCARGAR BLOB ───────────────────────────────────────
const descargarBlob = (response, fallbackName) => {
    const disposition = response.headers["content-disposition"] || "";
    const match = disposition.match(/filename="?([^"]+)"?/);
    const filename = match ? match[1] : fallbackName;

    const blob = new Blob([response.data], { type: "application/sql" });
    const url = window.URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    link.remove();
    window.URL.revokeObjectURL(url);

    return { filename };
};

