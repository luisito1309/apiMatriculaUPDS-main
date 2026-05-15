// modules/QuizRanking/components/PantallaPreguntaRanking.jsx
import { CheckCircle, Send, XCircle } from "lucide-react";

export default function PantallaPreguntaRanking({
    pregunta,
    indicePregunta,
    totalPreguntas,
    respuestaActual,
    enviando,
    feedback,
    onSeleccionar,
    onConfirmar,
}) {
    const tipo = pregunta.tipoPregunta;
    const esUltima = indicePregunta === totalPreguntas - 1;

    return (
        <div style={styles.wrapper}>
            <div style={styles.card}>
                {/* Progreso */}
                <div style={styles.progressBar}>
                    <div
                        style={{
                            ...styles.progressFill,
                            width: `${((indicePregunta + 1) / totalPreguntas) * 100}%`,
                        }}
                    />
                </div>
                <p style={styles.progressLabel}>
                    Pregunta {indicePregunta + 1} de {totalPreguntas}
                </p>

                {/* Enunciado */}
                <div style={styles.enunciadoBox}>
                    <span style={styles.puntajeBadge}>
                        {pregunta.puntaje} pts
                    </span>
                    <p style={styles.enunciado}>{pregunta.enunciado}</p>
                </div>

                {/* Feedback tras confirmar */}
                {feedback && (
                    <div
                        style={{
                            ...styles.feedbackBox,
                            background: feedback.esCorrecta
                                ? "rgba(74,222,128,0.1)"
                                : "rgba(248,113,113,0.1)",
                            border: `1px solid ${feedback.esCorrecta ? "#4ade8044" : "#f8717144"}`,
                        }}
                    >
                        {feedback.esCorrecta ? (
                            <CheckCircle size={20} color="#4ade80" />
                        ) : (
                            <XCircle size={20} color="#f87171" />
                        )}
                        <span
                            style={{
                                color: feedback.esCorrecta
                                    ? "#4ade80"
                                    : "#f87171",
                                fontWeight: "bold",
                            }}
                        >
                            {feedback.esCorrecta
                                ? `+${feedback.puntaje} pts`
                                : "Incorrecto"}
                        </span>
                    </div>
                )}

                {/* Opciones */}
                {!feedback &&
                (tipo === "opcion_multiple" || tipo === "verdadero_falso") ? (
                    <div style={styles.opcionesGrid}>
                        {pregunta.opciones.map((op) => (
                            <button
                                key={op.idOpcion}
                                onClick={() => onSeleccionar(op.textoOpcion)}
                                style={{
                                    ...styles.opcionBtn,
                                    ...(respuestaActual === op.textoOpcion
                                        ? styles.opcionSeleccionada
                                        : {}),
                                }}
                            >
                                {op.textoOpcion}
                            </button>
                        ))}
                    </div>
                ) : !feedback ? (
                    <textarea
                        value={respuestaActual}
                        onChange={(e) => onSeleccionar(e.target.value)}
                        placeholder="Escribe tu respuesta aquí..."
                        style={styles.textarea}
                        rows={4}
                    />
                ) : null}

                {/* Botón confirmar */}
                {!feedback && (
                    <button
                        onClick={onConfirmar}
                        disabled={!respuestaActual || enviando}
                        style={
                            respuestaActual && !enviando
                                ? styles.btnConfirmar
                                : styles.btnConfirmarDisabled
                        }
                    >
                        <Send size={16} />
                        {enviando
                            ? "Enviando..."
                            : esUltima
                              ? "Finalizar"
                              : "Confirmar y Siguiente"}
                    </button>
                )}

                {/* Indicadores */}
                <div style={styles.indicadores}>
                    {Array.from({ length: totalPreguntas }).map((_, i) => (
                        <div
                            key={i}
                            style={{
                                ...styles.dot,
                                background:
                                    i < indicePregunta
                                        ? "#4ade80"
                                        : i === indicePregunta
                                          ? "#3b82f6"
                                          : "rgba(255,255,255,0.15)",
                            }}
                        />
                    ))}
                </div>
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
        padding: "40px",
        maxWidth: "700px",
        width: "100%",
        border: "1px solid rgba(255,255,255,0.1)",
        boxShadow: "0 20px 60px rgba(0,0,0,0.5)",
    },
    progressBar: {
        height: "6px",
        background: "rgba(255,255,255,0.1)",
        borderRadius: "999px",
        marginBottom: "10px",
        overflow: "hidden",
    },
    progressFill: {
        height: "100%",
        background: "linear-gradient(90deg, #3b82f6, #06b6d4)",
        borderRadius: "999px",
        transition: "width 0.4s ease",
    },
    progressLabel: { color: "#64748b", fontSize: "13px", marginBottom: "25px" },
    enunciadoBox: {
        background: "rgba(255,255,255,0.04)",
        borderRadius: "14px",
        padding: "25px",
        marginBottom: "25px",
        border: "1px solid rgba(255,255,255,0.08)",
        position: "relative",
    },
    puntajeBadge: {
        position: "absolute",
        top: "12px",
        right: "12px",
        background: "#f59e0b22",
        color: "#f59e0b",
        fontSize: "11px",
        fontWeight: "bold",
        padding: "3px 10px",
        borderRadius: "20px",
        border: "1px solid #f59e0b44",
    },
    enunciado: {
        color: "white",
        fontSize: "18px",
        fontWeight: "600",
        lineHeight: "1.6",
        margin: 0,
    },
    feedbackBox: {
        display: "flex",
        alignItems: "center",
        gap: "12px",
        padding: "15px 20px",
        borderRadius: "12px",
        marginBottom: "20px",
    },
    opcionesGrid: {
        display: "grid",
        gridTemplateColumns: "1fr 1fr",
        gap: "12px",
        marginBottom: "25px",
    },
    opcionBtn: {
        background: "rgba(255,255,255,0.04)",
        border: "2px solid rgba(255,255,255,0.1)",
        color: "#cbd5e1",
        padding: "16px",
        borderRadius: "12px",
        cursor: "pointer",
        fontWeight: "600",
        fontSize: "14px",
        textAlign: "left",
    },
    opcionSeleccionada: {
        background: "rgba(59,130,246,0.2)",
        border: "2px solid #3b82f6",
        color: "white",
    },
    textarea: {
        width: "100%",
        background: "rgba(255,255,255,0.04)",
        border: "1px solid rgba(255,255,255,0.15)",
        color: "white",
        padding: "15px",
        borderRadius: "12px",
        fontSize: "15px",
        resize: "vertical",
        marginBottom: "25px",
        boxSizing: "border-box",
        outline: "none", 
    },
    btnConfirmar: {
        width: "100%",
        background: "linear-gradient(135deg, #3b82f6, #1d4ed8)",
        border: "none",
        color: "white",
        padding: "14px",
        borderRadius: "12px",
        cursor: "pointer",
        fontWeight: "bold",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        gap: "8px",
        fontSize: "15px",
        marginBottom: "25px",
    },
    btnConfirmarDisabled: {
        width: "100%",
        background: "rgba(255,255,255,0.05)",
        border: "1px solid rgba(255,255,255,0.1)",
        color: "#374151",
        padding: "14px",
        borderRadius: "12px",
        cursor: "not-allowed",
        fontWeight: "bold",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        gap: "8px",
        fontSize: "15px",
        marginBottom: "25px",
    },
    indicadores: {
        display: "flex",
        gap: "8px",
        justifyContent: "center",
        flexWrap: "wrap",
    },
    dot: {
        width: "10px",
        height: "10px",
        borderRadius: "50%",
        transition: "background 0.3s",
    },
};
