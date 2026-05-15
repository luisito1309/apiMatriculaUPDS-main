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

const adaptEstudiante = (estudiante) => ({
    idInscripcionMateria: estudiante.idInscripcionMateria,
    id: estudiante.idUsuario,
    usuario: estudiante.usuarioEstudiante,
    nombreCompleto: estudiante.nombreCompleto ?? "Sin nombre",
    puntajeObtenido: estudiante.puntajeObtenido,
    estado: estudiante.estado,
    estadoRaw: estudiante.estadoRaw,
});

// recibe UN item, devuelve UN objeto adaptado
const adaptMateriaHabilitada = (item) => ({
    id: item.idMateriaOfertada,
    idMateria: item.idMateria,
    nombreMateria: item.nombreMateria,
    codigoMateria: item.codigoMateriaOfertada,
    turnoMateria: item.turno,
    fechaInicioMateria: item.fechaInicio,
    fechaFinMateria: item.fechaFin,
    capacidadMateria: item.capacidad,
    estadoMateria: item.estadoTexto,
    totalEstudiantes: item.totalEstudiantes,
    estudiantes: item.estudiantes?.flat().map(adaptEstudiante) ?? [],
    docentes: item.docentes?.flat().map(adaptDocente) ?? [],
});

// recibe el ARRAY, mapea cada item individualmente
export const adaptMateriaHabilitadaList = (items) =>
    items.map(adaptMateriaHabilitada);  // ← .map() aquí, no dentro de adaptMateriaHabilitada