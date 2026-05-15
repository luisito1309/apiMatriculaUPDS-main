const toModel = (item) => ({
    idFacultad: item.idFacultad,
    nombreFacultad: item.nombreFacultad,
    estado: item.estado,
});

const toCollection = (items = []) => items.map(toModel);

// No toPayload por ahora (no se crean facultades desde aquí)
export const facultadAdapter = { toModel, toCollection };
