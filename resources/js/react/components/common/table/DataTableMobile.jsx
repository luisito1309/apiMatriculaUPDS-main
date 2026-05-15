// components/common/table/DataTableMobile.jsx
const styles = {
    list: {
        display: "flex",
        flexDirection: "column",
        gap: "0.75rem",
    },
    card: {
        background: "#ffffff",
        border: "1px solid #e5e7eb",
        borderRadius: "10px",
        padding: "1rem",
        boxShadow: "0 1px 2px rgba(0, 0, 0, 0.04)",
    },
    row: {
        display: "flex",
        justifyContent: "space-between",
        alignItems: "flex-start",
        gap: "0.75rem",
        padding: "0.4rem 0",
        borderTop: "1px dashed #f3f4f6",
    },
    rowFirst: {
        display: "flex",
        justifyContent: "space-between",
        alignItems: "flex-start",
        gap: "0.75rem",
        padding: "0.4rem 0",
    },
    label: {
        fontSize: "0.7rem",
        fontWeight: 600,
        color: "#6b7280",
        textTransform: "uppercase",
        letterSpacing: "0.05em",
        flexShrink: 0,
    },
    value: {
        fontSize: "0.9rem",
        color: "#1f2937",
        textAlign: "right",
        wordBreak: "break-word",
    },
    actions: {
        marginTop: "0.85rem",
        paddingTop: "0.85rem",
        borderTop: "1px solid #f3f4f6",
        display: "flex",
        justifyContent: "flex-end",
        gap: "0.5rem",
        flexWrap: "wrap",
    },
};

export default function DataTableMobile({ columns, data, actions, rowKey }) {
    return (
        <div style={styles.list}>
            {data.map((row, index) => (
                <div key={row[rowKey] ?? index} style={styles.card}>
                    {columns.map((col, i) => (
                        <div
                            key={col.key}
                            style={i === 0 ? styles.rowFirst : styles.row}
                        >
                            <span style={styles.label}>{col.label}</span>
                            <span style={styles.value}>
                                {col.render
                                    ? col.render(row)
                                    : (row[col.key] ?? "-")}
                            </span>
                        </div>
                    ))}

                    {actions && (
                        <div style={styles.actions}>{actions(row)}</div>
                    )}
                </div>
            ))}
        </div>
    );
}
