import React from "react";
import Typography from "../../../components/common/ui/Typography";
import { useDevice } from "../../../hooks/useDevice";

const RankingList = ({ items, pagination, onPageChange }) => {
    const { isMobile } = useDevice();
    if (!items || items.length === 0) return null;

    const styles = {
        container: {
            width: "100%",
            maxWidth: "900px",
            margin: "20px auto",
            padding: "0 10px"
        },
        tableCard: {
            background: "rgba(30, 41, 59, 0.5)",
            backdropFilter: "blur(10px)",
            borderRadius: "16px",
            padding: "20px",
            border: "1px solid rgba(255, 255, 255, 0.1)",
            boxShadow: "0 10px 30px rgba(0,0,0,0.3)"
        },
        table: {
            width: "100%",
            borderCollapse: "collapse",
        },
        th: {
            textAlign: "left",
            padding: "12px",
            color: "#94a3b8",
            fontSize: "14px",
            textTransform: "uppercase",
            letterSpacing: "1px",
            borderBottom: "1px solid rgba(255, 255, 255, 0.05)"
        },
        tr: {
            borderBottom: "1px solid rgba(255, 255, 255, 0.02)",
            transition: "background 0.2s"
        },
        td: {
            color: "#e2e8f0"
        },
        nameContainer: {
            maxWidth: isMobile ? "120px" : "250px",
            wordBreak: "break-word",
            lineHeight: "1.2"
        },
        combinedBadge: {
            background: "rgba(59, 130, 246, 0.2)",
            color: "#60a5fa",
            borderRadius: "8px",
            fontWeight: "bold",
            display: "inline-block",
            textAlign: "center"
        },
        pagination: {
            marginTop: "20px",
            display: "flex",
            justifyContent: "center",
            alignItems: "center",
            gap: isMobile ? "10px" : "20px"
        },
        pageBtn: {
            background: "rgba(59, 130, 246, 0.1)",
            border: "1px solid rgba(59, 130, 246, 0.3)",
            color: "white",
            padding: isMobile ? "4px 10px" : "6px 15px",
            borderRadius: "8px",
            cursor: "pointer",
            fontSize: isMobile ? "11px" : "13px",
            transition: "all 0.2s"
        },
        pageInfo: {
            color: "#94a3b8",
            fontSize: isMobile ? "11px" : "13px"
        }
    };

    return (
        <div style={{ ...styles.container, padding: isMobile ? "0 5px" : "0 10px" }}>
            <div style={{ ...styles.tableCard, padding: isMobile ? "10px" : "20px" }}>
                <table style={styles.table}>
                    <thead>
                        <tr>
                            <th style={{ ...styles.th, width: isMobile ? "40px" : "60px", padding: isMobile ? "8px" : "12px" }}>#</th>
                            <th style={{ ...styles.th, padding: isMobile ? "8px" : "12px" }}>Estudiante</th>
                            <th style={{ ...styles.th, padding: isMobile ? "8px" : "12px", textAlign: isMobile ? "right" : "center" }}>Puntaje / Tiempo</th>
                        </tr>
                    </thead>
                    <tbody>
                        {items.map((item) => {
                            const globalPos = item.posicion;
                            return (
                                <tr key={item.actividadEstudianteId}>
                                    <td style={{ ...styles.td, fontSize: isMobile ? "12px" : "15px", padding: isMobile ? "10px 5px" : "15px 12px" }}>{globalPos}º</td>
                                    <td style={{ ...styles.td, fontSize: isMobile ? "12px" : "15px", padding: isMobile ? "10px 5px" : "15px 12px" }}>
                                        <div style={styles.nameContainer}>
                                            {item.nombreEstudiante || item.usuarioEstudiante}
                                            {/* {estudiante.nombreEstudiante || estudiante.usuarioEstudiante} */}
                                        </div>
                                    </td>
                                    <td style={{ ...styles.td, textAlign: isMobile ? "right" : "center", padding: isMobile ? "10px 5px" : "15px 12px" }}>
                                        <span style={{ 
                                            ...styles.combinedBadge, 
                                            fontSize: isMobile ? "11px" : "14px",
                                            padding: isMobile ? "4px 8px" : "6px 14px",
                                            minWidth: isMobile ? "90px" : "140px"
                                        }}>
                                            {Math.round(item.totalPuntaje) + ' pts'} - {item.tiempoTotal}
                                        </span>
                                    </td>
                                </tr>
                            );
                        })}
                    </tbody>
                </table>

                {pagination && pagination.lastPage > 1 && (
                    <div style={styles.pagination}>
                        <button 
                            disabled={pagination.currentPage === 1}
                            onClick={() => onPageChange(pagination.currentPage - 1)}
                            style={styles.pageBtn}
                        >
                            Anterior
                        </button>
                        <span style={styles.pageInfo}>
                            Página {pagination.currentPage} de {pagination.lastPage}
                        </span>
                        <button 
                            disabled={pagination.currentPage === pagination.lastPage}
                            onClick={() => onPageChange(pagination.currentPage + 1)}
                            style={styles.pageBtn}
                        >
                            Siguiente
                        </button>
                    </div>
                )}
            </div>
        </div>
    );
};

export default RankingList;
