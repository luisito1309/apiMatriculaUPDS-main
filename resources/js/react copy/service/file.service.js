// resources/js/react/service/file.service.js

export const getImagenUrl = (carpeta, codigo) => {
    return `/image/${carpeta}/${codigo}.png`;
};

// Helpers específicos
export const getImagenIslaUrl = (codigoIsla) => getImagenUrl("islas", codigoIsla);
export const getImagenCartaUrl = (codigoCarta) => getImagenUrl("cartas", codigoCarta);
export const getImagenAuraUrl = () => "/image/auraJugadorLider.png";
export const getImagenCampoUrl = () => "/image/CampoBatallaNuevo.png";