// modules/QuizRanking/components/PantallaFinalizadoRanking.jsx
import { Trophy } from "lucide-react";
import { useEffect } from "react";
import { useNavigate } from "react-router-dom";

export default function PantallaFinalizadoRanking({ codigoMateria }) {
    const navigate = useNavigate();

    useEffect(() => {
        const timer = setTimeout(() => {
            navigate(
                codigoMateria ? `/ver-detalle-Materia/${codigoMateria}` : -1,
            );
        }, 3000);
        return () => clearTimeout(timer);
    }, []);

    return (
        <div style={styles.wrapper}>
            <div style={styles.card}>
                <Trophy
                    size={56}
                    style={{
                        color: "#f59e0b",
                        filter: "drop-shadow(0 0 20px #f59e0b88)",
                    }}
                />
                <h2 style={styles.titulo}>¡Quiz Completado!</h2>
                <p style={styles.sub}>
                    Tus respuestas fueron enviadas. Redirigiendo...
                </p>
                <div style={styles.spinner} />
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
    },
    card: {
        background: "linear-gradient(145deg, #0f172a, #1e293b)",
        borderRadius: "20px",
        padding: "60px 40px",
        maxWidth: "400px",
        width: "100%",
        textAlign: "center",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        gap: "20px",
        border: "1px solid rgba(255,255,255,0.1)",
    },
    titulo: { color: "white", fontSize: "28px", fontWeight: "900", margin: 0 },
    sub: { color: "#94a3b8", fontSize: "15px" },
    spinner: {
        width: "40px",
        height: "40px",
        border: "4px solid rgba(255,255,255,0.1)",
        borderTop: "4px solid #3b82f6",
        borderRadius: "50%",
        animation: "spin 1s linear infinite",
    },
};
