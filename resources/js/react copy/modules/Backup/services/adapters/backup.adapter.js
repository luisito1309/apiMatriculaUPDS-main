export const backupAdapter = {
    toModel: (data) => ({
        nombre: data.nombre,
        tipo: data.tipo,
        tamaño: data.tamaño,
        tamañoBytes: data.tamañoBytes,
        fechaCreacion: data.fechaCreacion,
        timestamp: data.timestamp,
    }),

    toCollection: (items) =>
        Array.isArray(items) ? items.map(backupAdapter.toModel) : [],
};
