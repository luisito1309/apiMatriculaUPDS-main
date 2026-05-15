// isla.adapter.js
 

const adaptIsla = (item) => ({
    id: Number(item.id),
    nombre: item.nombreIsla,
    codigo: item.codigoIsla,
});

export const adaptIslasList = (items) => items.map(adaptIsla);