import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
    Input,
    NumberInput,
    RadioButton,
    SearchableSelect
} from "../../../components/common/forms";
import ToastAlert, {
    notifyError,
    notifySuccess,
} from "../../../components/common/other/ToastAlert";
import { Button } from "../../../components/common/ui";
import { useDevice } from "../../../hooks/useDevice";
import api from "../../../service/apiClient";

export default function CrearMateriaHabilitadaScreen() {
    const navigate = useNavigate();
    const { isMobile, isTablet } = useDevice();
    const isCompact = isMobile || isTablet;

    const [carreras, setCarreras] = useState([]);
    const [materias, setMaterias] = useState([]);
    const [turnos, setTurnos] = useState([]);

    const [formData, setFormData] = useState({
        idCarrera: "",
        idMateria: "",
        idTurno: "",
        fechaInicio: "",
        fechaFin: "",
        capacidad: 30,
    });

    useEffect(() => {
        const fetchData = async () => {
            try {
                const [resTurnos, resCarreras] = await Promise.all([
                    api.get("/turnos"),
                    api.get("/carreras"),
                ]);
                setTurnos(resTurnos.data.data || []);
                setCarreras(resCarreras.data.data || []);
            } catch {
                notifyError("Error al cargar los datos iniciales.");
            }
        };
        fetchData();
    }, []);

    const fetchMateriasByCarrera = async (idCarrera) => {
        try {
            const res = await api.get(`/materias/carrera/${idCarrera}`);
            setMaterias(res.data.data || []);
        } catch {
            setMaterias([]);
            notifyError("Error al cargar materias.");
        }
    };

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData((prev) => ({ ...prev, [name]: value }));

        if (name === "idCarrera") {
            setMaterias([]);
            setFormData((prev) => ({ ...prev, idCarrera: value, idMateria: "" }));
            if (value) fetchMateriasByCarrera(value);
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            const response = await api.post("/materiaHabilitadas/habilitar", formData);
            if (response.data.success) {
                notifySuccess("✅ Materia habilitada creada exitosamente.");
                navigate("/materia-habilitada", {
                    state: { nuevaMateria: response.data.data },
                });
            }
        } catch (error) {
            const msg = error.response?.data?.message || "❌ Error al crear la materia.";
            notifyError(msg);
        }
    };

    // Opciones para SearchableSelect
    const carreraOptions = carreras.map((c) => ({
        value: c.id,
        label: c.nombreCarrera,
    }));

    const materiaOptions = materias.map((m) => ({
        value: m.id,
        label: m.nombreMateria,
    }));

    const turnoOptions = turnos.map((t) => ({
        value: String(t.id),
        label: t.nombreTurno,
    }));

    return (
        <div style={styles.container}>
            <div style={{
                ...styles.card,
                padding: isCompact ? "1.5rem" : "2.5rem",
                maxWidth: isCompact ? "100%" : "600px",
            }}>
                <h2 style={{
                    ...styles.title,
                    fontSize: isMobile ? "1.4rem" : "1.8rem",
                }}>
                    📘 Habilitar Materia
                </h2>

                <form onSubmit={handleSubmit} style={styles.form}>

                    {/* Carrera */}
                    <SearchableSelect
                        label="CARRERA"
                        name="idCarrera"
                        value={formData.idCarrera}
                        onChange={handleChange}
                        options={carreraOptions}
                        placeholder="Buscar carrera..."
                        required
                    />

                    {/* Materia */}
                    <SearchableSelect
                        label="MATERIA"
                        name="idMateria"
                        value={formData.idMateria}
                        onChange={handleChange}
                        options={materiaOptions}
                        placeholder={
                            formData.idCarrera
                                ? "Buscar materia..."
                                : "Seleccione carrera primero"
                        }
                        disabled={!formData.idCarrera}
                        required
                    />

                    {/* Turno */}
                    <div style={styles.formGroup}>
                        <label style={styles.label}>TURNO</label>
                        <div style={{
                            display: "flex",
                            flexDirection: "row",
                            flexWrap: "wrap",
                            gap: "12px",
                            marginTop: "6px",
                        }}>
                            {turnoOptions.map((t) => (
                                <RadioButton
                                    key={t.value}
                                    label={t.label}
                                    name="idTurno"
                                    value={t.value}
                                    checked={formData.idTurno === t.value}
                                    onChange={handleChange}
                                />
                            ))}
                        </div>
                    </div>

                    {/* Fechas — siempre en fila */}
                    <div style={{
                        display: "flex",
                        flexDirection: "row",
                        gap: "12px",
                        width: "100%",
                    }}>
                        <div style={{ flex: 1, minWidth: 0 }}>
                            <Input
                                label="FECHA INICIO"
                                name="fechaInicio"
                                type="date"
                                value={formData.fechaInicio}
                                onChange={handleChange}
                                required
                            />
                        </div>
                        <div style={{ flex: 1, minWidth: 0 }}>
                            <Input
                                label="FECHA FIN"
                                name="fechaFin"
                                type="date"
                                value={formData.fechaFin}
                                onChange={handleChange}
                                required
                            />
                        </div>
                    </div>

                    {/* Capacidad */}
                    <NumberInput
                        label="CAPACIDAD"
                        name="capacidad"
                        value={formData.capacidad}
                        min={1}
                        onChange={(val) =>
                            setFormData((prev) => ({ ...prev, capacidad: val }))
                        }
                        required
                    />

                    <Button
                        type="submit"
                        size="lg"
                        style={styles.button}
                    >
                        GUARDAR MATERIA
                    </Button>
                </form>
            </div>
            <ToastAlert />
        </div>
    );
}

const styles = {
    container: {
        display: "flex",
        justifyContent: "center",
        alignItems: "center",
        minHeight: "100vh",
        backgroundColor: "#0a0c14",
        padding: "20px",
    },
    card: {
        background: "#161b22",
        width: "100%",
        borderRadius: "15px",
        boxShadow: "0 8px 32px rgba(0, 0, 0, 0.3)",
        border: "1px solid #30363d",
    },
    title: {
        textAlign: "center",
        color: "#58a6ff",
        marginBottom: "1.5rem",
    },
    form: {
        display: "flex",
        flexDirection: "column",
        gap: "1.2rem",
    },
    formGroup: {
        display: "flex",
        flexDirection: "column",
    },
    label: {
        fontWeight: "600",
        fontSize: "0.8rem",
        color: "#c9d1d9",
        marginBottom: "4px",
    },
    button: {
        background: "linear-gradient(90deg, #238636, #2ea043)",
        color: "white",
        fontWeight: "700",
        border: "none",
        marginTop: "0.5rem",
        width: "100%",
    },
};