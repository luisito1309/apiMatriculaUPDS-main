import { useState } from "react";
import { useNavigate } from "react-router-dom";


import ActivityCard from "../../components/ActivityCardEstudiante";

import { useTheme } from "../../../../context/ThemeContext";
import { useActividadesSinMateria } from "../../hooks/useActividadesSinMateria";

import SearchInput from "../../../../components/common/forms/SearchInput";
import Loader from "../../../../components/common/ui/Loader";
import Typography from "../../../../components/common/ui/Typography";
 

const ListarActividadesGlobalesEstudiante = () => {

    const {
        actividades,
        pagination,
        loading,
        error,
        handleFiltroChange,
        goToPage,
        refetch
    } = useActividadesSinMateria(); const { neonColors } = useTheme();

    const [search, setSearch] = useState("");
    const navigate = useNavigate();

    const handleSearch = (value) => {
        setSearch(value);

        clearTimeout(window.searchTimeout);

        window.searchTimeout = setTimeout(() => {
            handleFiltroChange("search", value);
        }, 400);
    };


    if (loading) return <Loader theme={{ background: "rgba(255,255,255,0.05)" }} />;

    return (
        //<div style={styles.container}>
        <main>

            {/* HEADER */}
            <div style={styles.header}>
                <Typography
                    variant="h1"
                    style={{ borderLeft: "10px solid #00e5ff", paddingLeft: "15px" }}
                >
                    Actividades Globales
                </Typography>

                 
            </div>

            {/* BUSCADOR */}
            <div style={styles.searchContainer}>
                <SearchInput
                    placeholder="Buscar actividad..."
                    onSearch={handleSearch}
                    size="lg"
                    showButton={false}
                />
            </div>

            {/* GRID */}
            <div style={styles.grid}>
                {actividades.map((item, index) => (
                    <ActivityCard
                        key={item.id}
                        actividad={item}
                        codigoActividad={item.codigoActividad}
                        color={neonColors[index % neonColors.length]}
                    />
                ))}
            </div>

            {/* PAGINACIÓN */}
            {pagination && pagination.lastPage > 1 && (
                <div style={styles.pagination}>
                    <button
                        disabled={pagination.currentPage === 1}
                        onClick={() => goToPage(pagination.currentPage - 1)}
                    >
                        Anterior
                    </button>

                    <span>
                        Página {pagination.currentPage} de {pagination.lastPage}
                    </span>

                    <button
                        disabled={pagination.currentPage === pagination.lastPage}
                        onClick={() => goToPage(pagination.currentPage + 1)}
                    >
                        Siguiente
                    </button>
                </div>
            )}
        </main>

    );
};


const styles = {
    header: {
        display: "flex",
        justifyContent: "space-between",
        alignItems: "center",
        marginBottom: "20px",
    },

    createButton: {
        display: "flex",
        alignItems: "center",
        background: "#5fafb9",
        color: "#000",
        border: "none",
        padding: "10px 18px",
        borderRadius: "8px",
        fontWeight: "bold",
        cursor: "pointer",
        transition: "0.2s",
    },

    grid: {
        display: "grid",
        gridTemplateColumns: "repeat(auto-fill, minmax(250px, 1fr))",
        gap: "20px",
    },

    searchContainer: {
        marginBottom: "20px",
    },

    pagination: {
        marginTop: "20px",
        display: "flex",
        gap: "10px",
        justifyContent: "center",
        color: "white",
    },
};


export default ListarActividadesGlobalesEstudiante;