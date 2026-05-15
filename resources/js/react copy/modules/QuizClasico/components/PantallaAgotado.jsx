// modules/QuizClasico/components/PantallaResultados.jsx
import { ArrowLeft, CheckCircle, XCircle } from "lucide-react";

export default function PantallaResultados({ quiz, onVolver }) {
    const r = quiz.ultimoResultado;
    const correctas =
        r?.respuestas?.filter((res) => res.esCorrecta).length ?? 0;
    const total = r?.respuestas?.length ?? 0;

    return (
        <div style={styles.wrapper}>
            <div style={styles.card}>
                <div style={styles.header}>
                    <div style={styles.iconCircle}>
                        <CheckCircle size={24} color="#4ade80" />
                    </div>
                    <h2 style={styles.titulo}>Resultados</h2>
                    <p style={styles.sub}>
                        {quiz.nombreActividad} · Intento #{r?.numeroIntento}
                    </p>
                </div>

                {r && (
                    <>
                        <div style={styles.statsGrid}>
                            <div style={styles.statCard}>
                                <span style={styles.statLabel}>Puntaje</span>
                                <span style={styles.statValue}>
                                    {r.puntajeActividad}
                                </span>
                                <span style={styles.statSub}>
                                    / {r.puntajeMaximo} pts
                                </span>
                            </div>
                            <div style={styles.statCard}>
                                <span style={styles.statLabel}>Correctas</span>
                                <span
                                    style={{
                                        ...styles.statValue,
                                        color: "#4ade80",
                                    }}
                                >
                                    {correctas}
                                </span>
                                <span style={styles.statSub}>
                                    de {total} preguntas
                                </span>
                            </div>
                            <div style={styles.statCard}>
                                <span style={styles.statLabel}>Entregado</span>
                                <span
                                    style={{
                                        ...styles.statValue,
                                        fontSize: "14px",
                                    }}
                                >
                                    {r.fechaEntrega}
                                </span>
                            </div>
                        </div>

                        <div style={styles.detalleBox}>
                            <p style={styles.detalleLabel}>
                                Detalle de respuestas
                            </p>
                            <div style={styles.respuestasList}>
                                {r.respuestas.map((res, i) => (
                                    <div
                                        key={i}
                                        style={{
                                            ...styles.respuestaItem,
                                            borderBottom:
                                                i < r.respuestas.length - 1
                                                    ? "1px solid rgba(255,255,255,0.06)"
                                                    : "none",
                                        }}
                                    >
                                        <div style={styles.respuestaHeader}>
                                            {res.esCorrecta ? (
                                                <CheckCircle
                                                    size={16}
                                                    color="#4ade80"
                                                    style={{ flexShrink: 0 }}
                                                />
                                            ) : (
                                                <XCircle
                                                    size={16}
                                                    color="#f87171"
                                                    style={{ flexShrink: 0 }}
                                                />
                                            )}
                                            <span
                                                style={
                                                    styles.respuestaEnunciado
                                                }
                                            >
                                                {res.enunciado}
                                            </span>
                                            <span
                                                style={{
                                                    ...styles.respuestaPts,
                                                    color: res.esCorrecta
                                                        ? "#4ade80"
                                                        : "#f87171",
                                                }}
                                            >
                                                {res.esCorrecta
                                                    ? `+${res.puntaje}`
                                                    : "+0"}{" "}
                                                pts
                                            </span>
                                        </div>
                                        <p style={styles.respuestaDada}>
                                            Tu respuesta: {res.respuestaDada}
                                        </p>
                                    </div>
                                ))}
                            </div>
                        </div>
                    </>
                )}

                <button onClick={onVolver} style={styles.btnVolver}>
                    <ArrowLeft size={16} /> Volver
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
    },
    card: {
        borderRadius: "20px",
        width: "100%",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        gap: "16px",
    },
    header: {
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        gap: "8px",
        textAlign: "center",
    },
    iconCircle: {
        width: "52px",
        height: "52px",
        borderRadius: "50%",
        background: "rgba(74,222,128,0.1)",
        border: "1px solid rgba(74,222,128,0.2)",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
    },
    titulo: { color: "white", fontSize: "22px", fontWeight: "700", margin: 0 },
    sub: { color: "#64748b", fontSize: "14px", margin: 0 },
    statsGrid: {
        display: "grid",
        gridTemplateColumns: "repeat(3, 1fr)",
        gap: "10px",
        width: "100%",
    },
    statCard: {
        background: "rgba(255,255,255,0.04)",
        borderRadius: "12px",
        padding: "14px",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        gap: "4px",
        border: "1px solid rgba(255,255,255,0.07)",
    },
    statLabel: { color: "#64748b", fontSize: "12px" },
    statValue: { color: "white", fontSize: "22px", fontWeight: "700" },
    statSub: { color: "#475569", fontSize: "12px" },
    detalleBox: {
        background: "rgba(255,255,255,0.03)",
        borderRadius: "14px",
        padding: "20px",
        width: "100%",
        border: "1px solid rgba(255,255,255,0.07)",
    },
    detalleLabel: {
        color: "#475569",
        fontSize: "11px",
        textTransform: "uppercase",
        fontWeight: "bold",
        marginBottom: "14px",
        marginTop: 0,
    },
    respuestasList: { display: "flex", flexDirection: "column", gap: "0" },
    respuestaItem: {
        padding: "12px 0",
    },
    respuestaHeader: {
        display: "flex",
        alignItems: "flex-start",
        gap: "10px",
        marginBottom: "4px",
    },
    respuestaEnunciado: { color: "#cbd5e1", fontSize: "13px", flex: 1 },
    respuestaPts: { fontSize: "12px", fontWeight: "bold", flexShrink: 0 },
    respuestaDada: {
        color: "#475569",
        fontSize: "12px",
        margin: 0,
        paddingLeft: "26px",
    },
    btnVolver: {
        width: "100%",
        background: "rgba(255,255,255,0.04)",
        border: "1px solid rgba(255,255,255,0.1)",
        color: "#94a3b8",
        padding: "12px 24px",
        borderRadius: "12px",
        cursor: "pointer",
        fontWeight: "600",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        gap: "8px",
        fontSize: "14px",
    },
};
