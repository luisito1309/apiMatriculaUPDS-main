import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import {
    Input,
    NumberInput,
    Select,
    Textarea,
} from "../../../../components/common/forms";
import { Button } from "../../../../components/common/ui";
import { useDevice } from "../../../../hooks/useDevice";
import { useMinijuego } from "../../../Minijuego/hooks/useMinijuego";
import { useTiposActividades } from "../../../TipoActividades/hooks/useTiposActividades";
import { useCrearActividad } from "../../hooks/useCrearActividad";
import Atajos from "./atajos";
import { validarActividad } from "../../hooks/useValidarActividad";


const ActividadComponent = ({ idMateriaOfertada = null }) => {
    const { code } = useParams();

    // --- ESTADO ---
    const [showParameters, setShowParameters] = useState(false);
    const [showDescription, setShowDescription] = useState(false);
    const navigate = useNavigate();
    const { tipos, loading: loadingTipos } = useTiposActividades();
    const { guardarActividad, loading: guardando, error } = useCrearActividad();
    const { minijuego, loading: loadingMinijuegos } = useMinijuego();

const { isMobile, isTablet } = useDevice();
const isCompact = isMobile || isTablet;

    const [formData, setFormData] = useState({
        nombreActividad: "",
        descripcion: "",
        tiempoMinutos: 10,
        intentoMaximo: 1,
        puntajeActividad: 0,
        estadoActividad: "programada",
        idTipoActividad: 1,
        idMateriaOfertada: null,
        fechaHoraInicio: "",
        fechaHoraFin: "",
        preguntasAleatorias: true,
        respuestasAleatorias: true,
        idMinijuego: null,
    });
    const fechaEditable =
        Number(formData.idTipoActividad) === 2 ||
        Number(formData.idTipoActividad) === 4;
    useEffect(() => {
        if (Number(formData.idTipoActividad) === 4) {
            setPreguntas([]);
        }
    }, [formData.idTipoActividad]);
    useEffect(() => {
        const ahora = new Date();
        const minutos = ahora.getMinutes();
        const resto = minutos % 5;
        const minutosRedondeados =
            resto === 0 ? minutos : minutos + (5 - resto);
        ahora.setMinutes(minutosRedondeados);
        ahora.setSeconds(0);
        ahora.setMilliseconds(0);

        const offset = ahora.getTimezoneOffset() * 60000;
        const localISO = new Date(ahora.getTime() - offset)
            .toISOString()
            .slice(0, 16);

        setFormData((prev) => ({ ...prev, fechaHoraInicio: localISO }));
    }, []);
    const [preguntas, setPreguntas] = useState([]);

    // Actualizar idTipoActividad por defecto cuando carguen los tipos
    useEffect(() => {
        if (tipos && tipos.length > 0 && formData.idTipoActividad === "") {
            setFormData((prev) => ({ ...prev, idTipoActividad: tipos[0].id }));
        }
    }, [tipos]);

    // Calcular Fecha y Hora Final de forma automática
    // Inicializar fechaHoraInicio solo cuando el tipo lo permite
    useEffect(() => {
        const tipo = Number(formData.idTipoActividad);
        const esFechaEditable = tipo === 2 || tipo === 4;

        if (!esFechaEditable) {
            // Tipos 1 y 3: limpiar fechas
            setFormData((prev) => ({
                ...prev,
                fechaHoraInicio: "",
                fechaHoraFin: "",
            }));
            return;
        }

        // Tipos 2 y 4: inicializar con fecha actual redondeada a múltiplo de 5
        const ahora = new Date();
        const resto = ahora.getMinutes() % 5;
        if (resto !== 0) ahora.setMinutes(ahora.getMinutes() + (5 - resto));
        ahora.setSeconds(0);
        ahora.setMilliseconds(0);

        const offset = ahora.getTimezoneOffset() * 60000;
        const localISO = new Date(ahora.getTime() - offset)
            .toISOString()
            .slice(0, 16);

        setFormData((prev) => ({ ...prev, fechaHoraInicio: localISO }));
    }, [formData.idTipoActividad]);

    const handleNumberChange = (name, value) => {
        // Permitimos que esté vacío mientras escribe
        if (value === "") {
            setFormData((prev) => ({ ...prev, [name]: "" }));
            return;
        }

        setFormData((prev) => ({
            ...prev,
            [name]: Number(value),
        }));
    };

    // Fecha mínima (hoy - 3 días)
    const getMinFecha = () => {
        const hoy = new Date();
        hoy.setDate(hoy.getDate() - 3);
        return hoy.toISOString().split("T")[0];
    };

    // Fecha máxima (hoy + 30 días)
    const getMaxFecha = () => {
        const fechaMax = new Date();
        fechaMax.setDate(fechaMax.getDate() + 30);
        return fechaMax.toISOString().split("T")[0];
    };

    // --- MANEJADORES ---
    const handleChange = (e) => {
        let { name, value } = e.target;

        // Forzar minutos a múltiplos de 5 en fechaHoraInicio (0, 5, 10, 15...)
        if (name === "fechaHoraInicio" && value) {
            const dateObj = new Date(value);
            if (!isNaN(dateObj.getTime())) {
                const minutes = dateObj.getMinutes();
                const remainder = minutes % 5;
                if (remainder !== 0) {
                    const roundedMinutes =
                        remainder < 3
                            ? minutes - remainder
                            : minutes + (5 - remainder);
                    dateObj.setMinutes(roundedMinutes);
                    const offset = dateObj.getTimezoneOffset() * 60000;
                    value = new Date(dateObj.getTime() - offset)
                        .toISOString()
                        .slice(0, 16);
                }
            }
        }

        setFormData({ ...formData, [name]: value });
    };

    const handleGuardar = async () => {
        // 🔥 VALIDACIÓN LARAVEL CLONADA
        const erroresValidacion = validarActividad(formData, preguntas);

        if (erroresValidacion.length > 0) {
            alert(erroresValidacion.join("\n"));
            return;
        }

        const payload = {
            ...formData,
            tiempoMinutos: Number(formData.tiempoMinutos),
            intentoMaximo: Number(formData.intentoMaximo),
            puntajeActividad: Number(formData.puntajeActividad),
            idMateriaOfertada: idMateriaOfertada ?? null,
            preguntas,
        };

        try {
            await guardarActividad(payload);

            alert("¡Actividad creada correctamente!");

            const destino = code
                ? `/ver-detalle-MateriaH/${code}`
                : "/actividades-globales";

            navigate(destino);
        } catch (err) {
            console.error(err);
            alert("Error al guardar");
        }
    };

    // --- RENDER ---
    const Switch = ({ label, checked, onChange }) => (
        <div style={styles.toggleContainer}>
            <div
                onClick={() => onChange(!checked)}
                style={{
                    ...styles.switchBase,
                    backgroundColor: checked ? "#00d1ff" : "#444",
                }}
            >
                <div
                    style={{
                        ...styles.switchHandle,
                        left: checked ? "26px" : "4px",
                    }}
                />
            </div>
            <span style={styles.toggleLabel}>{label}</span>
        </div>
    );

    const statusOptions = [
        { value: "programada", label: "Programado" },
        { value: "borrador", label: "borrador" },
        { value: "en_curso", label: "en curso" },
        { value: "finalizada", label: "finalizada" },
        { value: "cancelada", label: "cancelada" },
    ];

    const typeOptions = (tipos || []).map((t) => ({
        value: t.id,
        label: t.nombreTipoActividad,
    }));

    return (
        <div style={styles.container}>
            {/* Header */}
            <div style={styles.headerContainer}>
                <div style={styles.accentBar}></div>
                <h1 style={styles.mainTitle}>CREAR NUEVA ACTIVIDAD</h1>
            </div>

            {/* Parámetros Section */}
            <div style={styles.sectionHeader}>
                <h2 style={styles.subTitle}>PARAMETROS</h2>
                <Switch
                    label="MOSTRAR"
                    checked={showParameters}
                    onChange={setShowParameters}
                />
            </div>

            {showParameters && (
                <div style={styles.paramsWrapper}>
                    <div style={styles.formGrid}>
                        <div style={{ flex: 1, minWidth: "120px" }}>
                            <NumberInput
                                label="TIEMPO (MIN)"
                                name="tiempoMinutos"
                                value={formData.tiempoMinutos}
                                onChange={(val) =>
                                    handleNumberChange("tiempoMinutos", val)
                                }
                            />
                        </div>
                        <div style={{ flex: 1, minWidth: "120px" }}>
                            <NumberInput
                                label="INTENTOS"
                                name="intentoMaximo"
                                value={formData.intentoMaximo}
                                onChange={(val) =>
                                    handleNumberChange("intentoMaximo", val)
                                }
                            />
                        </div>
                        <div style={{ flex: 1, minWidth: "120px" }}>
                            <NumberInput
                                label="PUNTAJE ACTIVIDAD "
                                name=" puntajeActividad"
                                value={formData.puntajeActividad}
                                onChange={(val) =>
                                    handleNumberChange(" puntajeActividad", val)
                                }
                            />
                        </div>

                        <div style={{ flex: 1, minWidth: "200px" }}>
                            <Select
                                label="ESTADO"
                                name="estadoActividad"
                                value={formData.estadoActividad}
                                options={statusOptions}
                                onChange={handleChange}
                            />
                        </div>

                        <div style={{ flex: 1, minWidth: "250px" }}>
                            <Select
                                label="TIPO ACTIVIDAD"
                                name="idTipoActividad"
                                value={formData.idTipoActividad}
                                options={typeOptions}
                                placeholder={
                                    loadingTipos
                                        ? "Cargando..."
                                        : "Seleccione tipo"
                                }
                                onChange={handleChange}
                            />
                        </div>

                        {Number(formData.idTipoActividad) === 4 && (
                            <div style={{ flex: 1, minWidth: "250px" }}>
                                <Select
                                    label="MINIJUEGO"
                                    name="idMinijuego"
                                    value={formData.idMinijuego ?? ""}
                                    options={(minijuego || []).map((m) => ({
                                        value: m.id,
                                        label: m.nombreMinijuego,
                                    }))}
                                    placeholder={
                                        loadingMinijuegos
                                            ? "Cargando..."
                                            : "Seleccione minijuego"
                                    }
                                    onChange={handleChange}
                                />
                            </div>
                        )}
                    </div>
                </div>
            )}
            <div style={styles.dateGrid}>
                <div
                    style={{
                        display: "flex",
                        flexDirection: "row", // ← siempre fila
                        justifyContent: "flex-end",
                        gap: "12px",
                        alignItems: "flex-end",
                        marginTop: "15px",
                        width: "100%",
                    }}
                >
                    <div
                        style={{
                            flex: isCompact ? "1" : "0 0 48vh",
                            minWidth: 0,
                        }}
                    >
                        <Input
                            label="FECHA HORA INICIO"
                            name="fechaHoraInicio"
                            type="datetime-local"
                            value={formData.fechaHoraInicio}
                            onChange={handleChange}
                            min={`${getMinFecha()}T00:00`}
                            max={`${getMaxFecha()}T23:59`}
                            disabled={!fechaEditable}
                            style={{ opacity: fechaEditable ? 1 : 0.4 }}
                        />
                    </div>

                    <div
                        style={{
                            flex: isCompact ? "1" : "0 0 48vh",
                            minWidth: 0,
                        }}
                    >
                        <Input
                            label="FECHA HORA FIN"
                            name="fechaHoraFin"
                            type="datetime-local"
                            value={formData.fechaHoraFin}
                            onChange={handleChange}
                            disabled={!fechaEditable}
                            style={{ opacity: fechaEditable ? 1 : 0.4 }}
                        />
                    </div>
                </div>
            </div>
            {/* Nombre Actividad */}
            <div style={{ marginTop: "20px" }}>
                <Input
                    label="NOMBRE ACTIVIDAD"
                    name="nombreActividad"
                    value={formData.nombreActividad}
                    onChange={handleChange}
                    placeholder="Escribe el nombre de la actividad..."
                    required
                />
            </div>

            {/* Descripción Section */}
            <div style={{ ...styles.sectionHeader, marginTop: "20px" }}>
                <h2 style={styles.subTitle}>DESCRIPCION</h2>
                <Switch
                    label="MOSTRAR"
                    checked={showDescription}
                    onChange={setShowDescription}
                />
            </div>

            {showDescription && (
                <div style={{ marginTop: "5px" }}>
                    <Textarea
                        name="descripcion"
                        value={formData.descripcion}
                        onChange={handleChange}
                        placeholder="Escribe una descripción..."
                        rows={3}
                    />
                </div>
            )}

            {/* Componente Delegado para Preguntas con Atajos y Atajos */}
            {Number(formData.idTipoActividad) !== 4 && (
                <Atajos
                    preguntas={preguntas}
                    setPreguntas={setPreguntas}
                    preguntasAleatorias={formData.preguntasAleatorias}
                    setPreguntasAleatorias={(val) =>
                        setFormData({ ...formData, preguntasAleatorias: val })
                    }
                    respuestasAleatorias={formData.respuestasAleatorias}
                    setRespuestasAleatorias={(val) =>
                        setFormData({ ...formData, respuestasAleatorias: val })
                    }
                />
            )}

            <div style={styles.footer}>
                <Button
                    size="lg"
                    style={{
                        ...styles.saveBtn,
                        opacity: guardando ? 0.7 : 1,
                        cursor: guardando ? "not-allowed" : "pointer",
                    }}
                    onClick={handleGuardar}
                    disabled={guardando}
                >
                    GUARDAR
                </Button>
            </div>
        </div>
    );
};;

