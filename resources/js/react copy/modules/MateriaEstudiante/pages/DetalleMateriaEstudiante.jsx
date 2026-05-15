import { useRef } from "react";
import { useNavigate, useParams } from "react-router-dom";
//import { getMateriaByCodigo } from '../services/courseService';
import Loader from "../../../components/common/ui/Loader";
import ActividadCardEstudiante from "../components/ActividadCardEstudiante";

//import { useActivitiesByMateria } from "../hooks/useActivitiesByMateria";
import { BookOpen, Clock, Trophy } from "lucide-react";
import SearchInput from "../../../components/common/forms/SearchInput";
import { useTheme } from "../../../context/ThemeContext";

import { useActividadesByMateria } from "../../ActividadesGlobales/hooks/useActividadesByMateria";

export default function DetalleMateriaEstudiante() {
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
            {/* Header / Banner Estudiante */}

            <div style={styles.containerBanner}>
                <p style={styles.overTitle}>DETALLE DE MATERIA</p>
                <div style={styles.headerBanner}>
                    <div>
                        <h1 style={styles.titleText}>
                            {materia.nombreMateria}
                        </h1>
                        <div style={styles.subInfo}>
                            <span style={styles.badge}>
                                <Clock size={14} /> {materia.turnoMateria}
                            </span>
                            {/* <span style={styles.badge}><Users size={14} /> Docente: {docente}</span> */}
                        </div>
                    </div>
                    {/* Score Widget */}
                    <div style={styles.scoreWidget}>
                        <Trophy size={"8vh"} style={styles.trophyIcon} />
                        <div style={styles.scoreText}>
                            <span style={styles.scoreValue}>
                                {materia.puntajeObtenidoEstudiante} pts
                            </span>
                        </div>
                    </div>
                </div>
            </div>

            {/* Buscador de Actividades */}
            <div style={styles.searchContainer}>
                <div style={styles.sectionTitle}>
                    <BookOpen size={20} color="#00e5ff" />
                    <h2 style={styles.sectionText}>Actividades Disponibles</h2>
                </div>
                <SearchInput
                    placeholder="Buscar actividad en esta materia..."
                    onSearch={handleSearch}
                    size="lg"
                    showButton={false}
                />
            </div>

            {/* Grid de Actividades */}
            <div
                style={{
                    opacity: loading ? 0.5 : 1,
                    pointerEvents: loading ? "none" : "auto",
                }}
            >
                {actividades.length > 0 ? (
                    <div style={styles.activitiesGrid}>
                        {actividades.map((item, index) => (
                            <ActividadCardEstudiante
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
            </div>

            {loading && (
                <Loader theme={{ background: "rgba(255,255,255,0.05)" }} />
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
    container: {  
    },
    statusMsg: {
        color: "white",
        textAlign: "center",
        padding: "100px",
        fontSize: "20px",
    },
    containerBanner: {
        padding: "2vh 2vh",
        background: "rgba(33, 72, 163, 0.6)",
        borderRadius: "12px",
        //boxShadow: "0 4px 15px rgba(0,0,0,0.3)",
          marginBottom: "2vh",
    },
    headerBanner: {
        display: "flex",
        justifyContent: "space-between",
        alignItems: "center",      
    },
    overTitle: {
        color: "#93c5fd",
        fontSize: "2vh",
        fontWeight: "bold",
        textTransform: "uppercase",
        letterSpacing: "2px",
        margin: "0 0 5px 0",
    },

    titleText: {
        color: "white",
        fontSize: "3.5vh",
        margin: 0,
        fontWeight: "800",
        lineHeight: "1.1",
    },
    subInfo: {
        display: "flex",
        marginTop: "0.5vh",
    },
    badge: {
        background: "rgba(255,255,255,0.15)",
        padding: "4px 12px",
        borderRadius: "20px",
        fontSize: "13px",
        color: "white",
        display: "flex",
        alignItems: "center",
        gap: "5px",
        backdropFilter: "blur(5px)",
    },
    scoreWidget: {
        background: "rgba(15, 23, 42, 0.6)",
        padding: "1vh",
        borderRadius: "16px",
        display: "flex",
        alignItems: "center",
        with:"auto",
        gap: "8px",
        border: "1px solid rgba(255,255,255,0.1)",
        boxShadow: "0 4px 15px rgba(0,0,0,0.2)",
    },
    trophyIcon: {
        color: "#f59e0b",
        filter: "drop-shadow(0 0 10px #f59e0b88)",
    },
    scoreText: {
        display: "flex",
        flexDirection: "column",
    },
    scoreLabel: {
        fontSize: "11px",
        color: "#94a3b8",
        textTransform: "uppercase",
        fontWeight: "bold",
    },
    scoreValue: {
        fontSize: "3.5vh",
        color: "#f59e0b",
        fontWeight: "800", 
    },
    searchContainer: {
        marginBottom: "24px",
        display: "flex",
        flexDirection: "column",
        gap: "15px",
    },
    sectionTitle: {
        display: "flex",
        alignItems: "center",
        gap: "10px",
    },
    sectionText: {
        margin: 0,
        color: "white",
        fontSize: "20px",
        fontWeight: "bold",
    },
    activitiesGrid: {
        display: "grid",
        gridTemplateColumns: "repeat(auto-fill, minmax(250px, 1fr))",
        gap: "20px",
    },
    emptyContainer: {
        border: "2px dashed rgba(255, 255, 255, 0.1)",
        borderRadius: "16px",
        padding: "80px 20px",
        backgroundColor: "rgba(255, 255, 255, 0.02)",
    },
    emptyState: {
        textAlign: "center",
    },
    emptyText: {
        color: "#64748b",
        fontSize: "16px",
        fontWeight: "500",
    },
    pagination: {
        marginTop: "40px",
        display: "flex",
        gap: "15px",
        justifyContent: "center",
        alignItems: "center",
        color: "white",
    },
    pageBtn: {
        background: "rgba(59, 130, 246, 0.1)",
        border: "1px solid #3b82f6",
        color: "#3b82f6",
        padding: "8px 20px",
        borderRadius: "8px",
        cursor: "pointer",
        fontWeight: "bold",
        transition: "all 0.3s",
    },
    pageInfo: {
        fontSize: "14px",
        fontWeight: "600",
        color: "#94a3b8",
    },
    emptyContainer: {
        border: "1px dashed rgba(255,255,255,0.2)",
        borderRadius: "16px",
        padding: "80px 20px",
        backgroundColor: "rgba(255,255,255,0.02)",
        textAlign: "center",
    },
};
