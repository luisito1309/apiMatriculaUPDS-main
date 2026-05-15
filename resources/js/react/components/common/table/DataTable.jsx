// components/common/table/DataTable.jsx
import { useDevice } from "../../../hooks/useDevice";
import DataTableMobile from "./DataTableMobile";
import Pagination from "./Pagination";

const styles = {
    wrapper: {
        width: "100%",
    },
    loading: {
        display: "flex",
        justifyContent: "center",
        alignItems: "center",
        padding: "2rem",
        color: "#ffffff",
        fontSize: "1rem",
    },
    empty: {
        display: "flex",
        justifyContent: "center",
        alignItems: "center",
        padding: "2rem",
        color: "#f1f2f3",
        fontSize: "0.95rem",
    },
    scroll: {
        overflowX: "auto",
        borderRadius: "8px",
        boxShadow: "0 1px 3px rgba(0, 0, 0, 0.08)",
    },
    table: {
        width: "100%",
        borderCollapse: "collapse",
        color: "#1d1c1c",
        fontSize: "0.9rem",
    },
    thead: {
        background: "#f3f4f6",
    },
    th: {
        padding: "0.85rem 1rem",
        textAlign: "center",
        fontWeight: 600,
        color: "#ffffff",
        fontSize: "0.8rem",
        textTransform: "uppercase",
        letterSpacing: "0.03em",
        borderBottom: "2px solid #f3f4f6",
        background: "#0a1337",
    },
    thActions: {
        textAlign: "center",
    },
    td: {
        padding: "0.85rem 1rem",
        borderBottom: "1px solid #f3f4f6",
        color: "#000000",
        background: "#9c9faa",
    },
    tdActions: {
        textAlign: "center",
        whiteSpace: "nowrap",
        padding: "0.85rem 1rem",
        borderBottom: "1px solid #f3f4f6",
        background: "#9c9faa",
    },
    row: {
        transition: "background 0.15s ease",
    },
};

export default function DataTable({
    columns = [],
    data = [],
    actions,
    pagination,
    onPageChange,
    loading = false,
    emptyMessage = "No hay registros",
    rowKey = "id",
}) {
    const { isMobile } = useDevice();

    if (loading) {
        return <div style={styles.loading}>Cargando...</div>;
    }

    if (!data.length) {
        return <div style={styles.empty}>{emptyMessage}</div>;
    }

    if (isMobile) {
        return (
            <div style={styles.wrapper}>
                <DataTableMobile
                    columns={columns}
                    data={data}
                    actions={actions}
                    rowKey={rowKey}
                />
                {pagination && (
                    <Pagination
                        pagination={pagination}
                        onPageChange={onPageChange}
                    />
                )}
            </div>
        );
    }

    return (
        <div style={styles.wrapper}>
            <div style={styles.scroll}>
                <table style={styles.table}>
                    <thead style={styles.thead}>
                        <tr>
                            {columns.map((col) => (
                                <th key={col.key} style={styles.th}>
                                    {col.label}
                                </th>
                            ))}
                            {actions && (
                                <th
                                    style={{
                                        ...styles.th,
                                        ...styles.thActions,
                                    }}
                                >
                                    Acciones
                                </th>
                            )}
                        </tr>
                    </thead>
                    <tbody>
                        {data.map((row, index) => (
                            <tr
                                key={row[rowKey] ?? index}
                                style={styles.row}
                                onMouseEnter={(e) =>
                                    (e.currentTarget.style.background =
                                        "#fafafa")
                                }
                                onMouseLeave={(e) =>
                                    (e.currentTarget.style.background =
                                        "transparent")
                                }
                            >
                                {columns.map((col) => (
                                    <td key={col.key} style={styles.td}>
                                        {col.render
                                            ? col.render(row)
                                            : (row[col.key] ?? "-")}
                                    </td>
                                ))}
                                {actions && (
                                    <td style={styles.tdActions}>
                                        {actions(row)}
                                    </td>
                                )}
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>

            {pagination && (
                <Pagination
                    pagination={pagination}
                    onPageChange={onPageChange}
                />
            )}
        </div>
    );
}
