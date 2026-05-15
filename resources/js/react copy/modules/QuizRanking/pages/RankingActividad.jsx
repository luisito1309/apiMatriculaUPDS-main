// modules/QuizRanking/pages/RankingActividad.jsx
import { Medal, Trophy, Crown } from "lucide-react";
import { useParams } from "react-router-dom";
import Loader from "../../../components/common/ui/Loader";
import { useRankingDocente } from "../hooks/useRankingDocente";

export default function RankingActividad() {
    const { codigoActividad } = useParams();
    const { podio, resto, loading } = useRankingDocente(codigoActividad);

    if (loading)
        return <Loader theme={{ background: "rgba(255,255,255,0.05)" }} />;

    const podioConfig = [
        {
            posicion: 1,
            color: "#f59e0b",
            icon: <Crown size={28} color="#f59e0b" />,
            height: "180px",
        },
        {
            posicion: 2,
            color: "#94a3b8",
            icon: <Medal size={24} color="#94a3b8" />,
            height: "140px",
        },
        {
            posicion: 3,
            color: "#cd7c2f",
            icon: <Medal size={24} color="#cd7c2f" />,
            height: "110px",
        },
    ];

    // Reordenar podio: 2º - 1º - 3º
    const podioOrden = [podio[1], podio[0], podio[2]].filter(Boolean);
    const alturas = ["140px", "180px", "110px"];
    const colores = ["#94a3b8", "#f59e0b", "#cd7c2f"];
    const posiciones = [2, 1, 3];

    return (
        <div style={styles.wrapper}>
            <h1 style={styles.titulo}>🏆 Ranking en Vivo</h1>

            {/* PODIO */}
            {podio.length > 0 ? (
                <div style={styles.podioWrapper}>
                    {podioOrden.map((jugador, i) => (
                        <div
                            key={jugador.idUsuario}
                            style={styles.podioColumna}
                        >
                            <div style={styles.podioNombre}>
                                {jugador.usuario}
                            </div>
                            <div style={styles.podioPuntaje}>
                                {jugador.puntaje} pts
                            </div>
                            <div
                                style={{
                                    ...styles.podioBloque,
                                    height: alturas[i],
                                    background: `${colores[i]}22`,
                                    border: `2px solid ${colores[i]}`,
                                }}
                            >
                                <span
                                    style={{
                                        ...styles.podioPosicion,
                                        color: colores[i],
                                    }}
                                >
                                    #{posiciones[i]}
                                </span>
                            </div>
                        </div>
                    ))}
                </div>
            ) : (
                <div style={styles.esperando}>
                    <p style={styles.esperandoText}>
                        Esperando respuestas de los estudiantes...
                    </p>
                </div>
            )}

            {/* RESTO DEL RANKING */}
            {resto.length > 0 && (
                <div style={styles.listaWrapper}>
                    {resto.map((jugador) => (
                        <div key={jugador.idUsuario} style={styles.listaItem}>
                            <span style={styles.listaPosicion}>
                                #{jugador.posicion}
                            </span>
                            <span style={styles.listaUsuario}>
                                {jugador.usuario}
                            </span>
                            <span style={styles.listaPuntaje}>
                                {jugador.puntaje} pts
                            </span>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
}

const styles = {
    wrapper: { padding: "30px", maxWidth: "900px", margin: "0 auto" },
    titulo: {
        color: "white",
        fontSize: "28px",
        fontWeight: "900",
        textAlign: "center",
        marginBottom: "40px",
    },
    podioWrapper: {
        display: "flex",
        justifyContent: "center",
        alignItems: "flex-end",
        gap: "20px",
        marginBottom: "40px",
    },
    podioColumna: {
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        gap: "8px",
    },
    podioNombre: {
        color: "white",
        fontWeight: "bold",
        fontSize: "14px",
        textAlign: "center",
    },
    podioPuntaje: { color: "#94a3b8", fontSize: "13px" },
    podioBloque: {
        width: "100px",
        borderRadius: "12px 12px 0 0",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
    },
    podioPosicion: { fontSize: "24px", fontWeight: "900" },
    esperando: {
        textAlign: "center",
        padding: "60px 20px",
        border: "1px dashed rgba(255,255,255,0.15)",
        borderRadius: "16px",
        marginBottom: "30px",
    },
    esperandoText: { color: "#64748b", fontSize: "16px" },
    listaWrapper: { display: "flex", flexDirection: "column", gap: "10px" },
    listaItem: {
        background: "rgba(255,255,255,0.04)",
        borderRadius: "12px",
        padding: "14px 20px",
        display: "flex",
        alignItems: "center",
        gap: "15px",
        border: "1px solid rgba(255,255,255,0.08)",
    },
    listaPosicion: {
        color: "#64748b",
        fontWeight: "bold",
        fontSize: "14px",
        width: "30px",
    },
    listaUsuario: { color: "white", flex: 1, fontWeight: "600" },
    listaPuntaje: { color: "#f59e0b", fontWeight: "bold" },
};
