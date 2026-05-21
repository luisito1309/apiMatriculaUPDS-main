import React, { useState, useEffect, useRef } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { X, Maximize2, Minimize2, Loader2, Compass, AlertTriangle, ExternalLink } from "lucide-react";
import api from "../../../service/apiClient";

export default function GameViewVR() {
    const { gameId } = useParams();
    const navigate = useNavigate();
    const [loading, setLoading] = useState(true);
    const [isFullscreen, setIsFullscreen] = useState(false);
    const [hasError, setHasError] = useState(false);
    const containerRef = useRef(null);

    const gameUrls = {
        boulderworld: `/games/boulderworld/index.html?t=${Date.now()}`,
        solarsystem: "https://de-panther.itch.io/solar-system-webxr"
    };

    const gameUrl = gameUrls[gameId];

    // Control de scrollbars en el body y html
    useEffect(() => {
        const originalBodyOverflow = document.body.style.overflow;
        const originalHtmlOverflow = document.documentElement.style.overflow;

        document.body.style.overflow = "hidden";
        document.documentElement.style.overflow = "hidden";

        return () => {
            document.body.style.overflow = originalBodyOverflow;
            document.documentElement.style.overflow = originalHtmlOverflow;
        };
    }, []);

    // Verificación dinámica de incrustación mediante cabeceras (CSP/X-Frame-Options) a través de la API
    useEffect(() => {
        if (!gameUrl) return;

        // Si es una ruta local, asumimos que se puede incrustar directamente
        if (!gameUrl.startsWith("http://") && !gameUrl.startsWith("https://")) {
            setLoading(true);
            setHasError(false);
            return;
        }

        let isMounted = true;
        setLoading(true);

        api.get(`/check-embed?url=${encodeURIComponent(gameUrl)}`)
            .then((response) => {
                if (!isMounted) return;
                const data = response.data;
                if (data && data.embeddable === false) {
                    console.warn("La incrustación no está permitida por el sitio remoto:", gameUrl, data);
                    setHasError(true);
                    setLoading(false);
                } else {
                    console.log("Incrustación permitida preliminarmente para:", gameUrl);
                    setHasError(false);
                    // Dejamos que el iframe cargue y dispare el onLoad para ocultar el loader
                }
            })
            .catch((error) => {
                if (!isMounted) return;
                console.error("Error al verificar los encabezados de incrustación:", error);
                // Si la API falla por cualquier razón, forzamos el fallback por seguridad
                setHasError(true);
                setLoading(false);
            });

        return () => {
            isMounted = false;
        };
    }, [gameUrl]);

    // Timeout de seguridad en caso de que la carga del iframe se congele
    useEffect(() => {
        if (!loading || hasError) return;

        const timer = setTimeout(() => {
            if (loading) {
                console.warn("La carga del iframe ha tardado demasiado tiempo. Mostrando pantalla de fallback.");
                setHasError(true);
                setLoading(false);
            }
        }, 12000); // 12 segundos para dar margen a conexiones lentas

        return () => clearTimeout(timer);
    }, [loading, hasError]);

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
        <div style={styles.container} ref={containerRef} className="space-bg">
            {/* Overlay de Carga */}
            {loading && (
                <div style={styles.loaderContainer}>
                    <div style={styles.loaderIconWrapper}>
                        <Loader2 size={50} color="#818cf8" className="animate-spin" />
                        <Compass size={24} color="#a5b4fc" style={styles.compassPosition} className="animate-pulse" />
                    </div>
                    <p style={styles.loaderText}>Iniciando Experiencia Espacial...</p>
                    <p style={styles.loaderSubtext}>Conectando con el Universo WebXR</p>
                </div>
            )}

            {/* Pantalla de Error Elegante si se detecta bloqueo o error */}
            {hasError && (
                <div style={styles.errorOverlay}>
                    <div style={styles.errorCard} className="glass-panel">
                        <AlertTriangle size={56} color="#ef4444" style={{ marginBottom: "20px" }} />
                        <h2 style={styles.errorTitle}>Solar System WebXR</h2>
                        <p style={styles.errorText}>
                            Este juego no permite incrustación externa.
                        </p>
                        <div style={styles.errorActions}>
                            <a 
                                href={gameUrl} 
                                target="_blank" 
                                rel="noopener noreferrer" 
                                style={styles.externalBtn}
                                className="vr-btn-glow"
                            >
                                Abrir Juego
                                <ExternalLink size={18} />
                            </a>
                            <button 
                                onClick={handleExit} 
                                style={styles.backBtn}
                                className="back-btn-gaming"
                            >
                                Volver al Menú
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* Controles Superpuestos */}
            {!hasError && (
                <div style={styles.controls}>
                    <button 
                        onClick={toggleFullscreen} 
                        style={styles.controlBtn}
                        className="control-btn-hover"
                        title={isFullscreen ? "Salir de Pantalla Completa" : "Pantalla Completa"}
                    >
                        {isFullscreen ? <Minimize2 size={20} /> : <Maximize2 size={20} />}
                    </button>
                    <button 
                        onClick={handleExit} 
                        style={{...styles.controlBtn, ...styles.closeBtn}}
                        className="close-btn-hover"
                        title="Salir"
                    >
                        <X size={20} />
                    </button>
                </div>
            )}

            {/* Iframe del Juego */}
            {!hasError && (
                <iframe
                    src={gameUrl}
                    style={{
                        ...styles.iframe,
                        opacity: loading ? 0 : 1,
                    }}
                    allow="autoplay; fullscreen *; geolocation; microphone; camera; midi; monetization; xr-spatial-tracking; gamepad; gyroscope; accelerometer; xr; cross-origin-isolated; web-share"
                    onLoad={() => setLoading(false)}
                    scrolling="no"
                    frameBorder="0"
                />
            )}

            <style>
                {`
                    @keyframes spin {
                        from { transform: rotate(0deg); }
                        to { transform: rotate(360deg); }
                    }
                    .animate-spin {
                        animation: spin 1.2s linear infinite;
                    }
                    @keyframes pulse {
                        0%, 100% { opacity: 0.6; transform: scale(1); }
                        50% { opacity: 1; transform: scale(1.1); }
                    }
                    .animate-pulse {
                        animation: pulse 2s ease-in-out infinite;
                    }
                    .control-btn-hover:hover {
                        transform: scale(1.08);
                        background: rgba(255, 255, 255, 0.15) !important;
                        border-color: rgba(255, 255, 255, 0.4) !important;
                    }
                    .close-btn-hover:hover {
                        transform: scale(1.08);
                        background: rgba(239, 68, 68, 0.8) !important;
                        border-color: rgba(239, 68, 68, 0.6) !important;
                        box-shadow: 0 0 15px rgba(239, 68, 68, 0.5);
                    }
                    
                    /* Fondo Espacial con Estrellas */
                    .space-bg {
                        background: radial-gradient(circle at center, #0b1329 0%, #020617 100%) !important;
                        position: relative;
                        overflow: hidden;
                    }
                    .space-bg::before {
                        content: "";
                        position: absolute;
                        top: 0; left: 0; right: 0; bottom: 0;
                        background-image: 
                            radial-gradient(white, rgba(255,255,255,.2) 2px, transparent 40px),
                            radial-gradient(white, rgba(255,255,255,.15) 1px, transparent 30px),
                            radial-gradient(white, rgba(255,255,255,.1) 2px, transparent 40px);
                        background-size: 550px 550px, 350px 350px, 250px 250px;
                        background-position: 0 0, 40px 60px, 130px 270px;
                        opacity: 0.35;
                        animation: spaceMove 180s linear infinite;
                        pointer-events: none;
                        z-index: 0;
                    }
                    @keyframes spaceMove {
                        from { background-position: 0 0, 40px 60px, 130px 270px; }
                        to { background-position: 550px 550px, 390px 410px, 380px 820px; }
                    }

                    /* Panel Glassmorphic */
                    .glass-panel {
                        background: rgba(17, 24, 39, 0.75) !important;
                        backdrop-filter: blur(20px) saturate(180%) !important;
                        border: 1px solid rgba(129, 140, 248, 0.25) !important;
                        box-shadow: 0 25px 50px -12px rgba(0, 0, 0, 0.8), 0 0 40px rgba(99, 102, 241, 0.2) !important;
                    }

                    /* Botón VR Futurista */
                    .vr-btn-glow {
                        background: linear-gradient(135deg, #6366f1 0%, #4f46e5 100%) !important;
                        border: 1px solid rgba(255, 255, 255, 0.2) !important;
                        box-shadow: 0 0 20px rgba(99, 102, 241, 0.4), 0 4px 6px -1px rgba(99, 102, 241, 0.2) !important;
                        transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1) !important;
                        color: white !important;
                        text-transform: uppercase;
                        letter-spacing: 1.5px;
                        font-weight: 800 !important;
                        border-radius: 12px !important;
                    }
                    .vr-btn-glow:hover {
                        transform: scale(1.04) translateY(-2px);
                        box-shadow: 0 0 30px rgba(99, 102, 241, 0.8), 0 0 15px rgba(255, 255, 255, 0.2) !important;
                        background: linear-gradient(135deg, #818cf8 0%, #6366f1 100%) !important;
                    }
                    .vr-btn-glow:active {
                        transform: scale(0.97) translateY(0);
                    }

                    /* Botón de volver moderno */
                    .back-btn-gaming {
                        background: rgba(31, 41, 55, 0.6) !important;
                        border: 1px solid rgba(255, 255, 255, 0.08) !important;
                        color: #9ca3af !important;
                        border-radius: 12px !important;
                        transition: all 0.3s ease !important;
                    }
                    .back-btn-gaming:hover {
                        background: rgba(55, 65, 81, 0.8) !important;
                        border-color: rgba(255, 255, 255, 0.2) !important;
                        color: white !important;
                        box-shadow: 0 0 15px rgba(255, 255, 255, 0.1) !important;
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
        background: "#020617",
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
        background: "transparent",
        zIndex: 10001,
    },
    loaderIconWrapper: {
        position: "relative",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        marginBottom: "20px",
    },
    compassPosition: {
        position: "absolute",
    },
    loaderText: {
        color: "white",
        fontSize: "20px",
        fontWeight: "bold",
        letterSpacing: "1.5px",
        margin: "10px 0 5px 0",
        textTransform: "uppercase",
        textShadow: "0 0 10px rgba(129, 140, 248, 0.5)",
    },
    loaderSubtext: {
        color: "#9ca3af",
        fontSize: "14px",
        letterSpacing: "0.5px",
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
        background: "rgba(17, 24, 39, 0.6)",
        color: "white",
        border: "1px solid rgba(255, 255, 255, 0.1)",
        borderRadius: "50%",
        width: "45px",
        height: "45px",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        cursor: "pointer",
        backdropFilter: "blur(8px)",
        transition: "all 0.3s cubic-bezier(0.4, 0, 0.2, 1)",
    },
    closeBtn: {
        background: "rgba(239, 68, 68, 0.5)",
        border: "1px solid rgba(239, 68, 68, 0.3)",
    },
    iframe: {
        width: "100%",
        height: "100%",
        border: "none",
        transition: "opacity 0.8s ease-in-out",
        background: "black",
        position: "relative",
        zIndex: 1,
    },
    error: {
        color: "white",
        textAlign: "center",
        padding: "100px",
        fontSize: "24px",
        background: "#030712",
        height: "100vh",
    },
    errorOverlay: {
        position: "absolute",
        top: 0,
        left: 0,
        width: "100%",
        height: "100%",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        background: "transparent",
        zIndex: 10001,
        padding: "20px",
    },
    errorCard: {
        borderRadius: "24px",
        padding: "40px",
        maxWidth: "480px",
        width: "100%",
        textAlign: "center",
        position: "relative",
        zIndex: 10,
    },
    errorTitle: {
        color: "white",
        fontSize: "28px",
        fontWeight: "bold",
        marginBottom: "12px",
        letterSpacing: "0.5px",
        textShadow: "0 0 15px rgba(129, 140, 248, 0.3)",
    },
    errorText: {
        color: "#cbd5e1",
        fontSize: "16px",
        lineHeight: "1.6",
        marginBottom: "30px",
    },
    errorActions: {
        display: "flex",
        flexDirection: "column",
        gap: "12px",
    },
    externalBtn: {
        padding: "14px 28px",
        fontSize: "16px",
        textDecoration: "none",
    },
    backBtn: {
        padding: "14px 28px",
        fontSize: "16px",
        cursor: "pointer",
    }
};
