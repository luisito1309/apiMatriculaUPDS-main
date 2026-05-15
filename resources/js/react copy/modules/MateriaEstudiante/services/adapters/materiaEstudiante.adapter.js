const adaptDocente = (docente) => ({
    id: docente.id,
    idUsuario: docente.idUsuario,
    usuario: docente.usuarioDocente,
    nombreCompleto: docente.nombreCompleto ?? "Sin nombre",
    correo: docente.correo ?? "Sin correo",
    tipo: docente.tipo,
    fechaInicio: docente.fechaInicio,
    fechaFin: docente.fechaFin,
});

const adaptMateriaEstudiante = (item) => ({
    id: item.idInscipcionMateria,
    idMateria: item.idMateria,
    nombreMateria: item.nombreMateria,
    codigoMateria: item.codigoMateria,
    turno: item.turno,
    fechaInicio: item.fechaInicio,
    fechaFin: item.fechaFin,
    puntajeObtenido: item.puntajeObtenido,
    estadoInscripcion: item.estadoInscripcion,
    estadoInscripcionRaw: item.estadoInscripcionRaw,
    // 👇 viene como array raro: [ [ {...} ] ]
    docentes: item.docentes?.flat().map(adaptDocente) ?? [],
});

export const adaptMateriaEstudianteList = (items = []) =>
    items.map(adaptMateriaEstudiante);