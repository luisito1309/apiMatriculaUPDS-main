// isla.adapter.js
 
const adaptcarta = (item) => ({
    id: item.id,
    nombreCarta: item.nombreCarta,
    codigoCarta: item.codigoCarta,
    tipoCarta: item.tipoCarta,
    costoElixir: item.costoElixir,
    damnificacion: item.damnificacion,
    damnificacionTiempo: item.damnificacionTiempo,
    damnificacionProtegido: item.damnificacionProtegido,
    duracion: item.duracion,
});

export const adaptCartasList = (items) => items.map(adaptcarta);