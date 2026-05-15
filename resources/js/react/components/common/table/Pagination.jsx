// components/common/table/Pagination.jsx
import { useDevice } from "../../../hooks/useDevice";

const styles = {
    container: (isMobile) => ({
        display: "flex",
        flexDirection: isMobile ? "column" : "row",
        justifyContent: "space-between",
        alignItems: "center",
        gap: "0.75rem",
        marginTop: "1rem",
        padding: "0.5rem",
        flexWrap: "wrap",
        textAlign: isMobile ? "center" : "left",
    }),
    info: {
        fontSize: "0.85rem",
        color: "#6b7280",
    },
    infoStrong: {
        color: "#1f2937",
        fontWeight: 600,
    },
    controls: {
        display: "flex",
        alignItems: "center",
        gap: "0.5rem",
    },
    btn: (disabled) => ({
        padding: "0.4rem 0.85rem",
        background: "#ffffff",
        border: "1px solid #d1d5db",
        borderRadius: "6px",
        cursor: disabled ? "not-allowed" : "pointer",
        fontSize: "0.85rem",
        color: "#374151",
        transition: "all 0.15s ease",
        opacity: disabled ? 0.5 : 1,
    }),
    page: {
        fontSize: "0.85rem",
        color: "#374151",
    },
};

export default function Pagination({ pagination, onPageChange }) {
    const { isMobile } = useDevice();
    const { current_page, total_pages, total, count, per_page } = pagination;

    if (total_pages <= 1) return null;

    const desde = (current_page - 1) * per_page + 1;
    const hasta = desde + count - 1;

    const isFirst = current_page === 1;
    const isLast = current_page === total_pages;

    return (
        <div style={styles.container(isMobile)}>
            <p style={styles.info}>
                Mostrando <strong style={styles.infoStrong}>{desde}</strong>–
                <strong style={styles.infoStrong}>{hasta}</strong> de{" "}
                <strong style={styles.infoStrong}>{total}</strong>
            </p>

            <div style={styles.controls}>
                <button
                    style={styles.btn(isFirst)}
                    onClick={() => onPageChange(current_page - 1)}
                    disabled={isFirst}
                >
                    Anterior
                </button>

                <span style={styles.page}>
                    Página <strong>{current_page}</strong> de{" "}
                    <strong>{total_pages}</strong>
                </span>

                <button
                    style={styles.btn(isLast)}
                    onClick={() => onPageChange(current_page + 1)}
                    disabled={isLast}
                >
                    Siguiente
                </button>
            </div>
        </div>
    );
}
