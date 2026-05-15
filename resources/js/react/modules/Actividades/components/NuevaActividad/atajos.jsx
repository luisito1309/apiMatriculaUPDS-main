import {
    CheckCircle,
    Circle,
    HelpCircle,
    Info,
    Plus,
    Trash2,
} from "lucide-react";
import { useEffect, useState } from "react";
import {
    Checkbox,
    Input,
    NumberInput,
    Select,
    Textarea,
} from "../../../../components/common/forms";
import { Button } from "../../../../components/common/ui";
import { useDevice } from "../../../../hooks/useDevice";
import AtajosInfo from "./AtajosInfo";
import TipoPreguntaInfo from "./TipoPreguntaInfo";
import Visor3DDocente from "./Visor3DDocente";


export default function Atajos({
    preguntas,
    setPreguntas,
    preguntasAleatorias,
    setPreguntasAleatorias,
    respuestasAleatorias,
    setRespuestasAleatorias,
}) {
    const { isMobile, isTablet } = useDevice();
    const isCompact = isMobile || isTablet;

    const [activeQuestionId, setActiveQuestionId] = useState(null);
    const [infoQuestionId, setInfoQuestionId] = useState(null);
    const [showHelp, setShowHelp] = useState(false);
   
    const generarRespuestaTexto = (opciones) => {
        return opciones
            .filter((o) => o.esCorrecta)
            .map((o) => (o.texto || "").trim())
            .filter((texto) => texto !== "")
            .join(", ");
    };

    useEffect(() => {
        const handleKeyDown = (e) => {
            if (e.key === "Control" || e.key === "Shift") {
                if (document.activeElement) document.activeElement.blur();
            }
            if (e.ctrlKey && e.code === "Space") {
                e.preventDefault();
                addQuestion();
            } else if (e.shiftKey && e.code === "Space") {
                e.preventDefault();
                if (activeQuestionId) addOption(activeQuestionId);
            }
        };
        window.addEventListener("keydown", handleKeyDown);
        return () => window.removeEventListener("keydown", handleKeyDown);
    }, [preguntas, activeQuestionId]);

    const addQuestion = () => {
        const newId = Date.now();
        setPreguntas([
            ...preguntas,
            {
                id: newId,
                enunciado: "",
                tipo: "opcion_multiple",
                puntaje: 10.0,
                medioPregunta: null,
                opciones: [
                    { id: Date.now() + 1, texto: "", esCorrecta: false },
                    { id: Date.now() + 2, texto: "", esCorrecta: false },
                    { id: Date.now() + 3, texto: "", esCorrecta: false },
                ],
                respuestaCorrecta: "verdadero",
            },
        ]);
        setActiveQuestionId(newId);
    };

    const removeQuestion = (id) =>
        setPreguntas(preguntas.filter((q) => q.id !== id));

    const updateQuestion = (id, field, value) =>
        setPreguntas(
            preguntas.map((q) => {
                if (q.id !== id) return q;
                // Si cambia a emparejar3D, limpiar opciones y medio
                if (field === "tipo" && value === "emparejar3D") {
                    return {
                        ...q,
                        tipo: "emparejar3D",
                        opciones: [], // las opciones viven en los pines
                        medioPregunta:
                            q.medioPregunta?.tipo === "modelo3d"
                                ? q.medioPregunta // conservar si ya era modelo3d
                                : null,
                    };
                }
                // Si cambia DESDE emparejar3D a otro tipo, restaurar opciones
                if (field === "tipo" && q.tipo === "emparejar3D") {
                    return {
                        ...q,
                        tipo: value,
                        medioPregunta: null,
                        opciones: [
                            {
                                id: Date.now() + 1,
                                texto: "",
                                esCorrecta: false,
                            },
                            {
                                id: Date.now() + 2,
                                texto: "",
                                esCorrecta: false,
                            },
                            {
                                id: Date.now() + 3,
                                texto: "",
                                esCorrecta: false,
                            },
                        ],
                    };
                }
                return { ...q, [field]: value };
            }),
        );
    const addOption = (qId) => {
        setPreguntas(
            preguntas.map((q) => {
                if (
                    q.id === qId &&
                    q.tipo === "opcion_multiple" &&
                    q.opciones.length < 4
                ) {
                    return {
                        ...q,
                        opciones: [
                            ...q.opciones,
                            { id: Date.now(), texto: "", esCorrecta: false },
                        ],
                    };
                }
                return q;
            }),
        );
    };

    const updateOption = (qId, oId, field, value) => {
        setPreguntas(
            preguntas.map((q) => {
                if (q.id !== qId) return q;
                if (field === "esCorrecta" && value === true) {
                    const correctasAgregadas = q.opciones.filter(
                        (o) => o.esCorrecta,
                    ).length;
                    if (correctasAgregadas >= 2) return q;
                }
                const newOpciones = q.opciones.map((o) =>
                    o.id === oId ? { ...o, [field]: value } : o,
                );
                return {
                    ...q,
                    opciones: newOpciones,
                    respuestaTexto: generarRespuestaTexto(newOpciones),
                };
            }),
        );
    };

    const removeOption = (qId, oId) => {
        setPreguntas(
            preguntas.map((q) =>
                q.id === qId
                    ? { ...q, opciones: q.opciones.filter((o) => o.id !== oId) }
                    : q,
            ),
        );
    };

     const questionTypes = [
         { value: "opcion_multiple", label: "Opción Múltiple" },
         { value: "verdadero_falso", label: "Falso / Verdadero" },
         { value: "abierta", label: "Abierta" },
         { value: "emparejar3D", label: "🧊 Emparejar 3D" }, // ← nuevo
     ];
    const handleMedio = (qId, file) => {
        if (!file) {
            updateQuestion(qId, "medioPregunta", null);
            return;
        }
        updateQuestion(qId, "medioPregunta", {
            tipo: file.type.startsWith("image/") ? "imagen" : "modelo3d",
            url: URL.createObjectURL(file), // preview local
            nombre: file.name,
            mime: file.type,
            file, // File objeto → va al FormData
        });
    };
    return (
        <div style={styles.container}>
            {/* ── Header ── */}
            <div
                style={{
                    ...styles.preguntaHeader,
                    flexDirection: isMobile ? "column" : "row",
                    alignItems: isMobile ? "flex-start" : "center",
                    gap: isMobile ? "12px" : "0",
                }}
            >
                <div style={styles.aleatorioConfig}>
                    <Checkbox
                        label={
                            <span style={{ color: "#fff", fontSize: "0.9rem" }}>
                                Preguntas Aleatorias
                            </span>
                        }
                        name="preguntasAleatorias"
                        checked={preguntasAleatorias}
                        onChange={setPreguntasAleatorias}
                    />
                    <Checkbox
                        label={
                            <span style={{ color: "#fff", fontSize: "0.9rem" }}>
                                Respuestas Aleatorias
                            </span>
                        }
                        name="respuestasAleatorias"
                        checked={respuestasAleatorias}
                        onChange={setRespuestasAleatorias}
                    />
                </div>

                <div
                    style={{
                        position: "relative",
                        display: "flex",
                        alignItems: "center",
                        gap: "15px",
                    }}
                >
                    <button
                        onClick={() => setShowHelp(!showHelp)}
                        style={styles.helpBtn}
                        title="Ver Atajos de Teclado"
                    >
                        <HelpCircle size={24} />
                    </button>
                    {showHelp && (
                        <div style={styles.helpCard}>
                            <AtajosInfo />
                        </div>
                    )}
                    <Button
                        onClick={addQuestion}
                        variant="ghost"
                        style={styles.addPreguntaBtn}
                    >
                        <Plus size={20} /> NUEVA PREGUNTA
                    </Button>
                </div>
            </div>

            {/* ── Cards de preguntas ── */}
            {preguntas.map((pregunta) => (
                <div
                    key={pregunta.id}
                    style={{
                        ...styles.preguntaCard,
                        backgroundColor:
                            activeQuestionId === pregunta.id
                                ? "rgba(0, 209, 255, 0.08)"
                                : "rgba(255,255,255,0.03)",
                        borderColor:
                            activeQuestionId === pregunta.id
                                ? "#00d1ff"
                                : "rgba(255,255,255,0.1)",
                        padding: isMobile ? "16px" : "25px",
                    }}
                    onClickCapture={() => setActiveQuestionId(pregunta.id)}
                >
                    {/* ── Fila 1: Info + Eliminar (flex-end) ── */}
                    <div
                        style={{
                            display: "flex",
                            justifyContent: "flex-end",
                            alignItems: "center",
                            gap: "10px",
                            marginBottom: "16px",
                        }}
                    >
                        <button
                            onClick={(e) => {
                                e.stopPropagation();
                                setInfoQuestionId(
                                    infoQuestionId === pregunta.id
                                        ? null
                                        : pregunta.id,
                                );
                            }}
                            style={styles.infoBtn}
                        >
                            <Info size={18} />
                        </button>
                        <button
                            onClick={(e) => {
                                e.stopPropagation();
                                removeQuestion(pregunta.id);
                            }}
                            style={styles.deleteBtn}
                        >
                            <Trash2 size={20} />
                        </button>
                    </div>

                    <TipoPreguntaInfo
                        tipo={pregunta.tipo}
                        show={infoQuestionId === pregunta.id}
                    />

                    {/* ── Fila 2: Enunciado + Tipo + Puntaje ── */}
                    <div
                        style={{
                            display: "flex",
                            flexDirection: isCompact ? "column" : "row",
                            gap: "12px",
                            alignItems: "flex-start",
                            width: "100%",
                        }}
                    >
                        {/* Enunciado — 70% desktop / 100% compact */}
                        <div
                            style={{
                                flex: isCompact ? "unset" : "0 0 70%",
                                width: isCompact ? "100%" : "auto",
                                minWidth: 0,
                            }}
                        >
                            <Textarea
                                label="ENUNCIADO PREGUNTA"
                                value={pregunta.enunciado}
                                onChange={(e) =>
                                    updateQuestion(
                                        pregunta.id,
                                        "enunciado",
                                        e.target.value,
                                    )
                                }
                                rows={5}
                                style={styles.customTextarea}
                            />
                        </div>

                        {/* Tipo + Puntaje — fila siempre en compact, columnas en desktop */}
                        <div
                            style={{
                                display: "flex",
                                flexDirection: "row", // ← siempre fila
                                gap: "10px",
                                width: isCompact ? "95%" : "auto",
                                flex: isCompact ? "unset" : "1",
                                minWidth: 0,
                            }}
                        >
                            <div
                                style={{
                                    flex: isCompact ? "1" : "0 0 60%",
                                    minWidth: 0,
                                }}
                            >
                                <Select
                                    label="TIPO PREGUNTA"
                                    value={pregunta.tipo}
                                    options={questionTypes}
                                    onChange={(e) =>
                                        updateQuestion(
                                            pregunta.id,
                                            "tipo",
                                            e.target.value,
                                        )
                                    }
                                />
                            </div>
                            <div
                                style={{
                                    flex: isCompact ? "0 0 100px" : "0 0 38%",
                                    minWidth: 0,
                                }}
                            >
                                <NumberInput
                                    label="PUNTAJE"
                                    value={
                                        pregunta.puntaje !== undefined
                                            ? pregunta.puntaje
                                            : 10.0
                                    }
                                    step={0.5}
                                    onChange={(val) =>
                                        updateQuestion(
                                            pregunta.id,
                                            "puntaje",
                                            val,
                                        )
                                    }
                                />
                            </div>
                        </div>
                    </div>

                    {/* ── Medio adjunto ── */}
                    <div style={styles.medioContainer}>
                        <span style={styles.medioLabel}>
                            IMAGEN / MODELO 3D (opcional)
                        </span>

                        <label style={styles.medioUploadBtn}>
                            <Plus size={15} />
                            {pregunta.medioPregunta
                                ? "CAMBIAR ARCHIVO"
                                : "ADJUNTAR ARCHIVO"}
                            <input
                                type="file"
                                accept="image/*,.glb,.gltf"
                                style={{ display: "none" }}
                                onChange={(e) =>
                                    handleMedio(
                                        pregunta.id,
                                        e.target.files?.[0] ?? null,
                                    )
                                }
                            />
                        </label>

                        {pregunta.medioPregunta?.tipo === "imagen" && (
                            <div style={styles.medioPreview}>
                                <img
                                    src={pregunta.medioPregunta.url}
                                    alt="preview"
                                    style={{
                                        maxHeight: "150px",
                                        borderRadius: "10px",
                                        objectFit: "contain",
                                    }}
                                />
                                <button
                                    onClick={() =>
                                        updateQuestion(
                                            pregunta.id,
                                            "medioPregunta",
                                            null,
                                        )
                                    }
                                    style={styles.removeOpcBtn}
                                >
                                    <Trash2 size={16} />
                                </button>
                            </div>
                        )}

                        {pregunta.medioPregunta?.tipo === "modelo3d" && (
                            <div style={styles.medioPreview}>
                                <span
                                    style={{
                                        color: "#00d1ff",
                                        fontSize: "0.85rem",
                                    }}
                                >
                                    🧊 {pregunta.medioPregunta.nombre}
                                </span>
                                <button
                                    onClick={() =>
                                        updateQuestion(
                                            pregunta.id,
                                            "medioPregunta",
                                            null,
                                        )
                                    }
                                    style={styles.removeOpcBtn}
                                >
                                    <Trash2 size={16} />
                                </button>
                            </div>
                        )}
                    </div>

                    {/* ── Opciones según tipo ── */}
                    <div style={{ marginTop: "20px" }}>
                        {/* OPCIÓN MÚLTIPLE */}
                        {pregunta.tipo === "opcion_multiple" && (
                            <div style={styles.opcionesList}>
                                {pregunta.opciones.length < 4 && (
                                    <Button
                                        onClick={() => addOption(pregunta.id)}
                                        variant="ghost"
                                        size="sm"
                                        style={styles.addOpcionBtn}
                                    >
                                        <Plus size={16} /> NUEVA OPCIÓN
                                        (SHIFT+SPC)
                                    </Button>
                                )}
                                {pregunta.opciones.map((opc, idx) => (
                                    <div
                                        key={opc.id}
                                        style={styles.opcionWrapper}
                                    >
                                        {/* Fila 1: letra + input */}
                                        <div style={styles.opcionFila1}>
                                            <span style={styles.opcionLetra}>
                                                {String.fromCharCode(65 + idx)})
                                            </span>
                                            <div
                                                style={{ flex: 1, minWidth: 0 }}
                                            >
                                                <Input
                                                    value={opc.texto}
                                                    onChange={(e) =>
                                                        updateOption(
                                                            pregunta.id,
                                                            opc.id,
                                                            "texto",
                                                            e.target.value,
                                                        )
                                                    }
                                                    placeholder={`Opción ${String.fromCharCode(65 + idx)}`}
                                                />
                                            </div>
                                        </div>

                                        {/* Fila 2 (mobile) / inline (desktop) */}
                                        {isCompact ? (
                                            <div
                                                style={styles.opcionFila2Mobile}
                                            >
                                                <div
                                                    onClick={() =>
                                                        updateOption(
                                                            pregunta.id,
                                                            opc.id,
                                                            "esCorrecta",
                                                            !opc.esCorrecta,
                                                        )
                                                    }
                                                    style={
                                                        styles.correctaContainer
                                                    }
                                                >
                                                    {opc.esCorrecta ? (
                                                        <CheckCircle
                                                            size={22}
                                                            color="#00d1ff"
                                                        />
                                                    ) : (
                                                        <Circle
                                                            size={22}
                                                            color="#fff"
                                                        />
                                                    )}
                                                    <span
                                                        style={
                                                            styles.correctaBadge
                                                        }
                                                    >
                                                        CORRECTA
                                                    </span>
                                                </div>
                                                <button
                                                    onClick={() =>
                                                        removeOption(
                                                            pregunta.id,
                                                            opc.id,
                                                        )
                                                    }
                                                    style={styles.removeOpcBtn}
                                                >
                                                    <Trash2 size={18} />
                                                </button>
                                            </div>
                                        ) : (
                                            // Desktop: todo en la misma fila
                                            <div
                                                style={
                                                    styles.opcionFila1Desktop
                                                }
                                            >
                                                <div
                                                    onClick={() =>
                                                        updateOption(
                                                            pregunta.id,
                                                            opc.id,
                                                            "esCorrecta",
                                                            !opc.esCorrecta,
                                                        )
                                                    }
                                                    style={
                                                        styles.correctaContainer
                                                    }
                                                >
                                                    {opc.esCorrecta ? (
                                                        <CheckCircle
                                                            size={22}
                                                            color="#00d1ff"
                                                        />
                                                    ) : (
                                                        <Circle
                                                            size={22}
                                                            color="#fff"
                                                        />
                                                    )}
                                                    <span
                                                        style={
                                                            styles.correctaBadge
                                                        }
                                                    >
                                                        CORRECTA
                                                    </span>
                                                </div>
                                                <button
                                                    onClick={() =>
                                                        removeOption(
                                                            pregunta.id,
                                                            opc.id,
                                                        )
                                                    }
                                                    style={styles.removeOpcBtn}
                                                >
                                                    <Trash2 size={18} />
                                                </button>
                                            </div>
                                        )}
                                    </div>
                                ))}
                            </div>
                        )}

                        {/* VERDADERO / FALSO */}
                        {pregunta.tipo === "verdadero_falso" && (
                            <div
                                style={{
                                    ...styles.fvContainer,
                                    flexDirection: isMobile ? "row" : "row",
                                    gap: isMobile ? "10px" : "20px",
                                }}
                            >
                                {["falso", "verdadero"].map((val) => (
                                    <div
                                        key={val}
                                        onClick={() =>
                                            updateQuestion(
                                                pregunta.id,
                                                "respuestaCorrecta",
                                                val,
                                            )
                                        }
                                        style={styles.fvRow}
                                    >
                                        {pregunta.respuestaCorrecta === val ? (
                                            <CheckCircle
                                                size={24}
                                                color="#00d1ff"
                                            />
                                        ) : (
                                            <Circle size={24} color="#fff" />
                                        )}
                                        <span style={styles.fvLabel}>
                                            {val.toUpperCase()}
                                        </span>
                                    </div>
                                ))}
                            </div>
                        )}

                        {/* ABIERTA */}
                        {pregunta.tipo === "abierta" && (
                            <div style={styles.abiertaContainer}>
                                <span style={styles.abiertaPrefix}>R.</span>
                                <div style={{ flex: 1, minWidth: 0 }}>
                                    <Input
                                        value={pregunta.respuestaTexto || ""}
                                        onChange={(e) =>
                                            updateQuestion(
                                                pregunta.id,
                                                "respuestaTexto",
                                                e.target.value,
                                            )
                                        }
                                        placeholder="Escribe la respuesta esperada..."
                                    />
                                </div>
                            </div>
                        )}
                        {/* EMPAREJAR 3D — upload + visor en un solo bloque */}
                        {pregunta.tipo === "emparejar3D" && (
                            <div style={styles.emparejar3dContainer}>
                                {/* Card de upload */}
                                {!pregunta.medioPregunta && (
                                    <label style={styles.emparejar3dUpload}>
                                        <div
                                            style={
                                                styles.emparejar3dUploadIcono
                                            }
                                        >
                                            🧊
                                        </div>
                                        <span
                                            style={
                                                styles.emparejar3dUploadTitulo
                                            }
                                        >
                                            Cargar modelo 3D
                                        </span>
                                        <span
                                            style={styles.emparejar3dUploadSub}
                                        >
                                            Formatos: .glb · .gltf · Máx 10MB
                                        </span>
                                        <div
                                            style={styles.emparejar3dUploadBtn}
                                        >
                                            SELECCIONAR ARCHIVO
                                        </div>
                                        <input
                                            type="file"
                                            accept=".glb,.gltf"
                                            style={{ display: "none" }}
                                            onChange={(e) =>
                                                handleMedio(
                                                    pregunta.id,
                                                    e.target.files?.[0] ?? null,
                                                )
                                            }
                                        />
                                    </label>
                                )}

                                {/* Card del visor con pines */}
                                {pregunta.medioPregunta?.tipo ===
                                    "modelo3d" && (
                                    <div style={styles.emparejar3dVisorCard}>
                                        {/* Header del card */}
                                        <div
                                            style={
                                                styles.emparejar3dVisorHeader
                                            }
                                        >
                                            <span
                                                style={
                                                    styles.emparejar3dVisorTitulo
                                                }
                                            >
                                                🧊{" "}
                                                {pregunta.medioPregunta.nombre}
                                            </span>
                                            <button
                                                onClick={() =>
                                                    updateQuestion(
                                                        pregunta.id,
                                                        "medioPregunta",
                                                        null,
                                                    )
                                                }
                                                style={
                                                    styles.emparejar3dCambiarBtn
                                                }
                                            >
                                                Cambiar modelo
                                            </button>
                                        </div>

                                        {/* Visor 3D */}
                                        <Visor3DDocente
                                            modelUrl={
                                                pregunta.medioPregunta.url
                                            }
                                            pines={
                                                pregunta.medioPregunta.pines ??
                                                []
                                            }
                                            onPinesChange={(nuevosPines) =>
                                                updateQuestion(
                                                    pregunta.id,
                                                    "medioPregunta",
                                                    {
                                                        ...pregunta.medioPregunta,
                                                        pines: nuevosPines,
                                                    },
                                                )
                                            }
                                        />
                                    </div>
                                )}
                            </div>
                        )}
                    </div>
                </div>
            ))}
        </div>
    );
}

