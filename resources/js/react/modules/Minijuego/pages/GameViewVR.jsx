import React, { useState, useEffect, useRef } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { X, Maximize2, Minimize2, Loader2 } from "lucide-react";

export default function GameViewVR() {
    const { gameId } = useParams();
    const navigate = useNavigate();
    const [loading, setLoading] = useState(true);
    const [isFullscreen, setIsFullscreen] = useState(false);
    const containerRef = useRef(null);

    const gameUrls = {
        boulderworld: `/games/boulderworld/index.html?t=${Date.now()}`
    };

    const gameUrl = gameUrls[gameId];

    useEffect(() => {
        const handleFullscreenChange = () => {
            setIsFullscreen(!!document.fullscreenElement);
        };
        document.addEventListener("fullscreenchange", handleFullscreenChange);
        return () => document.removeEventListener("fullscreenchange", handleFullscreenChange);
    }, []);

    const toggleFullscreen = () => {
        if (!document.fullscreenElement) {
            containerRef.current?.requestFullscreen().catch(err => {
                console.error(`Error attempting to enable fullscreen: ${err.message}`);
            });
        } else {
            document.exitFullscreen();
        }
    };

    const handleExit = () => {
        if (document.fullscreenElement) {
            document.exitFullscreen();
        }
        navigate(-1);
    };

    if (!gameUrl) {
        return <div style={styles.error}>Juego no encontrado</div>;
    }

    return (
        <div style={styles.container} ref={containerRef}>
            {/* Overlay de Carga */}
            {loading && (
                <div style={styles.loaderContainer}>
                    <Loader2 size={50} color="#6366f1" className="animate-spin" />
                    <p style={styles.loaderText}>Iniciando Experiencia VR...</p>
                </div>
            )}

            {/* Controles Superpuestos */}
            <div style={styles.controls}>
                <button 
                    onClick={toggleFullscreen} 
                    style={styles.controlBtn}
                    title={isFullscreen ? "Salir de Pantalla Completa" : "Pantalla Completa"}
                >
                    {isFullscreen ? <Minimize2 size={20} /> : <Maximize2 size={20} />}
                </button>
                <button 
                    onClick={handleExit} 
                    style={{...styles.controlBtn, ...styles.closeBtn}}
                    title="Salir"
                >
                    <X size={20} />
                </button>
            </div>

            {/* Iframe del Juego */}
            <iframe
                src={gameUrl}
                style={{
                    ...styles.iframe,
                    opacity: loading ? 0 : 1,
                }}
                allow="xr-spatial-tracking; fullscreen"
                onLoad={() => setLoading(false)}
                scrolling="no"
                frameBorder="0"
            />

            <style>
                {`
                    @keyframes spin {
                        from { transform: rotate(0deg); }
                        to { transform: rotate(360deg); }
                    }
                    .animate-spin {
                        animation: spin 1s linear infinite;
                    }
                    .control-btn-hover:hover {
                        transform: scale(1.1);
                        background: rgba(255, 255, 255, 0.2) !important;
                    }
                    .close-btn-hover:hover {
                        transform: scale(1.1);
                        background: rgba(239, 68, 68, 0.8) !important;
                    }
                `}
            </style>
        </div>
    );
}

const styles = {
    container: {
        position: "fixed",
        top: 0,
        left: 0,
        width: "100vw",
        height: "100vh",
        background: "black",
        zIndex: 10000,
        overflow: "hidden",
    },
    loaderContainer: {
        position: "absolute",
        top: 0,
        left: 0,
        width: "100%",
        height: "100%",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        background: "#0a0c14",
        zIndex: 10001,
        transition: "opacity 0.5s ease",
    },
    loaderText: {
        marginTop: "20px",
        color: "white",
        fontSize: "18px",
        fontWeight: "bold",
        letterSpacing: "1px",
    },
    controls: {
        position: "absolute",
        top: "20px",
        right: "20px",
        zIndex: 10002,
        display: "flex",
        gap: "15px",
    },
    controlBtn: {
        background: "rgba(0, 0, 0, 0.5)",
        color: "white",
        border: "1px solid rgba(255, 255, 255, 0.2)",
        borderRadius: "50%",
        width: "45px",
        height: "45px",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        cursor: "pointer",
        backdropFilter: "blur(4px)",
        transition: "all 0.2s ease",
    },
    closeBtn: {
        background: "rgba(239, 68, 68, 0.6)",
        border: "1px solid rgba(239, 68, 68, 0.4)",
    },
    iframe: {
        width: "100%",
        height: "100%",
        border: "none",
        transition: "opacity 0.8s ease",
    },
    error: {
        color: "white",
        textAlign: "center",
        padding: "100px",
        fontSize: "24px",
    }
};
