import { QRCodeSVG } from "qrcode.react";
import { useDevice } from "../../../hooks/useDevice";

const QRModal = ({
    show,
    onClose,
    title, // "Código QR" | "QR Actividad" (título principal del modal)
    subtitle, // texto bajo el título (ej: "Matemática / Mañana" o nombre actividad)
    qrUrl, // URL completa que codifica el QR
    closeLabel = "Cerrar",
}) => {
    const { isMobile } = useDevice();

    if (!show) return null;

    const qrSize = isMobile ? 200 : 250;
    const modalWidth = isMobile ? "98%" : "350px";

    return (
        <div style={styles.overlay} onClick={onClose}>
            <div
                style={{ ...styles.cyberModal, width: modalWidth }}
                onClick={(e) => e.stopPropagation()}
            >
                <div style={styles.sideGlowLeft} />
                <div style={styles.sideGlowRight} />

                <h2 style={styles.title}>{title}</h2>

                {subtitle && <p style={styles.subtitle}>{subtitle}</p>}

                <div style={styles.qrWrapper}>
                    <div style={styles.circuitDecoration} />
                    <div style={styles.qrBorderOuter}>
                        <div style={styles.qrContainer}>
                            <QRCodeSVG
                                value={qrUrl}
                                size={qrSize}
                                bgColor="#ffffff"
                                fgColor="#000000"
                            />
                        </div>
                    </div>
                </div>

                <button onClick={onClose} style={styles.closeBtn}>
                    {closeLabel}
                </button>
            </div>
        </div>
    );
};

const styles = {
    overlay: {
        position: "fixed",
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        backgroundColor: "rgba(6, 10, 26, 0.95)",
        display: "flex",
        justifyContent: "center",
        alignItems: "center",
        zIndex: 2000,
        padding: "10px",
        backdropFilter: "blur(4px)",
    },
    cyberModal: {
        background: "#16265e",
        borderRadius: "24px",
        textAlign: "center",
        border: "2px solid #00d9ff",
        boxShadow: "0 0 40px rgba(0, 217, 255, 0.3)",
        position: "relative",
        overflow: "hidden",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        boxSizing: "border-box",
    },
    sideGlowLeft: {
        position: "absolute",
        left: "-5px",
        top: "20%",
        bottom: "20%",
        width: "8px",
        background: "#ff0080",
        boxShadow: "0 0 15px #ff0080",
        borderRadius: "10px",
    },
    sideGlowRight: {
        position: "absolute",
        right: "-5px",
        top: "20%",
        bottom: "20%",
        width: "8px",
        background: "#ff0080",
        boxShadow: "0 0 15px #ff0080",
        borderRadius: "10px",
    },
    title: {
        color: "white",
        fontWeight: "bold",
        marginBottom: "-1px",
        textTransform: "uppercase",
        letterSpacing: "1px",
        marginTop: "20px",
    },
    subtitle: {
        color: "#a5b4fc",
        fontSize: "18px",
        marginBottom: "5px",
        fontWeight: "500",
        padding: "0 10px",
        maxWidth: "100%",
        wordBreak: "break-word",
    },
    qrWrapper: {
        position: "relative",
        display: "flex",
        justifyContent: "center",
        alignItems: "center",
        margin: "5px",
        width: "fit-content",
        background: "#ffffff",
        borderRadius: "10px",
    },
    circuitDecoration: {
        position: "absolute",
        width: "100%",
        height: "100%",
        border: "1px solid rgba(0, 217, 255, 0.4)",
        borderRadius: "15px",
        pointerEvents: "none",
        clipPath:
            "polygon(0% 15%, 15% 0%, 85% 0%, 100% 15%, 100% 85%, 85% 100%, 15% 100%, 0% 85%)",
    },
    qrBorderOuter: {
        padding: "10px",
        background: "rgba(0, 217, 255, 0.1)",
        borderRadius: "12px",
        border: "1px solid #00d9ff",
    },
    qrContainer: {
        background: "#ffffff",
        padding: "5px",
        borderRadius: "5px",
    },
    closeBtn: {
        marginTop: "10px",
        marginBottom: "20px",
        padding: "10px 40px",
        borderRadius: "50px",
        border: "none",
        background: "white",
        color: "#16265e",
        fontWeight: "bold",
        cursor: "pointer",
        fontSize: "14px",
        boxShadow: "0 0 15px rgba(255, 255, 255, 0.4)",
    },
};

export default QRModal;
