import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { useAuth } from "../../../context/AuthContext";
import {
    getInfoMateria,
    inscribirseMateria,
} from "../../MateriaEstudiante/services/materiaEstudiante.service";

const InscripcionQR = () => {
    const { codigoMateria } = useParams();
    const navigate = useNavigate();
    const { user } = useAuth();
    const [materia, setMateria] = useState(null);
    const [loading, setLoading] = useState(true);
    const [enviando, setEnviando] = useState(false);
    const [resultado, setResultado] = useState(null); // { tipo: 'success'|'error', mensaje }
    const [error404, setError404] = useState(false);

    const token = localStorage.getItem("token"); // o como manejes el auth

    useEffect(() => {
        getInfoMateria(codigoMateria)
            .then(({ data }) => setMateria(data.data))
            .catch((e) => {
                if (e.response?.status === 404) setError404(true);
            })
            .finally(() => setLoading(false));
    }, [codigoMateria]);

   const handleInscribirse = async () => {
       if (!token) {
           localStorage.setItem(
               "redirectAfterLogin",
               `/inscripcion/${codigoMateria}`,
           );
           navigate("/login");
           return;
       }
       setEnviando(true);
       try {
           const { data } = await inscribirseMateria(codigoMateria);
           setResultado({ tipo: "success", mensaje: data.data.mensaje });

           // ✅ Redirigir al home según rol después de 2 segundos
           const routes = {
               Admin: "/home",
               Estudiante: "/homeEstudiante",
               Docente: "/homeDocente",
           };
           setTimeout(() => {
               const rol = user?.roles?.[0];
               navigate(routes[rol] || "/homeEstudiante");
           }, 2000);
       } catch (e) {
           const msg = e.response?.data?.message ?? "Error al inscribirse.";
           setResultado({ tipo: "error", mensaje: msg });
       } finally {
           setEnviando(false);
       }
   };

    if (loading)
        return (
            <div style={s.center}>
                <span style={s.loadingText}>Cargando...</span>
            </div>
        );
    if (error404)
        return (
            <div style={s.center}>
                <span style={s.errorText}>❌ Materia no encontrada.</span>
            </div>
        );

    return (
        <div style={s.page}>
            <div style={s.card}>
                {/* Header */}
                <div style={s.header}>
                    <span style={s.badge}>📚 Inscripción</span>
                    <h1 style={s.title}>{materia?.nombreMateria}</h1>
                    <span style={s.code}>{codigoMateria}</span>
                </div>

                {/* Info */}
                <div style={s.infoGrid}>
                    <div style={s.infoItem}>
                        <span style={s.infoLabel}>Turno</span>
                        <span style={s.infoValue}>{materia?.turno}</span>
                    </div>
                    <div style={s.infoItem}>
                        <span style={s.infoLabel}>Capacidad</span>
                        <span style={s.infoValue}>
                            {materia?.capacidad} estudiantes
                        </span>
                    </div>
                    <div style={s.infoItem}>
                        <span style={s.infoLabel}>Inicio</span>
                        <span style={s.infoValue}>{materia?.fechaInicio}</span>
                    </div>
                    <div style={s.infoItem}>
                        <span style={s.infoLabel}>Fin</span>
                        <span style={s.infoValue}>{materia?.fechaFin}</span>
                    </div>
                </div>

                {/* Resultado */}
                {resultado && (
                    <div
                        style={
                            resultado.tipo === "success"
                                ? s.alertSuccess
                                : s.alertError
                        }
                    >
                        {resultado.tipo === "success" ? "✅" : "⚠️"}{" "}
                        {resultado.mensaje}
                    </div>
                )}

                {/* Botón */}
                {!resultado && (
                    <button
                        style={enviando ? s.btnDisabled : s.btn}
                        onClick={handleInscribirse}
                        disabled={enviando}
                    >
                        {enviando
                            ? "Enviando..."
                            : token
                              ? "✋ Solicitar inscripción"
                              : "🔐 Iniciar sesión para inscribirse"}
                    </button>
                )}

                {resultado?.tipo === "success" && (
                    <p style={s.hint}>
                        Tu solicitud está en espera. El docente la confirmará
                        pronto.
                    </p>
                )}
            </div>
        </div>
    );
};

const s = {
    page: {
        minHeight: "100vh",
        background: "#0a0f1e",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        padding: "20px",
    },
    card: {
        background: "#0f172a",
        border: "1px solid rgba(0,229,255,0.25)",
        borderRadius: "20px",
        padding: "32px",
        width: "100%",
        maxWidth: "440px",
        boxShadow: "0 0 40px rgba(0,229,255,0.1)",
    },
    header: { textAlign: "center", marginBottom: "24px" },
    badge: {
        display: "inline-block",
        background: "rgba(0,229,255,0.1)",
        border: "1px solid rgba(0,229,255,0.3)",
        color: "#00e5ff",
        borderRadius: "20px",
        padding: "4px 14px",
        fontSize: "12px",
        marginBottom: "12px",
    },
    title: {
        color: "white",
        fontSize: "22px",
        fontWeight: 700,
        margin: "8px 0",
    },
    code: { color: "#64748b", fontSize: "13px" },
    infoGrid: {
        display: "grid",
        gridTemplateColumns: "1fr 1fr",
        gap: "12px",
        marginBottom: "24px",
    },
    infoItem: {
        background: "rgba(255,255,255,0.03)",
        borderRadius: "10px",
        padding: "12px",
        display: "flex",
        flexDirection: "column",
        gap: "4px",
    },
    infoLabel: {
        color: "#64748b",
        fontSize: "11px",
        textTransform: "uppercase",
        letterSpacing: "0.5px",
    },
    infoValue: { color: "#e2e8f0", fontSize: "14px", fontWeight: 600 },
    alertSuccess: {
        background: "rgba(34,197,94,0.1)",
        border: "1px solid rgba(34,197,94,0.3)",
        color: "#86efac",
        borderRadius: "10px",
        padding: "12px 16px",
        fontSize: "13px",
        marginBottom: "16px",
        textAlign: "center",
    },
    alertError: {
        background: "rgba(239,68,68,0.1)",
        border: "1px solid rgba(239,68,68,0.3)",
        color: "#fca5a5",
        borderRadius: "10px",
        padding: "12px 16px",
        fontSize: "13px",
        marginBottom: "16px",
        textAlign: "center",
    },
    btn: {
        width: "100%",
        padding: "14px",
        borderRadius: "10px",
        border: "none",
        background: "rgba(0,229,255,0.15)",
        color: "#00e5ff",
        fontSize: "15px",
        fontWeight: 700,
        cursor: "pointer",
        boxShadow: "0 0 16px rgba(0,229,255,0.2)",
    },
    btnDisabled: {
        width: "100%",
        padding: "14px",
        borderRadius: "10px",
        border: "none",
        background: "rgba(255,255,255,0.05)",
        color: "#475569",
        fontSize: "15px",
        fontWeight: 700,
        cursor: "not-allowed",
    },
    hint: {
        color: "#64748b",
        fontSize: "12px",
        textAlign: "center",
        marginTop: "12px",
    },
    center: {
        minHeight: "100vh",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
    },
    loadingText: { color: "#00e5ff", fontSize: "16px" },
    errorText: { color: "#f87171", fontSize: "16px" },
};

export default InscripcionQR;
