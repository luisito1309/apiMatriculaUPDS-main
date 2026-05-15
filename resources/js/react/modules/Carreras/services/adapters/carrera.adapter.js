const toModel = (item) => ({
    idCarrera: item.idCarrera,
    idFacultad: item.idFacultad,
    nombreCarrera: item.nombreCarrera,
    descripcion: item.descripcion,
    estado: item.estado,

    // Relación (si viene cargada)
    facultad: item.facultad ?? null,
});

const toPayload = (form) => ({
    idFacultad: Number(form.idFacultad),
    nombreCarrera: form.nombreCarrera?.trim(),
    descripcion: form.descripcion?.trim() ?? null,
    estado: Boolean(form.estado),
});

const toCollection = (items = []) => items.map(toModel);

export const carreraAdapter = { toModel, toCollection, toPayload };
