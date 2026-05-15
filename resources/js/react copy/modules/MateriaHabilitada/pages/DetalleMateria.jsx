import { useRef } from "react";
import { useNavigate, useParams } from "react-router-dom";
import SearchInput from "../../../components/common/forms/SearchInput";
import Loader from "../../../components/common/ui/Loader";
import { useTheme } from "../../../context/ThemeContext";
import { useActividadesByMateria } from "../../ActividadesGlobales/hooks/useActividadesByMateria";
import ActivityCard from "../components/ActivityCard";

export default function DetalleMateria() {
    const { code } = useParams();
    const navigate = useNavigate();
    const { neonColors } = useTheme();
    const searchTimeoutRef = useRef(null);

    const {
        materia,
        actividades,
        pagination,
        loading,
        error,
        handleFiltroChange,
        goToPage,
    } = useActividadesByMateria(code);

    const handleSearch = (value) => {
        clearTimeout(searchTimeoutRef.current);
        searchTimeoutRef.current = setTimeout(() => {
            handleFiltroChange("search", value.trim());
        }, 400);
    };

    if (loading)
        return <Loader theme={{ background: "rgba(255,255,255,0.05)" }} />;
    if (error) return <div style={styles.statusMsg}>{error}</div>;
    if (!materia)
        return <div style={styles.statusMsg}>No se encontró la materia</div>;

    return (
        <div style={styles.container}>
            {/* Header */}
            <div style={styles.headerBanner}>
                <h1 style={styles.titleText}>
                    {materia.nombreMateria} - Turno {materia.turnoMateria}
                </h1>
                <button
                    style={styles.createBtn}
                    onClick={() =>
                        navigate(`/Nueva-Actividad-Materia/${materia.id}/${code}`)
                    }
                >
                   Nueva Actividad
                </button>
            </div>

            {/* Buscador */}
            <div style={styles.searchContainer}>
                <SearchInput
                    placeholder="Buscar actividad..."
                    onSearch={handleSearch}
                    size="lg"
                    showButton={false}
                />
            </div>

            {/* Actividades */}
            {actividades.length > 0 ? (
                <div style={styles.activitiesGrid}>
                    {actividades.map((item, index) => (
                        <ActivityCard
                            key={item.codigoActividad}
                            actividad={item}
                            color={neonColors[index % neonColors.length]}
                        />
                    ))}
                </div>
            ) : (
                <div style={styles.emptyContainer}>
                    <p style={styles.emptyText}>
                        No hay actividades para esta materia aún.
                    </p>
                </div>
            )}

            {/* Paginación */}
            {pagination.lastPage > 1 && (
                <div style={styles.pagination}>
                    <button
                        disabled={pagination.currentPage === 1}
                        onClick={() => goToPage(pagination.currentPage - 1)}
                        style={
                            pagination.currentPage === 1
                                ? styles.pageBtnDisabled
                                : styles.pageBtn
                        }
                    >
                        Anterior
                    </button>
                    <span style={styles.pageInfo}>
                        Página {pagination.currentPage} de {pagination.lastPage}
                    </span>
                    <button
                        disabled={
                            pagination.currentPage === pagination.lastPage
                        }
                        onClick={() => goToPage(pagination.currentPage + 1)}
                        style={
                            pagination.currentPage === pagination.lastPage
                                ? styles.pageBtnDisabled
                                : styles.pageBtn
                        }
                    >
                        Siguiente
                    </button>
                </div>
            )}
        </div>
    );
}

const styles = {
    container: { padding: "2vh" },
    statusMsg: {
        color: "white",
        textAlign: "center",
        padding: "100px",
        fontSize: "20px",
    },
    headerBanner: {
        borderRadius: "12px",
        padding: "5px 10px",
        display: "flex",
        justifyContent: "space-between",
        alignItems: "center",
        boxShadow: "0 4px 15px rgba(0,0,0,0.3)",
        marginBottom: "15px",
    },
    titleText: {
        color: "white",
        fontSize: "25px",
        margin: 0,
        fontWeight: "bold",
    },
    createBtn: {
        backgroundColor: "white",
        color: "#1e3a8a",
        border: "none",
        padding: "10px 20px",
        borderRadius: "8px",
        fontWeight: "bold",
        cursor: "pointer",
        display: "flex",
        alignItems: "center",
        gap: "8px",
    },
    btnIcon: { color: "#f59e0b" },
    searchContainer: { marginBottom: "20px" },
    activitiesGrid: {
        display: "grid",
        gridTemplateColumns: "repeat(auto-fill, minmax(250px, 1fr))",
        gap: "20px",
    },
    emptyContainer: {
        border: "1px dashed rgba(255,255,255,0.2)",
        borderRadius: "16px",
        padding: "80px 20px",
        backgroundColor: "rgba(255,255,255,0.02)",
        textAlign: "center",
    },
    emptyText: { color: "#94a3b8", fontSize: "16px" },
    pagination: {
        marginTop: "30px",
        display: "flex",
        gap: "10px",
        justifyContent: "center",
        alignItems: "center",
    },
    pageInfo: { color: "white", fontSize: "14px", fontWeight: "bold" },
    pageBtn: {
        background: "rgba(0,229,255,0.1)",
        border: "1px solid #00e5ff",
        color: "#00e5ff",
        padding: "8px 20px",
        borderRadius: "8px",
        cursor: "pointer",
    },
    pageBtnDisabled: {
        background: "rgba(255,255,255,0.05)",
        border: "1px solid #4b5563",
        color: "#4b5563",
        padding: "8px 20px",
        borderRadius: "8px",
        cursor: "not-allowed",
    },
    createBtn: {
        background: "rgba(0,229,255,0.1)",
        border: "1px solid #00e5ff",
        color: "#00e5ff",
        padding: "1vh 1vh",
        borderRadius: "10px",
        cursor: "pointer",
        fontWeight: 700,
        fontSize: "1.2rem",
        boxShadow: "0 0 12px rgba(0,229,255,0.2)",
        margin: "2vh",
    },
};
