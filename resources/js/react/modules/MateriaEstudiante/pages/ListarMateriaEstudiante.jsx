import React, { useState } from "react";
import MateriaCardEstudiante from "../components/MateriaCardEstudiante";
import { useTheme } from "../../../context/ThemeContext";
import SearchInput from "../../../components/common/forms/SearchInput";
import Typography from "../../../components/common/ui/Typography";
import Loader from "../../../components/common/ui/Loader";
import { useMateriaEstudiantes } from "../hooks/useMateriaEstudiantes";

const ListarMateriaEstudiante = () => {
    const {
        items,
        pagination,
        loading,
        error,
        handleFiltroChange,
        goToPage,
        refetch,
    } = useMateriaEstudiantes();
    const { neonColors } = useTheme();

    const [search, setSearch] = useState("");

    const handleSearch = (value) => {
        handleFiltroChange("search", value);

        clearTimeout(window.searchTimeout);

        window.searchTimeout = setTimeout(() => {
            refetch(1);
        }, 400);
    };

    if (loading)
        return <Loader theme={{ background: "rgba(255,255,255,0.05)" }} />;
    if (error)
        return <div style={{ color: "red", padding: "20px" }}>{error}</div>;

    return (
        //<div style={styles.container}>
        <main>
            <Typography
                variant="h1"
                style={{
                    borderLeft: "10px solid #00e5ff",
                    paddingLeft: "15px",
                }}
            >
                Mis Materias
            </Typography>
            <div style={styles.searchContainer}>
                <SearchInput
                    placeholder="Buscar materia..."
                    onSearch={handleSearch}
                    size="lg"
                    showButton={false}
                />
            </div>

            <div style={styles.grid}>
                {items.map((item, index) => (
                    <MateriaCardEstudiante
                        key={item.id}
                        title={item.nombreMateria}
                        code={item.codigoMateria}
                        schedule={item.turno}
                        dateRange={`${item.fechaInicio} - ${item.fechaFin}`}
                        points={item.puntajeObtenido}
                        docente={item.docentes?.[0]?.usuario ?? "Sin docente"}
                        color={neonColors[index % neonColors.length]}
                        isActive={true}
                        estadoInscripcion={item.estadoInscripcionRaw}
                    />
                ))}
            </div>

            {pagination && pagination.lastPage > 1 && (
                <div style={styles.paginationContainer}>
                    <button
                        disabled={pagination.currentPage === 1}
                        onClick={() => refresh(pagination.currentPage)}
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
                        onClick={() => refresh(pagination.currentPage + 1)}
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
        </main>
    );
};

const styles = {
    container: { padding: "20px", maxWidth: "1400px", margin: "0 auto" },
    title: {
        color: "white",
        fontSize: "24px",
        marginBottom: "30px",
        borderLeft: "4px solid #00e5ff",
        paddingLeft: "15px",
    },
    grid: {
        display: "grid",
        gridTemplateColumns: "repeat(auto-fill, minmax(250px, 1fr))",
        gap: "20px",
    },
    searchContainer: { marginBottom: "20px" },

    paginationContainer: {
        display: "flex",
        justifyContent: "center",
        alignItems: "center",
        marginTop: "40px",
        gap: "15px",
    },
    pageInfo: { color: "white", fontSize: "14px", fontWeight: "bold" },
    pageBtn: {
        background: "rgba(168, 85, 247, 0.1)",
        border: "1px solid #a855f7",
        color: "#a855f7",
        padding: "8px 16px",
        borderRadius: "8px",
        cursor: "pointer",
        transition: "all 0.3s ease",
        fontWeight: "600",
    },
    pageBtnDisabled: {
        background: "rgba(255, 255, 255, 0.05)",
        border: "1px solid #374151",
        color: "#374151",
        padding: "8px 16px",
        borderRadius: "8px",
        cursor: "not-allowed",
    },
};

export default ListarMateriaEstudiante;