const styles = {
    container: {
        width: "100%",
    },
    preguntaHeader: {
        display: "flex",
        marginTop: "30px",
        marginBottom: "15px",
    },
    aleatorioConfig: {
        display: "flex",
        flexDirection: "row",
        alignItems: "center",
        gap: "25px",
        marginRight: "auto",
        flexWrap: "nowrap",
    },
    helpBtn: {
        background: "none",
        border: "none",
        color: "#00d1ff",
        cursor: "pointer",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        padding: "5px",
    },
    helpCard: {
        position: "absolute",
        top: "40px",
        right: "180px",
        zIndex: 10,
    },
    addPreguntaBtn: {
        color: "#fff",
        fontWeight: "bold",
        gap: "8px",
        border: "none",
    },
    preguntaCard: {
        border: "1px solid",
        borderRadius: "1.25rem",
        marginBottom: "20px",
        position: "relative",
    },
    preguntaActions: {
        position: "absolute",
        top: "15px",
        right: "15px",
        zIndex: 5,
        display: "flex",
        gap: "10px",
        alignItems: "center",
    },
    infoBtn: {
        background: "none",
        border: "none",
        color: "#00d1ff",
        cursor: "pointer",
    },
    deleteBtn: {
        background: "none",
        border: "none",
        color: "#ff4d4d",
        cursor: "pointer",
    },
    preguntaGrid: {
        display: "flex",
    },
    customTextarea: {
        marginBottom: 0,
    },
    opcionesList: {
        display: "flex",
        flexDirection: "column",
        gap: "14px",
    },
    // Wrapper de cada opción
    opcionWrapper: {
        display: "flex",
        flexDirection: "column",
        gap: "8px",
    },
    // Fila 1: letra + input (siempre en fila)
    opcionFila1: {
        display: "flex",
        alignItems: "center",
        gap: "12px",
    },
    // Fila 2 en mobile: correcta + borrar debajo del input
    opcionFila2Mobile: {
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        paddingLeft: "34px", // alinear con el input (letra 22px + gap 12px)
    },
    // Desktop: correcta + borrar en la misma fila del input
    opcionFila1Desktop: {
        display: "flex",
        alignItems: "center",
        gap: "12px",
        paddingLeft: "34px",
    },
    opcionLetra: {
        fontWeight: "bold",
        fontSize: "1.1rem",
        minWidth: "22px",
        color: "#00d1ff",
    },
    correctaContainer: {
        cursor: "pointer",
        display: "flex",
        alignItems: "center",
        gap: "8px",
    },
    correctaBadge: {
        fontSize: "0.72rem",
        fontWeight: "bold",
        backgroundColor: "#fff",
        color: "#333",
        padding: "4px 10px",
        borderRadius: "8px",
    },
    addOpcionBtn: {
        color: "#fff",
        gap: "5px",
        marginTop: "6px",
        alignSelf: "flex-start",
        border: "none",
    },
    removeOpcBtn: {
        background: "none",
        border: "none",
        color: "rgba(255,255,255,0.35)",
        cursor: "pointer",
        display: "flex",
        alignItems: "center",
    },
    fvContainer: {
        display: "flex",
        alignItems: "center",
    },
    fvRow: {
        display: "flex",
        alignItems: "center",
        gap: "15px",
        cursor: "pointer",
    },
    fvLabel: {
        backgroundColor: "#fff",
        color: "#333",
        padding: "8px 10px",
        borderRadius: "10px",
        fontWeight: "bold",
        minWidth: "10vh",
        textAlign: "center",
        fontSize: "0.7rem",
    },
    abiertaContainer: {
        display: "flex",
        alignItems: "center",
        gap: "20px",
    },
    abiertaPrefix: {
        fontSize: "1.5rem",
        fontWeight: "900",
        color: "#00d1ff",
        flexShrink: 0,
    },
    medioContainer: {
        marginTop: "16px",
        display: "flex",
        flexDirection: "column",
        gap: "10px",
    },
    medioLabel: {
        fontSize: "0.72rem",
        fontWeight: "bold",
        color: "rgba(255,255,255,0.5)",
        letterSpacing: "0.05em",
    },
    medioUploadBtn: {
        display: "inline-flex",
        alignItems: "center",
        gap: "6px",
        cursor: "pointer",
        color: "#00d1ff",
        fontSize: "0.8rem",
        fontWeight: "bold",
        border: "1px dashed rgba(0,209,255,0.4)",
        borderRadius: "8px",
        padding: "8px 14px",
        width: "fit-content",
    },
    medioPreview: {
        display: "flex",
        alignItems: "center",
        gap: "12px",
    },
    emparejar3dContainer: {
        marginTop: "20px",
    },
    emparejar3dUpload: {
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        gap: "10px",
        border: "2px dashed rgba(0,209,255,0.3)",
        borderRadius: "16px",
        padding: "50px 20px",
        cursor: "pointer",
        transition: "border-color 0.2s, background 0.2s",
        background: "rgba(0,209,255,0.03)",
    },
    emparejar3dUploadIcono: {
        fontSize: "3rem",
        lineHeight: 1,
    },
    emparejar3dUploadTitulo: {
        color: "#fff",
        fontSize: "1rem",
        fontWeight: "bold",
    },
    emparejar3dUploadSub: {
        color: "#475569",
        fontSize: "0.8rem",
    },
    emparejar3dUploadBtn: {
        marginTop: "8px",
        background: "rgba(0,209,255,0.1)",
        border: "1px solid rgba(0,209,255,0.4)",
        color: "#00d1ff",
        padding: "8px 20px",
        borderRadius: "8px",
        fontSize: "0.8rem",
        fontWeight: "bold",
        letterSpacing: "0.05em",
    },
    emparejar3dVisorCard: {
        border: "1px solid rgba(0,209,255,0.2)",
        borderRadius: "16px",
        overflow: "hidden",
        background: "rgba(0,209,255,0.03)",
    },
    emparejar3dVisorHeader: {
        display: "flex",
        justifyContent: "space-between",
        alignItems: "center",
        padding: "12px 16px",
        borderBottom: "1px solid rgba(255,255,255,0.06)",
    },
    emparejar3dVisorTitulo: {
        color: "#00d1ff",
        fontSize: "0.85rem",
        fontWeight: "bold",
    },
    emparejar3dCambiarBtn: {
        background: "none",
        border: "1px solid rgba(255,255,255,0.15)",
        color: "rgba(255,255,255,0.5)",
        padding: "4px 12px",
        borderRadius: "6px",
        fontSize: "0.75rem",
        cursor: "pointer",
    },
};
