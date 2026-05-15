import React, { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { QRCodeSVG } from "qrcode.react";
import { Puzzle, BookOpen, Users, RotateCcw, Clock } from "lucide-react";

import Loader from "../../../../components/common/ui/Loader";
//import { getActividadByCodigoE } from "../../services/actividadService";
import { createEcho } from "../../../../service/echo";

const SalaActividadGlobal = () => {
    const { codigoActividad } = useParams();
    const [actividad, setActividad] = useState(null);
    const [loading, setLoading] = useState(true);
    const [users, setUsers] = useState([]);
     const [students, setStudents] = useState([]);

     const token = localStorage.getItem("token");
        const echo = createEcho(token);
    
        useEffect(() => {
    
            if (!actividad) return;
    
            const channel = echo.join(`actividad.${actividad.id}`)
    
                .here((users) => {
    
                    console.log("Usuarios en sala:", users);
    
                    setUsers(users);
    
                    const estudiantes = users.filter(u => u.rol === "Estudiante");
    
                    setStudents(estudiantes);
    
                })
    
                .joining((user) => {
    
                    console.log("Usuario entró:", user);
    
                    setUsers(prev => [...prev, user]);
    
                    if (user.rol === "Estudiante") {
                        setStudents(prev => [...prev, user]);
                    }
    
                })
    
                .leaving((user) => {
    
                    console.log("Usuario salió:", user);
    
                    setUsers(prev => prev.filter(u => u.id !== user.id));
    
                    if (user.rol === "Estudiante") {
                        setStudents(prev => prev.filter(u => u.id !== user.id));
                    }
    
                });
    
            return () => {
                echo.leave(`actividad.${actividad.id}`);
            };
    
        }, [actividad]);
    

    useEffect(() => {
        const fetchData = async () => {
            try {
                setLoading(true);
                const response = await getActividadByCodigoE(codigoActividad);

                // CORRECCIÓN: 'response' ya es el objeto limpio de la actividad
                // No uses response.data aquí.
                setActividad(response);

            } catch (error) {
                console.error("Error al cargar detalle:", error);
            } finally {
                setLoading(false);
            }
        };
        fetchData();
    }, [codigoActividad]);

    if (loading) return <Loader theme={{ background: "rgba(255,255,255,0.05)" }} />;
    if (!actividad) return <div style={{ color: 'white' }}>Actividad no encontrada</div>;

    const qrUrl = `${window.location.origin}/join/${actividad.codigoActividad}`;

    return (
        <main style={styles.mainWrapper}>
            <div style={styles.splitLayout}>

                {/* SECCIÓN IZQUIERDA: CARD DE INFO Y QR */}
                <section style={styles.leftPanel}>
                    <div style={styles.cardContent}>
                        <h2 style={styles.cardTitle}>{actividad.nombreActividad}</h2>
                        <p style={styles.cardDescription}>{actividad.descripcion}</p>

                        <div style={styles.statsGrid}>
                            <InfoRow icon={<Puzzle size={18} color="#4ade80" />} label="Tipo" value={actividad.tipoActividad?.nombreTipoActividad} />
                            <InfoRow icon={<BookOpen size={18} color="#60a5fa" />} label="Total de Preguntas" value={actividad.totalPreguntas} />
                             <InfoRow icon={<RotateCcw size={18} color="#818cf8" />} label="Intentos máx." value={actividad.intentoMaximo} />
                            <InfoRow icon={<Clock size={18} color="#fbbf24" />} label="Tiempo" value={`${actividad.tiempoMinutos} min`} />
                        </div>


                    </div>
                </section>

                {/* SECCIÓN DERECHA: SALA DE ESPERA */}
                <section style={styles.rightPanel}>
                    <header style={styles.lobbyHeader}>
                        <h3 style={styles.lobbyTitle}>
                            SALA DE ESPERA: <span style={styles.mutedText}>Usuarios Conectados: ({students.length}) </span>
                        </h3>
                    </header>

                    <div style={styles.usersGrid}>

                        {students.length === 0 && (
                            <div style={styles.emptyMessage}>
                                Esperando a que se unan los jugadores...
                            </div>
                        )}

                        {students.map((user) => (
                            <div key={user.id} style={styles.userCard}>
                                <div style={styles.avatar}>
                                    {user.usuario?.charAt(0).toUpperCase()}
                                </div>

                                <div style={styles.userName}>
                                    {user.usuario}
                                </div>
                            </div>
                        ))}

                    </div>
                </section>

            </div>
        </main>
    );
};

// Componente auxiliar para las filas de datos
const InfoRow = ({ icon, label, value }) => (
    <div style={styles.infoRow}>
        <div style={styles.iconLabel}>
            {icon}
            <span style={styles.labelText}>{label}</span>
        </div>
        <span style={styles.valueText}>{value}</span>
    </div>
);

const styles = {
    mainWrapper: {
        minHeight: "100vh",
         padding: "20px",
        display: "flex",
        justifyContent: "center",
        alignItems: "flex-start",
    },
    splitLayout: {
        display: "grid",
        gridTemplateColumns: "minmax(350px, 420px) 1fr",
        gap: "24px",
        width: "100%",
        maxWidth: "1400px",
    },
    leftPanel: {
        background: "linear-gradient(145deg, #275970, #3c4b63)",
        borderRadius: "20px",
        border: "1px solid rgba(0, 217, 255, 0.2)",
        padding: "30px",
        color: "white",
        boxShadow: "0 10px 30px rgba(0,0,0,0.5)",
    },
    rightPanel: {
        background: "linear-gradient(145deg, #275970, #3c4b63)",
        borderRadius: "20px",
        border: "1px solid rgba(255, 255, 255, 0.05)",
        padding: "30px",
    },
    cardTitle: { fontSize: "22px", fontWeight: "bold", marginBottom: "12px", color: "#f8fafc" },
    cardDescription: { fontSize: "14px", color: "#c5c8ca", lineHeight: "1.5", marginBottom: "20px" },
    statsGrid: { display: "flex", flexDirection: "column", gap: "12px", marginBottom: "25px" },
    infoRow: { display: "flex", justifyContent: "space-between", alignItems: "center" },
    iconLabel: { display: "flex", alignItems: "center", gap: "10px" },
    labelText: { fontSize: "14px", color: "#f8fafc" },
    valueText: { fontSize: "14px", fontWeight: "600" },
    qrContainer: {
        textAlign: "center",
        background: "rgba(255,255,255,0.03)",
        borderRadius: "16px",
        padding: "20px",
        border: "1px solid rgba(255,255,255,0.1)",
        marginBottom: "20px"
    },
    qrText: { fontSize: "11px", fontWeight: "bold", marginBottom: "10px", letterSpacing: "1px" },
    qrWhiteBox: { background: "white", padding: "10px", borderRadius: "12px", display: "inline-block" },
    buttonGroup: { display: "flex", gap: "12px" },
    btnBlue: { flex: 1, padding: "12px", borderRadius: "10px", border: "none", backgroundColor: "#2563eb", color: "white", fontWeight: "bold", cursor: "pointer" },
    btnGreen: { flex: 1, padding: "12px", borderRadius: "10px", border: "none", backgroundColor: "#16a34a", color: "white", fontWeight: "bold", cursor: "pointer" },
    lobbyTitle: { color: "white", fontSize: "18px", letterSpacing: "0.5px" },
    mutedText: { color: "#c5c8ca", fontWeight: "normal" },
    usersGrid: { marginTop: "30px", display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(150px, 1fr))", gap: "20px" },
    emptyMessage: { color: "#c5c8ca", fontSize: "14px" },
    userCard: {
        background: "rgba(255,255,255,0.05)",
        borderRadius: "12px",
        padding: "15px",
        textAlign: "center",
        border: "1px solid rgba(255,255,255,0.1)"
    },

    avatar: {
        width: "50px",
        height: "50px",
        borderRadius: "50%",
        background: "#00e5ff",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        margin: "0 auto 10px",
        fontWeight: "bold",
        fontSize: "18px",
        color: "#000"
    },

    userName: {
        color: "white",
        fontSize: "14px"
    },
};

export default SalaActividadGlobal;