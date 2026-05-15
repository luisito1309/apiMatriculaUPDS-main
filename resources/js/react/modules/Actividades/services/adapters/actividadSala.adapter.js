export const adaptEntradaSala = (data) => ({
    accion: data.accion,          // iniciar_quiz | esperar
    tipo: data.tipo,              // ranking | grupal | otros
    canal: data.canal,            // channel realtime
    idActividad: data.idActividad,
    equipo: data.equipo
        ? {
            id: data.equipo.id,
            nombre: data.equipo.nombreEquipo,
            codigo: data.equipo.codigoEquipo,
        }
        : null,
});