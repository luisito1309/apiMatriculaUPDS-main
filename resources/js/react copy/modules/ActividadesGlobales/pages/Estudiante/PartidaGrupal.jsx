import { useParams } from "react-router-dom";
import { useAuth } from "../../../../context/AuthContext";
import {
    getImagenCartaUrl,
    getImagenIslaUrl,
} from "../../../../service/file.service";
import { useIslasEquipo } from "../../../Equipo/hooks/useIslasEquipo";

const PartidaGrupal = () => {
    const { codigoActividad } = useParams();
    const { data, equipos, loading } = useIslasEquipo(codigoActividad);

    const { user } = useAuth();

    const vidaMaxima = data?.vidaMaxima; 

    const equipoDelLider =
        equipos.find((eq) => eq.lideres?.some((l) => l.id === user?.id)) ??
        null;
    const cartasDelLider = equipoDelLider?.cartas ?? [];

    return (
        <main style={styles.wrapper}>
            <div style={styles.content}>
                {/* Islas sobre el mapa */}
                {!loading &&
                    equipos.map((equipo) => (
                        <IslaToken
                            key={equipo.id}
                            equipo={equipo}
                            esLider={equipoDelLider?.id === equipo.id}
                            vidaMaxima={vidaMaxima}
                        />
                    ))}

                {/* Badge central */}
                <div style={styles.overlay}>
                    <div style={styles.badge}>⚔️ Preparando batalla...</div>
                    <div style={styles.codigo}>#{codigoActividad}</div>
                </div>

                {/* Cartas en la parte inferior */}
                {equipoDelLider && cartasDelLider.length > 0 && (
                    <div style={styles.cartasBar}>
                        <div style={styles.cartasRow}>
                            {cartasDelLider.map((carta) => (
                                <CartaToken key={carta.id} carta={carta} />
                            ))}
                        </div>
                    </div>
                )}
            </div>
        </main>
    );
};

// ── Token de isla ─────────────────────────────────────────────
const IslaToken = ({ equipo, esLider, vidaMaxima }) => {
    const { grupo, isla, nombre } = equipo;
    if (!isla || !grupo) return null;
   const porcentaje = vidaMaxima ? (equipo.vida / vidaMaxima) * 100 : 0;
    return (
        <div
            style={{
                position: "absolute",
                left: `${grupo.x}%`,
                top: `${grupo.y}%`,
                transform: "translate(-50%, -50%)",
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                gap: 2,
                zIndex: esLider ? 20 : 10,
                cursor: "default",
            }}
        >
            <div style={tokenStyles.tokenWrapper}>
                {esLider && (
                    <img
                        src="/image/auraJugadorLider.png"
                        alt="aura"
                        style={tokenStyles.auraTras}
                    />
                )}
                <div
                    style={{
                        ...tokenStyles.imgWrapper,
                        ...(esLider ? tokenStyles.imgWrapperLider : {}),
                    }}
                >
                    <img
                        src={getImagenIslaUrl(isla.codigoIsla)}
                        alt={isla.nombre}
                        style={tokenStyles.img}
                        onError={(e) => {
                            e.target.src =
                                "https://placehold.co/100x100?text=🏝️";
                        }}
                    />
                </div>
            </div>
            <div style={tokenStyles.vidaWrapper}>
                <div
                    style={{
                        ...tokenStyles.vidaBarra,
                        width: `${Math.min((equipo.vida / vidaMaxima) * 100, 100)}%`,
                        background:
                            porcentaje > 70
                                ? "linear-gradient(90deg, #22c55e, #4ade80)"
                                : porcentaje > 50
                                  ? "linear-gradient(90deg, #facc15, #fde047)"
                                  : porcentaje < 49
                                    ? "linear-gradient(90deg, #ef4444, #f87171)"
                                    : "#000000",
                    }}
                />
                <span style={tokenStyles.vidaTexto}>{equipo.vida}</span>
            </div>
            <div
                style={{
                    ...tokenStyles.label,
                    ...(esLider ? tokenStyles.labelLider : {}),
                }}
            >
                {esLider && "👑"}
                {nombre}
            </div>
        </div>
    );
};

// ── Carta ─────────────────────────────────────────────────────
const CartaToken = ({ carta }) => (
    <div style={cartaStyles.card}>
        <img
            src={getImagenCartaUrl(carta.codigoCarta)}
            alt={carta.nombreCarta}
            style={cartaStyles.img}
            onError={(e) => {
                e.target.src = "https://placehold.co/394x635?text=🃏";
            }}
        />
    </div>
);

