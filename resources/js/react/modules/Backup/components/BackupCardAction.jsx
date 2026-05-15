import Card  from "../../../components/common/ui/Card";
import Button  from "../../../components/common/ui/Button";

const styles = {
    iconBox: {
        width: 48,
        height: 48,
        borderRadius: 12,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        fontSize: 24,
        marginBottom: 12,
    },
    title: { fontSize: 16, fontWeight: 600, marginBottom: 4 },
    desc: { fontSize: 13, color: "#666", marginBottom: 16, minHeight: 36 },
};

const BackupCardAction = ({
    icon,
    title,
    description,
    onClick,
    loading,
    color = "#4f46e5",
}) => (
    <Card>
        <div style={{ ...styles.iconBox, background: `${color}15`, color }}>
            {icon}
        </div>
        <div style={styles.title}>{title}</div>
        <div style={styles.desc}>{description}</div>
        <Button onClick={onClick} disabled={loading} fullWidth>
            {loading ? "Generando..." : "Generar"}
        </Button>
    </Card>
);

export default BackupCardAction;
