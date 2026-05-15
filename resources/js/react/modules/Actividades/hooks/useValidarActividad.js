export const validarActividad = (formData, preguntas) => {
    const errores = [];
    const tipoActividad = formData.idTipoActividad;

    if (tipoActividad == 4 && preguntas.length > 0) {
        errores.push("Un minijuego no debe tener preguntas");
        return errores;
    }

    if (tipoActividad != 4 && preguntas.length === 0) {
        errores.push("La actividad tipo quiz debe tener preguntas");
        return errores;
    }

    preguntas.forEach((pregunta, index) => {
        const tipo = pregunta.tipo;

        if (tipo === "abierta") {
            const respuestaTexto = (pregunta.respuestaTexto || "").trim();
            if (respuestaTexto === "") {
                errores.push(
                    `Pregunta ${index + 1}: La respuesta es obligatoria`,
                );
            }
            return;
        }

        const opciones = pregunta.opciones || [];
        const correctas = opciones
            .filter((o) => o.esCorrecta)
            .map((o) => (o.texto || "").trim());

        if (tipo === "opcion_multiple") {
            if (correctas.length === 0) {
                errores.push(
                    `Pregunta ${index + 1}: Debe haber al menos una opción correcta`,
                );
            }
            if (opciones.length < 2) {
                errores.push(
                    `Pregunta ${index + 1}: Debe haber al menos 2 opciones`,
                );
            }
        }

        if (tipo === "verdadero_falso") {
            const respuesta = (pregunta.respuestaCorrecta || "").trim();
            if (respuesta !== "verdadero" && respuesta !== "falso") {
                errores.push(
                    `Pregunta ${index + 1}: Debe seleccionar Verdadero o Falso`,
                );
            }
        }
    });

    return errores;
};
