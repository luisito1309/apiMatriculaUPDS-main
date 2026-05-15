export const adaptEquipo = (equipo) => ({
    id: equipo.id,
    nombre: equipo.nombreEquipo,
    codigo: equipo.codigoEquipo,
    vida: equipo.vidaEquipo ?? 0,
    grupo: equipo.grupo
        ? {
              id: equipo.grupo.idGrupo,
              numero: equipo.grupo.numeroGrupo,
              x: Number(equipo.grupo.posicionX),
              y: Number(equipo.grupo.posicionY),
          }
        : null,

    isla: equipo.isla
        ? {
              id: equipo.isla.idIsla,
              nombre: equipo.isla.nombreIsla,
              url: equipo.isla.urlIsla,
          }
        : null,

    lideres: equipo.participantes?.lideres || [],
    jugadores: equipo.participantes?.jugadores || [],

    totalJugadores: equipo.totalJugadores,
    totalLideres: equipo.totalLideres,
});