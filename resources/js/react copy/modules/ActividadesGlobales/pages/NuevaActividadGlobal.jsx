import { useParams } from 'react-router-dom';
import ActividadComponent from '../components/NuevaActividad/ActividadComponent';

export default function NuevaActividadGlobal() {
  const { code } = useParams();
  const { idMateriaOfertada, codigoMateria } = useParams();
  return (
    <div style={{ padding: '1vh', minHeight: '100vh' }}>
      <ActividadComponent
        idMateriaOfertada={idMateriaOfertada ? Number(idMateriaOfertada) : null}
        codigoMateria={codigoMateria ?? null}
      />
    </div>
  );
}