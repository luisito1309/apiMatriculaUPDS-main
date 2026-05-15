export const adaptPeriodos = (data = []) =>
    data.map((p) => ({
        id: p.idPeriodoAcademico,
        nombrePeriodo: p.nombrePeriodo,
        temporada: p.temporada,
    }));

export const adaptMaterias = (data = []) =>
    data.map((m) => ({
        id: m.idMateria,
        nombreMateria: m.nombreMateria,
    }));

export const toCrearMateriaOfertadaPayload = (form) => ({
    idMateria: form.idMateria,
    idPeriodo: form.idPeriodo,
    gestion: form.gestion,
    turno: form.turno,
    fechaInicio: form.fechaInicio,
    fechaFin: form.fechaFin,
    capacidad: Number(form.capacidad),
    estado: form.estado ?? true,
});
