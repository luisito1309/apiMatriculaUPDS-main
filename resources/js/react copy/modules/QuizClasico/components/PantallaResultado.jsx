// modules/QuizClasico/components/PantallaResultado.jsx
import { ArrowLeft, Trophy } from "lucide-react";

export default function PantallaResultado({
    resultado,
    puntajeMaximo,
    onVolver,
}) {
    const porcentaje = Math.round(
        (resultado.puntajeActividad / (resultado.puntajeMaximo || puntajeMaximo)) *
            100,
    );
    const aprobado = porcentaje >= 51;

    return (
        <div style={styles.wrapper}>
            <div style={styles.card}>
                <Trophy
                    size={48}
                    style={{
                        color: aprobado ? "#f59e0b" : "#6b7280",
                        filter: aprobado
                            ? "drop-shadow(0 0 15px #f59e0b66)"
                            : "none",
                    }}
                />
                <h2 style={styles.titulo}>
                    {aprobado ? "¡Quiz Completado!" : "Quiz Finalizado"}
                </h2>

                <div style={styles.scoreCircle}>
                    <span style={styles.scoreNum}>
                        {resultado.puntajeActividad}
                    </span>
                    <span style={styles.scoreMax}>
                        / {resultado.puntajeMaximo ?? puntajeMaximo} pts
                    </span>
                </div>

                <div
                    style={{
                        ...styles.porcentajeBadge,
                        background: aprobado
                            ? "rgba(74,222,128,0.1)"
                            : "rgba(248,113,113,0.1)",
                        color: aprobado ? "#4ade80" : "#f87171",
                        border: `1px solid ${aprobado ? "#4ade8044" : "#f8717144"}`,
                    }}
                >
                    {porcentaje}% de respuestas correctas
                </div>

                <button onClick={onVolver} style={styles.btnVolver}>
                    <ArrowLeft size={16} /> Volver a actividades
                </button>
            </div>
        </div>
    );
}

const styles = {
    wrapper: {
        display: "flex",
        justifyContent: "center",
        alignItems: "center",
        minHeight: "80vh",
        padding: "20px",
    },
    card: {
        background: "linear-gradient(145deg, #0f172a, #1e293b)",
        borderRadius: "20px",
        padding: "50px 40px",
        maxWidth: "500px",
        width: "100%",
        border: "1px solid rgba(255,255,255,0.1)",
        boxShadow: "0 20px 60px rgba(0,0,0,0.5)",
        textAlign: "center",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        gap: "20px",
    },
    titulo: { color: "white", fontSize: "26px", fontWeight: "900", margin: 0 },
    scoreCircle: {
        background: "rgba(59,130,246,0.1)",
        border: "3px solid #3b82f6",
        borderRadius: "50%",
        width: "130px",
        height: "130px",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
    },
    scoreNum: { fontSize: "36px", fontWeight: "900", color: "white" },
    scoreMax: { fontSize: "13px", color: "#64748b" },
    porcentajeBadge: {
        padding: "8px 20px",
        borderRadius: "20px",
        fontWeight: "bold",
        fontSize: "14px",
    },
    btnVolver: {
        background: "rgba(255,255,255,0.05)",
        border: "1px solid rgba(255,255,255,0.15)",
        color: "#94a3b8",
        padding: "12px 28px",
        borderRadius: "12px",
        cursor: "pointer",
        fontWeight: "bold",
        display: "flex",
        alignItems: "center",
        gap: "8px",
        fontSize: "14px",
    },
};
