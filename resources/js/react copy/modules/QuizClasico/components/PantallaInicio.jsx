// modules/QuizClasico/components/PantallaInicio.jsx
import { BookOpen, Clock, RotateCcw, Trophy, ArrowLeft } from "lucide-react";

export default function PantallaInicio({ quiz, onComenzar, onVolver }) {
    return (
        <div style={styles.wrapper}>
            <div style={styles.card}>
                <p style={styles.overLabel}>QUIZ CLÁSICO</p>
                <h1 style={styles.titulo}>{quiz.nombreActividad}</h1>
                {quiz.descripcion && (
                    <p style={styles.desc}>{quiz.descripcion}</p>
                )}

                <div style={styles.statsGrid}>
                    <StatItem
                        icon={<Clock size={20} color="#fbbf24" />}
                        label="Tiempo"
                        value={`${quiz.tiempoMinutos} min`}
                    />
                    <StatItem
                        icon={<BookOpen size={20} color="#60a5fa" />}
                        label="Preguntas"
                        value={quiz.totalPreguntas}
                    />
                    <StatItem
                        icon={<RotateCcw size={20} color="#a78bfa" />}
                        label="Intentos"
                        value={`${quiz.intentosUsados} / ${quiz.intentoMaximo}`}
                    />
                    <StatItem
                        icon={<Trophy size={20} color="#4ade80" />}
                        label="Puntaje"
                        value={`${quiz.puntajeActividad} pts`}
                    />
                </div>

                <div style={styles.intentosInfo}>
                    Te quedan{" "}
                    <strong style={{ color: "#4ade80" }}>
                        {quiz.intentosRestantes}
                    </strong>{" "}
                    intento(s).
                </div>

                <div style={styles.botones}>
                    <button onClick={onVolver} style={styles.btnSecundario}>
                        <ArrowLeft size={16} /> Volver
                    </button>
                    <button onClick={onComenzar} style={styles.btnPrimario}>
                        Comenzar Quiz →
                    </button>
                </div>
            </div>
        </div>
    );
}

const StatItem = ({ icon, label, value }) => (
    <div style={statStyles.item}>
        {icon}
        <span style={statStyles.label}>{label}</span>
        <span style={statStyles.value}>{value}</span>
    </div>
);

const styles = {
    wrapper: {
        display: "flex",
        justifyContent: "center",
        alignItems: "center", 
    },
    card: {
         
        borderRadius: "20px",
        padding: "10px 10px", 
        width: "100%",
         
        textAlign: "center",
    },
    overLabel: {
        color: "#60a5fa",
        fontSize: "11px",
        fontWeight: "bold",
        letterSpacing: "3px",
        marginBottom: "10px",
    },
    titulo: {
        color: "white",
        fontSize: "28px",
        fontWeight: "900",
        margin: "0 0 15px",
    },
    desc: {
        color: "#94a3b8",
        fontSize: "14px",
        marginBottom: "30px",
        lineHeight: "1.6",
    },
    statsGrid: {
        display: "grid",
        gridTemplateColumns: "1fr 1fr",
        gap: "15px",
        marginBottom: "25px",
    },
    intentosInfo: {
        background: "rgba(255,255,255,0.05)",
        padding: "12px 20px",
        borderRadius: "10px",
        color: "#cbd5e1",
        fontSize: "14px",
        marginBottom: "30px",
    },
    botones: { display: "flex", gap: "15px", justifyContent: "center" },
    btnPrimario: {
        background: "linear-gradient(135deg, #3b82f6, #1d4ed8)",
        color: "white",
        border: "none",
        padding: "14px 35px",
        borderRadius: "12px",
        fontWeight: "bold",
        fontSize: "15px",
        cursor: "pointer",
        display: "flex",
        alignItems: "center",
        gap: "8px",
    },
    btnSecundario: {
        background: "rgba(255,255,255,0.05)",
        color: "#94a3b8",
        border: "1px solid rgba(255,255,255,0.1)",
        padding: "14px 25px",
        borderRadius: "12px",
        fontWeight: "bold",
        fontSize: "15px",
        cursor: "pointer",
        display: "flex",
        alignItems: "center",
        gap: "8px",
    },
};
const statStyles = {
    item: {
        background: "rgba(255,255,255,0.04)",
        borderRadius: "12px",
        padding: "15px",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        gap: "6px",
        border: "1px solid rgba(255,255,255,0.08)",
    },
    label: {
        fontSize: "11px",
        color: "#64748b",
        textTransform: "uppercase",
        fontWeight: "bold",
    },
    value: { fontSize: "18px", color: "white", fontWeight: "900" },
};