const styles = {
    container: {
        width: "100%",
        minHeight: "100vh",
    },
    headerContainer: {
        display: "flex",
        alignItems: "center",
        marginBottom: "30px",
    },
    accentBar: {
        width: "12px",
        height: "60px",
        backgroundColor: "#00d1ff",
        marginRight: "20px",
    },
    mainTitle: {
        fontSize: "2rem",
        fontWeight: "900",
        margin: 0,
        letterSpacing: "2px",
        color: "#fff",
    },
    sectionHeader: {
        display: "flex",
        alignItems: "center",
        gap: "20px",
        marginBottom: "15px",
        marginTop: "20px",
    },
    subTitle: {
        fontSize: "1.4rem",
        fontWeight: "bold",
        margin: 0,
        color: "#fff",
    },
    paramsWrapper: {
        backgroundColor: "rgba(255,255,255,0.05)",
        padding: "25px",
        borderRadius: "1.25rem",
        marginBottom: "20px",
        border: "1px solid rgba(255,255,255,0.1)",
    },
    formGrid: {
        display: "flex",
        gap: "20px",
        flexWrap: "wrap",
        marginBottom: "20px",
        alignItems: "flex-end",
    },
    dateGrid: {
        display: "flex",
        flexDirection: "row",
        justifyContent: "flex-end",
        gap: "12px",
        alignItems: "flex-end",
        marginTop: "15px",
    },
    toggleContainer: {
        display: "flex",
        alignItems: "center",
        gap: "10px",
    },
    switchBase: {
        width: "56px",
        height: "28px",
        borderRadius: "14px",
        position: "relative",
        cursor: "pointer",
        transition: "0.3s",
        border: "1px solid rgba(255,255,255,0.2)",
    },
    switchHandle: {
        width: "24px",
        height: "20px",
        backgroundColor: "#fff",
        borderRadius: "12px",
        position: "absolute",
        top: "3px",
        transition: "0.3s",
    },
    toggleLabel: {
        fontSize: "0.8rem",
        fontWeight: "bold",
        color: "#fff",
    },
    footer: {
        marginTop: "40px",
        display: "flex",
        justifyContent: "center",
        paddingBottom: "40px",
    },
    saveBtn: {
        minWidth: "250px",
        background: "linear-gradient(90deg, #00d1ff, #0072ff)",
        border: "none",
        fontWeight: "bold",
        color: "#fff",
        boxShadow: "0 4px 15px rgba(0, 209, 255, 0.3)",
    },
};

export default ActividadComponent;
