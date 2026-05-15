// ─────────────────────────────────────────────────────────────────────────────
// ADAPT CREAR ACTIVIDAD
// Transforma el shape del form → shape del backend
// Detecta si hay archivos → devuelve FormData o JSON plano
// ─────────────────────────────────────────────────────────────────────────────

export const adaptCrearActividadPayload = (formPayload) => {
    const preguntas = _adaptPreguntas(formPayload.preguntas ?? []);
    const tieneArchivos = preguntas.some(
        (p) => p.medioPregunta?.file instanceof File,
    );

    const body = {
        nombreActividad: formPayload.nombreActividad,
        descripcion: formPayload.descripcion || null,
        tiempoMinutos: Number(formPayload.tiempoMinutos),
        intentoMaximo: Number(formPayload.intentoMaximo),
        puntajeActividad: Number(formPayload.puntajeActividad),
        estadoActividad: formPayload.estadoActividad,
        idTipoActividad: Number(formPayload.idTipoActividad),
        idMateriaOfertada: formPayload.idMateriaOfertada ?? null,
        idMinijuego: formPayload.idMinijuego ?? null,
        fechaHoraInicio: formPayload.fechaHoraInicio || null,
        fechaHoraFin: formPayload.fechaHoraFin || null,
        preguntasAleatorias: Boolean(formPayload.preguntasAleatorias),
        respuestasAleatorias: Boolean(formPayload.respuestasAleatorias),
        preguntas,
    };

    return tieneArchivos ? _toFormData(body) : body;
};

// ─────────────────────────────────────────────────────────────────────────────
// PRIVADOS
// ─────────────────────────────────────────────────────────────────────────────
function _adaptPreguntas(preguntas) {
    return preguntas.map((p) => ({
        tipoPregunta: p.tipo,
        enunciado: p.enunciado,
        puntaje: Number(p.puntaje),
        medioPregunta: p.medioPregunta ?? null,
        // ✅ Solo tomar respuestaTexto para preguntas abiertas
        respuestaTexto:
            p.tipo === "abierta" ? (p.respuestaTexto ?? null) : null,
        opciones: _adaptOpciones(p),
    }));
}
function _adaptOpciones(pregunta) {
    if (pregunta.tipo === "verdadero_falso") {
        return [
            {
                textoOpcion: "Verdadero",
                esCorrecta: pregunta.respuestaCorrecta === "verdadero",
            },
            {
                textoOpcion: "Falso",
                esCorrecta: pregunta.respuestaCorrecta === "falso",
            },
        ];
    }

    if (pregunta.tipo === "opcion_multiple") {
        return (pregunta.opciones ?? [])
            .filter((o) => o.texto.trim() !== "")
            .map((o) => ({
                textoOpcion: o.texto,
                esCorrecta: Boolean(o.esCorrecta),
            }));
    }
    // ← emparejar3D (sin guion bajo)
    if (pregunta.tipo === "emparejar3D") {
        const pines = pregunta.medioPregunta?.pines ?? [];
        return pines.flatMap((pin) =>
            (pin.opciones ?? [])
                .filter((o) => o.texto?.trim() !== "")
                .map((o) => ({
                    textoOpcion: o.texto,
                    esCorrecta: Boolean(o.esCorrecta),
                    idPin: pin.id,
                })),
        );
    }
    // abierta — sin opciones
    return [];
}

function _toFormData(body) {
    const fd = new FormData();

    // ── Campos raíz ──
    const raiz = [
        "nombreActividad",
        "descripcion",
        "tiempoMinutos",
        "intentoMaximo",
        "puntajeActividad",
        "estadoActividad",
        "idTipoActividad",
        "idMateriaOfertada",
        "idMinijuego",
        "fechaHoraInicio",
        "fechaHoraFin",
        "preguntasAleatorias",
        "respuestasAleatorias",
    ];

    raiz.forEach((key) => {
        if (body[key] === null || body[key] === undefined) return;
        if (typeof body[key] === "boolean") {
            fd.append(key, body[key] ? "1" : "0");
        } else {
            fd.append(key, body[key]);
        }
    });

    // ── Preguntas ──
    body.preguntas.forEach((p, i) => {
        fd.append(`preguntas[${i}][tipoPregunta]`, p.tipoPregunta);
        fd.append(`preguntas[${i}][enunciado]`, p.enunciado ?? "");
        fd.append(`preguntas[${i}][puntaje]`, p.puntaje);

        if (p.respuestaTexto != null) {
            fd.append(`preguntas[${i}][respuestaTexto]`, p.respuestaTexto);
        }

        // Archivo (imagen o modelo 3D)
        if (p.medioPregunta?.file instanceof File) {
            fd.append(`preguntas[${i}][medioPregunta]`, p.medioPregunta.file);
        }

        // Pines del modelo 3D (emparejar3D)
        if (p.medioPregunta?.pines?.length > 0) {
            fd.append(
                `preguntas[${i}][pines]`,
                JSON.stringify(p.medioPregunta.pines),
            );
        }

        // Opciones
        p.opciones.forEach((o, j) => {
            fd.append(
                `preguntas[${i}][opciones][${j}][textoOpcion]`,
                o.textoOpcion,
            );
            fd.append(
                `preguntas[${i}][opciones][${j}][esCorrecta]`,
                o.esCorrecta ? "1" : "0",
            );

            if (o.idPin !== undefined && o.idPin !== null) {
                fd.append(`preguntas[${i}][opciones][${j}][idPin]`, o.idPin);
            }
        });
    });

    return fd;
}