// ── Styles ────────────────────────────────────────────────────
const styles = {
    wrapper: {
        width: "100%",
        height: "85vh",
        position: "relative",
        display: "flex",
        justifyContent: "center",
        alignItems: "center",
        overflow: "visible",
    },
    content: {
        //top: "-2vh",
        width: "98vw",
        height: "100%",
        backgroundImage: 'url("/image/CampoBatallaNuevo.png")',
        backgroundSize: "100% 105%",
        backgroundRepeat: "no-repeat",
        backgroundPosition: "center",
        position: "absolute",
        left: "50%",
        transform: "translateX(-50%)",
        borderRadius: "15px",
        overflow: "hidden",
        boxShadow: "0 20px 60px rgba(0,0,0,0.6)",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
    },
    overlay: {
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        textAlign: "center",
        paddingBottom: "10%",
        zIndex: 5,
    },
    badge: {
        background: "rgba(0, 0, 0, 0.75)",
        color: "white",
        fontSize: "24px",
        fontWeight: "700",
        padding: "16px 40px",
        borderRadius: "20px",
        backdropFilter: "blur(10px)",
        border: "1px solid rgba(255,255,255,0.15)",
        boxShadow: "0 10px 30px rgba(0,0,0,0.4)",
    },
    codigo: {
        marginTop: "12px",
        color: "rgba(255, 255, 255, 0.5)",
        fontSize: "20px", 
        fontWeight: "bold",
        letterSpacing: "3px",
    },

    // Barra de cartas pegada al fondo
    cartasBar: {
        position: "absolute",
        bottom: -20,
        left: 0,
        right: 0,
        padding: "12px 20px 16px",
        zIndex: 30,
        display: "flex",
        justifyContent: "center",
    },
    cartasRow: {
        display: "flex",
        flexDirection: "row",
        gap: 5,
        alignItems: "flex-end",
        justifyContent: "center",
        flexWrap: "nowrap",
        overflowX: "auto",
        paddingBottom: 4,
    },
};

const tokenStyles = {
    tokenWrapper: {
        position: "relative",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        width: 250,
        height: "8vh",
    },
    auraTras: {
        position: "absolute",
        width: "32vh",
        objectFit: "contain",
        zIndex: 1,
        opacity: 0.9,
        animation: "auraPulse 2.5s ease-in-out infinite",
        pointerEvents: "none",
    },
    imgWrapper: {
        position: "relative",
        width: "18vh",
        borderRadius: "50%",
        //boxShadow: "0 0px 20px rgba(0, 0, 0, 0.15)",
        overflow: "hidden",
        //background: "rgba(0, 0, 0, 0)",
        zIndex: 1,
    },

    img: {
        width: "100%",
        height: "100%",
        objectFit: "cover",
    },

    label: {
        position: "absolute",
        top: -50,
        background: "rgba(0,0,0,0.65)",
        color: "white",
        fontSize: 15,
        fontWeight: "600",
        padding: "2px 8px",

        borderRadius: 8,
        backdropFilter: "blur(4px)",
        whiteSpace: "nowrap",
        maxWidth: 300,
        overflow: "hidden",
        textOverflow: "ellipsis",
        border: "1px solid rgba(255,255,255,0.15)",
        zIndex: 4,
    },
    labelLider: {
        background: "rgb(36, 86, 251)",
        border: "1px solid rgba(251,191,36,0.5)",
        color: "#ffffff",
        fontWeight: "700",
        maxWidth: 300,
        zIndex: 4,
    },
    vidaWrapper: {
        width: "18vh",
        height: 15,
        background: "rgba(0,0,0,0.5)",
        borderRadius: 7,
        overflow: "hidden",
        position: "relative",
        border: "1px solid rgba(255,255,255,0.15)",
        zIndex: 4,
    },
    vidaBarra: {
        height: "100%",
        borderRadius: 7,
        transition: "width 0.3s ease",
        zIndex: 4,
    },
    vidaTexto: {
        position: "absolute",
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        color: "white",
        fontSize: 15,
        fontWeight: "700",
        zIndex: 4,
    },
};
const cartaStyles = {
    card: {
        flexShrink: 0,
        width: "12vh",
        borderRadius: 8,
        overflow: "hidden",
        cursor: "pointer",
        transition: "transform 0.15s ease",
    },
    img: {
        width: "100%",
        height: "100%",
        objectFit: "cover",
        display: "block",
    },
};

// Animación aura
const auraStyle = document.createElement("style");
auraStyle.textContent = `
@keyframes auraPulse {
    0%, 100% { opacity: 0.7; transform: scale(1); }
    50% { opacity: 1; transform: scale(1.08); }
}
.carta-hover:hover {
    transform: translateY(-12px) scale(1.08);
}
`;
document.head.appendChild(auraStyle);

export default PartidaGrupal;
