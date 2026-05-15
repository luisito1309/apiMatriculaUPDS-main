// modules/QuizClasico/services/adapters/quizClasicoAdapter.js
// quizClasicoAdapter.js - verifica que esté este campo
export const adaptQuizClasico = (data) => ({
    idActividad: data.idActividad,
    codigoActividad: data.codigoActividad,
    nombreActividad: data.nombreActividad,
    descripcion: data.descripcion,
    tiempoMinutos: data.tiempoMinutos,
    intentoMaximo: data.intentoMaximo,
    intentosUsados: data.intentosUsados,
    intentosRestantes: data.intentosRestantes,
    agotoIntentos: data.agotoIntentos, // ← este campo
    puntajeActividad: data.puntajeActividad,
    totalPreguntas: data.totalPreguntas ?? 0,
    preguntas: (data.preguntas || []).map(adaptPregunta), 
    enCurso: data.enCurso ?? false,
    idParticipacionEnCurso: data.idParticipacionEnCurso ?? null,
    ultimoResultado: data.ultimoResultado
        ? adaptUltimoResultado(data.ultimoResultado)
        : null,
    historialIntentos: (data.historialIntentos || []).map(
        adaptIntentoHistorial,
    ), // ← NUEVO
    enCurso: data.enCurso ?? false,
    idParticipacionEnCurso: data.idParticipacionEnCurso ?? null,
});

const adaptIntentoHistorial = (i) => ({
    numeroIntento: i.numeroIntento,
    puntaje: i.puntaje,
    puntajeMaximo: i.puntajeMaximo,
    fechaEntrega: i.fechaEntrega,
    estadoProceso: i.estadoProceso,
});

const adaptPregunta = (p) => {
    // Para emparejar3D: distribuir opciones a sus pines por idPin
    const opcionesPorPin = {};
    if (p.tipoPregunta === "Emparejar 3d" || p.tipoPregunta === "emparejar3D") {
        (p.opciones || []).forEach((o) => {
            const key = String(o.idPin);
            if (!opcionesPorPin[key]) opcionesPorPin[key] = [];
            opcionesPorPin[key].push({
                id: o.idOpcion,
                texto: o.textoOpcion,
                esCorrecta: o.esCorrecta,
            });
        });
    }

    // Construir pines con sus opciones inyectadas
    const pinesAdaptados = (p.medioPregunta?.pines ?? []).map((pin) => ({
        id: String(pin.id),
        etiqueta: pin.etiqueta,
        posicion: pin.posicion,
        opciones: opcionesPorPin[String(pin.id)] ?? [],
    }));

    return {
        idPregunta: p.idPregunta,
        enunciado: p.enunciado,
        tipoPregunta: p.tipoPregunta,
        puntaje: p.puntaje,
        orden: p.orden,
        medioPregunta: p.medioPregunta
            ? { ...p.medioPregunta, pines: pinesAdaptados }
            : null,
        opciones: (p.opciones || []).map((o) => ({
            idOpcion: o.idOpcion,
            textoOpcion: o.textoOpcion,
        })),
    };
};

const adaptUltimoResultado = (r) => ({
    puntajeActividad: r.puntajeActividad,
    puntajeMaximo: r.puntajeMaximo,
    fechaEntrega: r.fechaEntrega,
    numeroIntento: r.numeroIntento,
    respuestas: (r.respuestas || []).map((res) => ({
        enunciado: res.enunciado,
        respuestaDada: res.respuestaDada,
        esCorrecta: res.esCorrecta,
        puntaje: res.puntaje,
    })),
});
