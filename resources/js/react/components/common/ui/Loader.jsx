import React from "react";
import Logo from "./Logo";
// Sube niveles hasta llegar a public o usa la ruta relativa desde el componente
import logoImg from "../../../../../../public/image/logoUpdsSFa.png";
const Loader = ({ theme, fontFamily }) => {

    const petalColors = [
        "#90cdf4", "#fdd9b5", "#fcdfe1", "#ffb3c9",
        "#fccde1", "#c3bef0", "#dfb7e8", "#f5c6b9",
        "#fedda4", "#f9f9ca", "#bef1cc", "#98f0e0"
    ];

    return (
        <div
            style={{
                ...styles.overlay,
                backgroundColor: theme?.background || "#000",
                fontFamily
            }}
        >
            <style>
                {`
                @keyframes spinCustom {
                    from { transform: rotate(0deg); }
                    to { transform: rotate(360deg); }
                }

                @keyframes pulseBar {
                    0% { left: -100%; }
                    100% { left: 100%; }
                }

                .petal-container {
                    animation: spinCustom 10s linear infinite;
                }
                `}
            </style>

            <div style={styles.container}>

                {/* Pétalos */}
                <div className="petal-container" style={styles.petalWrapper}>
                    {petalColors.map((color, i) => (
                        <div
                            key={i}
                            style={{
                                ...styles.petal,
                                borderColor: color,
                                boxShadow: `0 0 10px ${color}`,
                                transform: `rotate(${i * 30}deg) translateY(-110px)`
                            }}
                        />
                    ))}
                </div>

                {/* Logo reutilizable */}
                <div style={styles.glassCard}>
                    {/* En Loader.jsx */}
                    <Logo
                        size={"xl"}
                        shape="rounded"
                        src={logoImg}
                        text="UPDS"
                        width="180px"
                    />
                </div>

                {/* Footer */}
                <div style={styles.footer}>
                    <p style={{ ...styles.loadingText, color: "#c292ff" }}>
                        CARGANDO
                    </p>
                    <div style={styles.loadingBar}>
                        <div style={styles.barProgress}></div>
                    </div>
                </div>

            </div>
        </div>
    );
};

const styles = {
    overlay: {
        position: "fixed",
        inset: 0,
        display: "flex",
        justifyContent: "center",
        alignItems: "center",
        zIndex: 9999,
    },
    container: {
        position: "relative",
        width: "350px",
        height: "350px",
        display: "flex",
        justifyContent: "center",
        alignItems: "center",
    },
    petalWrapper: {
        position: "absolute",
        width: "100%",
        height: "100%",
        display: "flex",
        justifyContent: "center",
        alignItems: "center",
    },
    petal: {
        position: "absolute",
        width: "22px",
        height: "65px",
        borderRadius: "12px",
        borderWidth: "1.5px",
        borderStyle: "solid",
        backgroundColor: "rgba(255,255,255,0.05)",
    },
    glassCard: {
        width: "170px",
        height: "170px",
        background: "rgba(255, 255, 255, 0.1)",
        backdropFilter: "blur(15px)",
        WebkitBackdropFilter: "blur(15px)",
        borderRadius: "20px",
        border: "1px solid rgba(255, 255, 255, 0.3)",
        display: "flex",
        justifyContent: "center",
        alignItems: "center",
        boxShadow: "0 8px 32px rgba(0, 0, 0, 0.37)",
        zIndex: 10,
    },
    footer: {
        position: "absolute",
        bottom: "-60px",
        textAlign: "center",
    },
    loadingText: {
        fontSize: "18px",
        fontWeight: "bold",
        letterSpacing: "4px",
        marginBottom: "8px",
        textShadow: "0 0 8px rgba(194, 146, 255, 0.6)",
    },
    loadingBar: {
        width: "130px",
        height: "6px",
        border: "1px solid #c292ff",
        borderRadius: "10px",
        position: "relative",
        overflow: "hidden",
        margin: "0 auto",
    },
    barProgress: {
        position: "absolute",
        width: "50%",
        height: "100%",
        backgroundColor: "#c292ff",
        boxShadow: "0 0 10px #c292ff",
        animation: "pulseBar 1.5s infinite linear",
    },
};

export default Loader;