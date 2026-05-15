const styles = {
    card: {
        backgroundColor: "#222",
        border: "1px solid #00d1ff",
        borderRadius: "8px",
        padding: "15px",
        width: "320px",
        boxShadow: "0 4px 15px rgba(0,0,0,0.5)",
        textAlign: "left",
    },
    title: {
        margin: "0 0 10px 0",
        color: "#00d1ff",
        fontSize: "1rem",
    },
    list: {
        margin: 0,
        paddingLeft: "20px",
        fontSize: "0.9rem",
        color: "#ddd",
    },
};

export default function AtajosInfo() {
    return (
        <div style={styles.card}>
            <h4 style={styles.title}>Atajos de Teclado</h4>
            <ul style={styles.list}>
                <li>
                    <b>Ctrl + Espacio</b>: Nueva pregunta
                </li>
                <li>
                    <b>Shift + Espacio</b>: Añadir opción en Opción Múltiple
                </li>
                <li>
                    <b>Ctrl o Shift</b>: Quitar foco (deseleccionar)
                </li>
                <li>
                    <b>Tab</b>: Navegar entre los campos
                </li>
            </ul>
        </div>
    );
}
