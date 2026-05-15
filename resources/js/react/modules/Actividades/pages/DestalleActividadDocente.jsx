import { useParams } from "react-router-dom";
import Loader from "../../../components/common/ui/Loader";
import Typography from "../../../components/common/ui/Typography";
import { useDevice } from "../../../hooks/useDevice";

import { useActividadDetalle } from "../../Actividades/hooks/useActividadDetalle";
import { useRankingActividad } from "../../Actividades/hooks/useRankingActividad";

import PodioTop3 from "../../Actividades/components/PodioTop3";
import RankingList from "../../Actividades/components/RankingList";

const DetalleActividadDocente = () => {
    const { codigoActividad } = useParams();
    const { isMobile } = useDevice();

    const { actividad, loading, error } = useActividadDetalle(codigoActividad);

    const { top3,ranking, pagination, loading: loadingRanking, goToPage } = useRankingActividad(codigoActividad);

   

    

    const handlePageChange = (newPage) => {
        goToPage(newPage);
    };

    if (loading || loadingRanking) return <Loader theme={{ background: "rgba(255,255,255,0.05)" }} />;
    console.log("top3:", top3);
    console.log("ranking:", ranking);
    console.log("loadingRanking:", loadingRanking);
    return (
        <main style={{ ...styles.mainContainer, padding: isMobile ? "5px" : "10px" }}>
            <div style={{ ...styles.title, marginTop: isMobile ? "0px" : "-40px" }}>
                <Typography variant={isMobile ? "h4" : "h2"}>{actividad?.nombreActividad}</Typography>
            </div>

            <div style={{ ...styles.infoSection, marginTop: isMobile ? "10px" : "-20px" }}>
                <div style={styles.infoItem}>
                    <strong>Preguntas:</strong>
                    <span>{actividad?.totalPreguntas}</span>
                </div>
                <div style={styles.infoItem}>
                    <strong>Participantes:</strong>
                    <span>{actividad?.totalParticipantes}</span>
                </div>
            </div>
            {/* Renderizado del podio usando el nuevo estado datosPodio */}
            {ranking.length > 0 ? (
                <>
                    <section style={styles.podiumSection}>
                        <h2 style={{ ...styles.subtitle, fontSize: isMobile ? "1.2rem" : "1.5rem" }}>Cuadro de Honor</h2>
                        <PodioTop3 data={top3} />
                    </section>

                    <section style={{ ...styles.rankingSection, opacity: loadingRanking ? 0.6 : 1 }}>
                        <h2 style={{ ...styles.subtitle, fontSize: isMobile ? "1.2rem" : "1.5rem" }}>Clasificación General</h2>
                        <RankingList
                            items={ranking}
                            pagination={pagination}
                            onPageChange={handlePageChange}
                        />
                    </section>
                </>
            ) : (
                <div style={styles.noDataBox}>
                    <p>Aún no hay resultados para esta actividad.</p>
                </div>
            )}


        </main>
    );
};

const styles = {
    mainContainer: {
        padding: "10px",
        color: "white",
        minHeight: "100vh",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
    },
    title: { fontSize: "2rem", marginTop: "-40px", textAlign: "center", fontWeight: "bold" },
    subtitle: { fontSize: "1.5rem", color: "#94a3b8", textAlign: "center", marginBottom: "20px" },
    podiumSection: {
        width: "100%", marginTop: "-10px",
    },
    rankingSection: {
        width: "100%",
        marginTop: "20px",
    },
    noDataBox: { padding: "40px", textAlign: "center", color: "#64748b" },
    infoSection: {
        padding: "10px",
        borderRadius: "16px",
        width: "100%",
        maxWidth: "300px",
        marginTop: "-20px",
        border: "1px solid rgba(255,255,255,0.1)",
        display: "flex",
        flexDirection: "row",
        justifyContent: "space-between",
        alignItems: "center",
        flexWrap: "wrap" // opcional para mobile
    },
    infoItem: {
        display: "flex",
        flexDirection: "column", // título arriba, valor abajo
        alignItems: "center",    // centra verticalmente
        textAlign: "center",
    }
};

export default DetalleActividadDocente;