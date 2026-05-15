import React from 'react';
import { useDevice } from '../../../hooks/useDevice';

import desktopImg from '../../../../../../public/image/noAutorizado.png';
import mobileImg from '../../../../../../public/image/noAutorizado.png';

const UnauthorizedPage = () => {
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
    backgroundColor: '#0f172a', // Un tono oscuro que combine con la imagen
    display: 'flex',
    justifyContent: 'center',
    alignItems: 'center',
    overflow: 'hidden',
    margin: 0,
    padding: 0,
  },
  fullscreenImage: {
    maxWidth: '100%',
    maxHeight: '100%',
    objectFit: 'contain', // Mantiene la proporción sin recortar nada
  },
};

export default UnauthorizedPage;