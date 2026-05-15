export const adaptMinijuego = (item) => ({
    id: item.id ?? item.idTipoActividad,
    nombreMinijuego: item.nombreMinijuego, 
    estadoMinijuego: item.estado ?? true,
});
export const adaptMinijuegoList = (items) =>
    items.map(adaptMinijuego);