// actividad.adapter.js

export const adaptOpcion = (opcion) => ({
    id: opcion.idOpcion,
    texto: opcion.textoOpcion,
    esCorrecta: opcion.esCorrecta,
});

export const adaptPregunta = (pregunta) => ({
    id: pregunta.idPregunta,
    tipo: pregunta.tipoPregunta,
    enunciado: pregunta.enunciado,
    puntaje: pregunta.puntaje,
    respuestaTexto: pregunta.respuestaTexto,
    opciones: pregunta.opciones?.map(adaptOpcion) || [],
});

const adaptarTipo = (item) => ({
    id: item.idTipoActividad,
    nombreTipoActividad: item.nombreTipoActividad,
});

export const adaptActividad = (item) => ({
    id: item.idActividad,
    nombreActividad: item.nombreActividad,
    descripcion: item.descripcion,
    tiempoMinutos: item.tiempoMinutos,
    intentoMaximo: item.intentoMaximo,
    puntajeActividad: item.puntajeActividad,
    estado: item.estadoTexto,
    actividadRealizada: item.actividadRealizada,
    fechaHoraInicio: item.fechaHoraInicio,
    fechaHoraFin: item.fechaHoraFin,
    codigoActividad: item.codigoActividad,
    preguntasAleatorias: item.preguntasAleatorias,
    respuestasAleatorias: item.respuestasAleatorias,
    tipoActividad: item.tipoActividad ? adaptarTipo(item.tipoActividad) : null,
    preguntas: item.preguntas?.map(adaptPregunta) || [],
    totalPreguntas: item.totalPreguntas,
    totalParticipantes: item.totalParticipantes,
});

export const adaptActividadList = (items) => items.map(adaptActividad);

export const adaptMateriaHabilitadaInfo = (materia) => ({
    id: materia.idMateriaOfertada,
    nombreMateria: materia.nombreMateria,
    turnoMateria: materia.turno,
    puntajeObtenidoEstudiante: materia.puntajeObtenidoEstudiante,
});

export const adaptTipoActividad = (item) => ({
    id: item.id ?? item.idTipoActividad,
    nombreTipoActividad: item.nombreTipoActividad,
    descripcionTipoActividad: item.descripcion ?? null,
    estadoTipoActividad: item.estado ?? true,
});

export const adaptTipoActividadList = (items) => items.map(adaptTipoActividad);
