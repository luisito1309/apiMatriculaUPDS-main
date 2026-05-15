// modules/QuizClasico/components/PantallaPregunta.jsx
 
import Visor3DEstudiante from "../../ActividadesGlobales/components/NuevaActividad/Visor3DEstudiante";

import { ArrowLeft, ArrowRight, Send } from "lucide-react";
export default function PantallaPregunta({
    pregunta,
    indicePregunta,
    totalPreguntas,
    respuestaActual,
    todasRespondidas,
    enviando,
    onResponder,
    onSiguiente,
    onAnterior,
    onEntregar,
}) {
    const esUltima = indicePregunta === totalPreguntas - 1;
    const tipo = pregunta.tipoPregunta;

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
                    <span style={styles.progressText}>
                        {indicePregunta + 1} / {totalPreguntas}
                    </span>
                </div>

                {/* Enunciado */}
                <div style={styles.enunciadoBox}>
                    <span style={styles.puntajeBadge}>
                        {pregunta.puntaje} pts
                    </span>
                    <p style={styles.enunciado}>{pregunta.enunciado}</p>

                    {/* Imagen adjunta */}
                    {pregunta.medioPregunta?.tipo === "imagen" && (
                        <img
                            src={pregunta.medioPregunta.url}
                            alt="imagen de pregunta"
                            style={styles.medioPreguntaImg}
                            onError={(e) => {
                                e.target.style.display = "none";
                            }}
                        />
                    )}
                </div>

                {/* Opciones / Respuesta */}
                {tipo === "emparejar3D" ? (
                    <Visor3DEstudiante
                        modelUrl={pregunta.medioPregunta?.url}
                        pines={pregunta.medioPregunta?.pines ?? []}
                        respuestas={
                            // respuestaActual es string "pinId:texto,pinId:texto" o objeto
                            typeof respuestaActual === "object"
                                ? respuestaActual
                                : {}
                        }
                        onResponder={(pinId, textoOpcion) => {
                            // Construir objeto acumulando respuestas por pin
                            const actual =
                                typeof respuestaActual === "object"
                                    ? respuestaActual
                                    : {};
                            onResponder({ ...actual, [pinId]: textoOpcion });
                        }}
                    />
                ) : tipo === "opcion_multiple" || tipo === "verdadero_falso" ? (
                    <div style={styles.opcionesGrid}>
                        {pregunta.opciones.map((op) => (
                            <button
                                key={op.idOpcion}
                                onClick={() => onResponder(op.textoOpcion)}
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
                ) : (
                    <textarea
                        value={respuestaActual}
                        onChange={(e) => onResponder(e.target.value)}
                        placeholder="Escribe tu respuesta aquí..."
                        style={styles.textarea}
                        rows={4}
                    />
                )}

                {/* Navegación */}
                <div style={styles.navegacion}>
                    <button
                        onClick={onAnterior}
                        disabled={indicePregunta === 0}
                        style={
                            indicePregunta === 0
                                ? styles.navBtnDisabled
                                : styles.navBtn
                        }
                    >
                        <ArrowLeft size={16} /> Anterior
                    </button>

                    {esUltima ? (
                        <button
                            onClick={onEntregar}
                            disabled={!todasRespondidas || enviando}
                            style={
                                todasRespondidas && !enviando
                                    ? styles.btnEntregar
                                    : styles.btnEntregarDisabled
                            }
                        >
                            <Send size={16} />
                            {enviando ? "Entregando..." : "Entregar Quiz"}
                        </button>
                    ) : (
                        <button onClick={onSiguiente} style={styles.navBtn}>
                            Siguiente <ArrowRight size={16} />
                        </button>
                    )}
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
    },
    card: {
        borderRadius: "20px",
        padding: "0px",
    },
    progressBar: {
        height: "20px", // 🔥 más alto para que entre el texto
        background: "rgba(255,255,255,0.1)",
        borderRadius: "999px",
        marginBottom: "10px",
        overflow: "hidden",
        position: "relative", // 🔥 clave
        display: "flex",
        alignItems: "center",
    },

    progressFill: {
        position: "absolute", // 🔥 para que no empuje el texto
        top: 0,
        left: 0,
        height: "100%",
        background: "linear-gradient(90deg, #3b82f6, #06b6d4)",
        borderRadius: "999px",
        transition: "width 0.4s ease",
    },

    progressText: {
        width: "100%",
        textAlign: "center",
        color: "white",
        fontSize: "15px",
        fontWeight: "600",
        zIndex: 1, // 🔥 encima del fill
        pointerEvents: "none",
    },
    enunciadoBox: {
        background: "rgba(255,255,255,0.04)",
        borderRadius: "14px",
        padding: "5px",
        marginBottom: "10px",
        border: "1px solid rgba(255,255,255,0.08)",
        position: "relative",
    },
    puntajeBadge: {
        position: "absolute",
        top: "5px",
        right: "12px",
        background: "#f59e0b22",
        color: "#f59e0b",
        fontSize: "15px",
        fontWeight: "bold",
        padding: "3px 10px",
        borderRadius: "20px",
        border: "1px solid #f59e0b44",
        
    },
    enunciado: {
        paddingTop: "25px",
        color: "white",
        fontSize: "18px",
        fontWeight: "600",
        lineHeight: "1.6",
        margin: 0,
    },
    opcionesGrid: {
        display: "grid",
        gridTemplateColumns: "1fr 1fr",
        gap: "12px",
        marginBottom: "10px",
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
        transition: "all 0.2s",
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
        marginBottom: "30px",
        boxSizing: "border-box",
        outline: "none", 
    },
    navegacion: {
        display: "flex",
        justifyContent: "space-between",
        alignItems: "center",
        marginBottom: "25px",
    },
    navBtn: {
        background: "rgba(59,130,246,0.1)",
        border: "1px solid #3b82f6",
        color: "#3b82f6",
        padding: "10px 22px",
        borderRadius: "10px",
        cursor: "pointer",
        fontWeight: "bold",
        display: "flex",
        alignItems: "center",
        gap: "7px",
        fontSize: "14px",
    },
    navBtnDisabled: {
        background: "rgba(255,255,255,0.03)",
        border: "1px solid rgba(255,255,255,0.08)",
        color: "#374151",
        padding: "10px 22px",
        borderRadius: "10px",
        cursor: "not-allowed",
        fontWeight: "bold",
        display: "flex",
        alignItems: "center",
        gap: "7px",
        fontSize: "14px",
    },
    btnEntregar: {
        background: "linear-gradient(135deg, #10b981, #059669)",
        border: "none",
        color: "white",
        padding: "10px 28px",
        borderRadius: "10px",
        cursor: "pointer",
        fontWeight: "bold",
        display: "flex",
        alignItems: "center",
        gap: "7px",
        fontSize: "14px",
    },
    btnEntregarDisabled: {
        background: "rgba(255,255,255,0.05)",
        border: "1px solid rgba(255,255,255,0.1)",
        color: "#374151",
        padding: "10px 28px",
        borderRadius: "10px",
        cursor: "not-allowed",
        fontWeight: "bold",
        display: "flex",
        alignItems: "center",
        gap: "7px",
        fontSize: "14px",
    },
    
    
    medioPreguntaImg: {
        width: "200px",
        height: "180px", 
        borderRadius: "10px",
        border: "1px solid rgba(255,255,255,0.08)",
        display: "block",
        margin: "20px auto", // 🔥 esto la centra
    },
};
