import React from 'react';
import { useDevice } from '../../../hooks/useDevice';

import desktopImg from '../../../../../../public/image/noAutorizado.png';
import mobileImg from '../../../../../../public/image/noAutorizado.png';

const NotFoundPage = () => {
  const { isMobile } = useDevice();
  const backgroundImage = isMobile ? mobileImg : desktopImg;

  return (
    <div style={styles.container}>
      <img
        src={backgroundImage}
        alt="No autorizado"
        style={styles.fullscreenImage}
      />
    </div>
  );
};

const styles = {
  container: {
    width: '100vw',
    height: '100vh',
    // ESTA ES LA CLAVE: Usamos el color verde oscuro exacto de la imagen (aproximadamente #123438)
    backgroundColor: '#123438', 
    display: 'flex',
    justifyContent: 'center',
    alignItems: 'center',
    overflow: 'hidden',
    margin: 0,
    padding: 0,
    position: 'relative',
  },
  fullscreenImage: {
    maxWidth: '100%',
    maxHeight: '100%',
    objectFit: 'contain', // Mantiene la proporción sin recortar
  },
};

export default NotFoundPage;
