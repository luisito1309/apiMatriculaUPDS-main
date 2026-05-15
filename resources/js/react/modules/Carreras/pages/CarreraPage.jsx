import { useNavigate } from "react-router-dom";
import { SearchInput } from "../../../components/common/forms";
import { DataTable } from "../../../components/common/table";
import {
    ButtonEditar,
    ButtonEliminar,
    ButtonNuevo,
    Typography,
} from "../../../components/common/ui";
import { useCarreraForm } from "../hooks/useCarreraForm";
import { useCarreras } from "../hooks/useCarreras";

export default function CarreraPage() {
    const navigate = useNavigate();
    const {
        items: carreras,
        pagination,
        filters,
        setFilters,
        loading,
        refetch,
    } = useCarreras({ page: 1 });
    const { destroy, loading: deleting } = useCarreraForm();

    const handleDelete = async (id) => {
        if (!confirm("¿Eliminar esta carrera?")) return;
        await destroy(id);
        refetch();
    };
    const handleSearch = (value) => {
        clearTimeout(window.searchTimeout);
        window.searchTimeout = setTimeout(
            () => handleFiltroChange("search", value),
            400,
        );
    };
    // 🧱 Definición de columnas
    const columns = [
        {
            key: "nombreCarrera",
            label: "Nombre",
        },
        {
            key: "facultad",
            label: "Facultad",
            render: (row) => row.facultad?.nombreFacultad ?? "-",
        },
        {
            key: "descripcion",
            label: "Descripción",
            render: (row) => row.descripcion ?? "-",
        },
        {
            key: "estado",
            label: "Estado",
            render: (row) => (
                <span
                    className={`px-2 py-1 rounded text-xs ${
                        row.estado
                            ? "bg-green-100 text-green-700"
                            : "bg-red-100 text-red-700"
                    }`}
                >
                    {row.estado ? "Activo" : "Inactivo"}
                </span>
            ),
        },
    ];
    // 🎬 Acciones por fila
    const renderActions = (row) => (
        <div style={styles.Acciones}>
            <ButtonEditar
                permission="update.carreras"
                onClick={() => navigate(`/carreras/${row.idCarrera}/editar`)}
            ></ButtonEditar>
            <ButtonEliminar
                permission="destroy.carreras"
                onClick={() => handleDelete(row.idCarrera)}
            >
                Eliminar
            </ButtonEliminar>
        </div>
    );

    return (
        <div style={styles.container}>
            {/* Header */}
            <div style={styles.headerRow}>
                <Typography
                    variant="h1"
                    style={{
                        borderLeft: "10px solid #00e5ff",
                        paddingLeft: "10px",
                    }}
                >
                    Carreras
                </Typography>
                <ButtonNuevo
                    permission="store.carreras"
                    onClick={() => navigate("/nueva-carrera")}
                >
                    Nueva Carrera
                </ButtonNuevo>
            </div>

            <div style={styles.searchContainer}>
                <SearchInput
                    placeholder="Buscar carrera..."
                    onSearch={handleSearch}
                    size="lg"
                    showButton={false}
                />
            </div>
            <div style={styles.grid}>
                <DataTable
                    columns={columns}
                    data={carreras}
                    actions={renderActions}
                    pagination={pagination}
                    onPageChange={(page) => setFilters({ ...filters, page })}
                    loading={loading || deleting}
                    rowKey="idCarrera"
                    emptyMessage="No hay carreras registradas"
                />
            </div>
        </div>
    );
}
const styles = {
    container: { padding: "2vh" },
    headerRow: {
        display: "flex",
        justifyContent: "space-between",
        alignItems: "center",
        marginBottom: "2vh",
    },
    searchContainer: {
        marginBottom: "3vh",
    },
    grid: {
        display: "grid",
        alignItems: "center",
    }, 
    Acciones: {
        display: "flex",
        gap: "10px",
    },
};


