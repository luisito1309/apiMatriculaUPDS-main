import { useState } from "react";
import SearchInput from "../../../components/common/forms/SearchInput";
import Loader from "../../../components/common/ui/Loader";
import Typography from "../../../components/common/ui/Typography";
import { useTheme } from "../../../context/ThemeContext";
import EnabledCourseCard from "../components/EnabledCourseCard";
import ModalCrearMateriaOfertada from "../components/ModalCrearMateriaOfertada";
import { useMateriaHabilitada } from "../hooks/useMateriaHabilitada";
import ButtonNuevo from "../../../components/common/ui/ButtonNuevo";

const ListarMateriaHabilitada = () => {
    const {
        materias,
        pagination,
        loading,
        error,
        handleFiltroChange,
        goToPage,
        refetch,
    } = useMateriaHabilitada();

    const { neonColors } = useTheme();
    const [modalVisible, setModalVisible] = useState(false);

    const handleSearch = (value) => {
        clearTimeout(window.searchTimeout);
        window.searchTimeout = setTimeout(
            () => handleFiltroChange("search", value),
            400,
        );
    };

    if (loading)
        return <Loader theme={{ background: "rgba(255,255,255,0.05)" }} />;
    if (error) return <p style={{ color: "#ef4444" }}>{error}</p>;

    return (
        <main>
            {/* Header */}
            <div style={styles.headerRow}>
                <Typography
                    variant="h1"
                    style={{
                        borderLeft: "10px solid #00e5ff",
                        paddingLeft: "10px",
                    }}
                >
                    Materias Habilitadas
                </Typography>

                <ButtonNuevo 
                    onClick={() => setModalVisible(true)}
                >
                    + Nueva materia
                </ButtonNuevo>
            </div>

            {/* Search */}
            <div style={styles.searchContainer}>
                <SearchInput
                    placeholder="Buscar materia..."
                    onSearch={handleSearch}
                    size="lg"
                    showButton={false}
                />
            </div>

            {/* Grid */}
            <div style={styles.grid}>
                {materias.map((item, index) => (
                    <EnabledCourseCard
                        key={item.id}
                        title={item.nombreMateria}
                        turn={item.turnoMateria}
                        code={item.codigoMateria}
                        dateRange={`${item.fechaInicioMateria} - ${item.fechaFinMateria}`}
                        capacity={item.capacidadMateria}
                        enrolledCount={item.totalEstudiantes}
                        estudiantes={item.estudiantes}
                        color={neonColors[index % neonColors.length]}
                        isActive={item.estado === "activa"}
                        onRefetch={refetch}
                    />
                ))}
            </div>

            {/* Pagination */}
            {pagination.lastPage > 1 && (
                <div style={styles.paginationContainer}>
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

            {/* Modal */}
            <ModalCrearMateriaOfertada
                visible={modalVisible}
                onClose={() => setModalVisible(false)}
                onCreated={refetch} // refresca la lista al crear
            />
        </main>
    );
};

const styles = {
    
    headerRow: {
        display: "flex",
        justifyContent: "space-between",
        alignItems: "center",
        marginBottom: "2vh",
    }, 
    grid: {
        display: "grid",
        gridTemplateColumns: "repeat(auto-fill, minmax(250px, 1fr))",
        gap: "15px",
    },
    searchContainer: {
        marginBottom: "3vh", 
    },
    paginationContainer: {
        display: "flex",
        justifyContent: "center",
        alignItems: "center",
        marginTop: "40px",
        gap: "20px",
    },
    pageInfo: { color: "white", fontSize: "14px", fontWeight: "bold" },
    pageBtn: {
        background: "rgba(0, 229, 255, 0.1)",
        border: "1px solid #00e5ff",
        color: "#00e5ff",
        padding: "8px 20px",
        borderRadius: "8px",
        cursor: "pointer",
        boxShadow: "0 0 10px rgba(0, 229, 255, 0.2)",
    },
    pageBtnDisabled: {
        background: "rgba(255, 255, 255, 0.05)",
        border: "1px solid #4b5563",
        color: "#4b5563",
        padding: "8px 20px",
        borderRadius: "8px",
        cursor: "not-allowed",
    },
};

export default ListarMateriaHabilitada;
