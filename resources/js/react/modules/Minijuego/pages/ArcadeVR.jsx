import React from "react";
import { useNavigate } from "react-router-dom";
import { Gamepad2, Trophy, ExternalLink } from "lucide-react";

export default function ArcadeVR() {
    const navigate = useNavigate();

    const games = [
        {
            id: "solarsystem",
            title: "Solar System WebXR",
            description: "Explora el sistema solar en una experiencia inmersiva WebXR.",
            image: "https://img.itch.zone/aW1nLzExNzQ2Mzg4LnBuZw==/original/nh24oM.png",
            category: "Arcade / Simulación",
            difficulty: "Media",
            path: "/vr/jugar/solarsystem",
            vrCompatible: true
        },
        {
            id: "arcade-demo",
            title: "Neon RetroBlaster",
            description: "Adéntrate en una ciudad ciberpunk y elimina los objetivos a máxima velocidad. Reflejos rápidos son tu única salvación.",
            image: "https://images.unsplash.com/photo-1550745165-9bc0b252726f?q=80&w=2000&auto=format&fit=crop",
            category: "Arcade / Disparos",
            difficulty: "Alta",
            path: "/vr/jugar/arcade-demo",
            vrCompatible: false
        }
    ];

    return (
        <div style={styles.container}>
            <header style={styles.header}>
                <div style={styles.titleGroup}>
                    <Gamepad2 size={32} color="#818cf8" />
                    <h1 style={styles.title}>Arcade y Acción Rápida</h1>
                </div>
                <p style={styles.subtitle}>Juegos rápidos y emocionantes para poner a prueba tus reflejos en el metaverso.</p>
            </header>

            <div style={styles.grid}>
                {games.map((game) => (
                    <div key={game.id} style={styles.card} className="group">
                        <div style={styles.imageContainer}>
                            <img src={game.image} alt={game.title} style={styles.image} />
                            <div style={styles.badge}>{game.category}</div>
                            {game.vrCompatible && (
                                <div style={styles.vrBadge}>VR Compatible</div>
                            )}
                        </div>
                        <div style={styles.content}>
                            <h2 style={styles.gameTitle}>{game.title}</h2>
                            <p style={styles.description}>{game.description}</p>
                            
                            <div style={styles.infoRow}>
                                <div style={styles.infoItem}>
                                    <Trophy size={14} color="#fbbf24" />
                                    <span>Dificultad: {game.difficulty}</span>
                                </div>
                            </div>

                            <button 
                                onClick={() => navigate(game.path)}
                                style={styles.playButton}
                                className="play-btn-hover"
                            >
                                Jugar Ahora
                                <ExternalLink size={18} />
                            </button>
                        </div>
                        
                        {/* Efecto Glow Hover */}
                        <div style={styles.glowEffect} className="glow-effect" />
                    </div>
                ))}
            </div>
            
            <style>
                {`
                    .group:hover .glow-effect {
                        opacity: 1 !important;
                    }
                    .group:hover {
                        transform: translateY(-8px);
                        border-color: #818cf8 !important;
                        box-shadow: 0 0 25px rgba(129, 140, 248, 0.45) !important;
                    }
                    .play-btn-hover {
                        transition: all 0.3s ease !important;
                    }
                    .play-btn-hover:hover {
                        background: #4f46e5 !important;
                        box-shadow: 0 0 15px rgba(99, 102, 241, 0.7) !important;
                        transform: scale(1.02);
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
        background: "#030712",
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
        fontSize: "32px",
        color: "white",
        fontWeight: "bold",
        margin: 0,
        letterSpacing: "0.5px",
        background: "linear-gradient(to right, #ffffff, #9ca3af)",
        WebkitBackgroundClip: "text",
        WebkitTextFillColor: "transparent",
    },
    subtitle: {
        color: "#9ca3af",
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
        transition: "all 0.3s cubic-bezier(0.4, 0, 0.2, 1)",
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
        background: "rgba(17, 24, 39, 0.8)",
        color: "#cbd5e1",
        padding: "4px 12px",
        borderRadius: "20px",
        fontSize: "12px",
        fontWeight: "bold",
        backdropFilter: "blur(4px)",
        border: "1px solid rgba(255, 255, 255, 0.1)",
    },
    vrBadge: {
        position: "absolute",
        bottom: "15px",
        left: "15px",
        background: "rgba(16, 185, 129, 0.9)",
        color: "white",
        padding: "4px 12px",
        borderRadius: "20px",
        fontSize: "11px",
        fontWeight: "800",
        textTransform: "uppercase",
        letterSpacing: "0.5px",
        backdropFilter: "blur(4px)",
        boxShadow: "0 0 12px rgba(16, 185, 129, 0.5)",
    },
    content: {
        padding: "20px",
    },
    gameTitle: {
        color: "white",
        fontSize: "22px",
        fontWeight: "bold",
        marginBottom: "10px",
    },
    description: {
        color: "#9ca3af",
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
        boxShadow: "0 4px 6px -1px rgba(99, 102, 241, 0.2)",
    },
    glowEffect: {
        position: "absolute",
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        borderRadius: "20px",
        boxShadow: "inset 0 0 15px rgba(129, 140, 248, 0.2)",
        opacity: 0,
        pointerEvents: "none",
        transition: "opacity 0.3s ease",
    }
};

