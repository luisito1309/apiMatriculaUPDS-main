import { Button } from "../../../components/common/ui";

export default function CarreraTable({ carreras, onEdit, onDelete, loading }) {
    if (loading) return <p>Cargando...</p>;

    return (
        <table className="w-full">
            <thead>
                <tr>
                    <th>Nombre</th>
                    <th>Facultad</th>
                    <th>Estado</th>
                    <th>Acciones</th>
                </tr>
            </thead>
            <tbody>
                {carreras.map((c) => (
                    <tr key={c.idCarrera}>
                        <td>{c.nombreCarrera}</td>
                        <td>{c.facultad?.nombreFacultad ?? "-"}</td>
                        <td>{c.estado ? "Activo" : "Inactivo"}</td>
                        <td>
                            <Button onClick={() => onEdit(c.idCarrera)}>
                                Editar
                            </Button>
                            <Button onClick={() => onDelete(c.idCarrera)}>
                                Eliminar
                            </Button>
                        </td>
                    </tr>
                ))}
            </tbody>
        </table>
    );
}
