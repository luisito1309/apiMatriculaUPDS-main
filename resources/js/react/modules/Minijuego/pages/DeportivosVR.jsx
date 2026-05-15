import React from "react";
import { useNavigate } from "react-router-dom";
import { Activity, Trophy, ExternalLink } from "lucide-react";

export default function DeportivosVR() {
    const navigate = useNavigate();

    const games = [
        {
            id: "boulderworld",
            title: "BoulderWorld VR",
            description: "Desafía la gravedad en este simulador de escalada futurista. Pon a prueba tu agilidad física y mental en entornos de baja gravedad.",
            image: "/images/games/boulderworld.png",
            category: "Escalada / Deporte",
            difficulty: "Media",
            path: "/vr/jugar/boulderworld"
        }
    ];

    return (
        <div style={styles.container}>
            <header style={styles.header}>
                <div style={styles.titleGroup}>
                    <Activity size={32} color="#6366f1" />
                    <h1 style={styles.title}>Deportivos y Habilidad Física</h1>
                </div>
                <p style={styles.subtitle}>Experiencias inmersivas para potenciar tu rendimiento físico en el metaverso.</p>
            </header>

            <div style={styles.grid}>
                {games.map((game) => (
                    <div key={game.id} style={styles.card} className="group">
                        <div style={styles.imageContainer}>
                            <img src={game.image} alt={game.title} style={styles.image} />
                            <div style={styles.badge}>{game.category}</div>
                        </div>
                        <div style={styles.content}>
                            <h2 style={styles.gameTitle}>{game.title}</h2>
                            <p style={styles.description}>{game.description}</p>
                            
                            <div style={styles.infoRow}>
                                <div style={styles.infoItem}>
                                    <Trophy size={14} color="#f59e0b" />
                                    <span>Dificultad: {game.difficulty}</span>
                                </div>
                            </div>

                            <button 
                                onClick={() => navigate(game.path)}
                                style={styles.playButton}
                            >
                                Jugar Ahora
                                <ExternalLink size={18} />
                            </button>
                        </div>
                        
                        {/* Efecto Glow Hover */}
                        <div style={styles.glowEffect} />
                    </div>
                ))}
            </div>
            
            <style>
                {`
                    .group:hover div {
                        opacity: 1 !important;
                    }
                    .group:hover {
                        transform: translateY(-5px);
                        border-color: #6366f1 !important;
                    }
                `}
            </style>
        </div>
    );
}

const styles = {
    container: {
        padding: "30px",
        minHeight: "100vh",
        background: "#0a0c14",
    },
    header: {
        marginBottom: "40px",
    },
    titleGroup: {
        display: "flex",
        alignItems: "center",
        gap: "15px",
        marginBottom: "10px",
    },
    title: {
        fontSize: "28px",
        color: "white",
        fontWeight: "bold",
        margin: 0,
    },
    subtitle: {
        color: "#94a3b8",
        fontSize: "16px",
    },
    grid: {
        display: "grid",
        gridTemplateColumns: "repeat(auto-fill, minmax(320px, 1fr))",
        gap: "30px",
    },
    card: {
        background: "#111827",
        borderRadius: "20px",
        overflow: "hidden",
        border: "1px solid #1f2937",
        transition: "all 0.3s ease",
        position: "relative",
    },
    imageContainer: {
        height: "200px",
        position: "relative",
        overflow: "hidden",
    },
    image: {
        width: "100%",
        height: "100%",
        objectFit: "cover",
    },
    badge: {
        position: "absolute",
        top: "15px",
        right: "15px",
        background: "rgba(99, 102, 241, 0.9)",
        color: "white",
        padding: "4px 12px",
        borderRadius: "20px",
        fontSize: "12px",
        fontWeight: "bold",
        backdropFilter: "blur(4px)",
    },
    content: {
        padding: "20px",
    },
    gameTitle: {
        color: "white",
        fontSize: "20px",
        fontWeight: "bold",
        marginBottom: "10px",
    },
    description: {
        color: "#94a3b8",
        fontSize: "14px",
        lineHeight: "1.6",
        marginBottom: "20px",
        height: "65px",
        overflow: "hidden",
    },
    infoRow: {
        display: "flex",
        gap: "15px",
        marginBottom: "20px",
    },
    infoItem: {
        display: "flex",
        alignItems: "center",
        gap: "6px",
        color: "#cbd5e1",
        fontSize: "13px",
    },
    playButton: {
        width: "100%",
        padding: "12px",
        background: "#6366f1",
        color: "white",
        border: "none",
        borderRadius: "12px",
        fontSize: "16px",
        fontWeight: "bold",
        cursor: "pointer",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        gap: "10px",
        transition: "background 0.2s ease",
    },
    glowEffect: {
        position: "absolute",
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        boxShadow: "0 0 20px rgba(99, 102, 241, 0.3)",
        opacity: 0,
        pointerEvents: "none",
        transition: "opacity 0.3s ease",
    }
};
