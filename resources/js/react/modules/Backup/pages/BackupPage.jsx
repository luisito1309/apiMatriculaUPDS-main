import { useState } from "react";
import DataTable from "../../../components/common/table/DataTable";
import Button from "../../../components/common/ui/Button";
import ButtonDescargar from "../../../components/common/ui/ButtonDescargar";
import ButtonRestaurar from "../../../components/common/ui/ButtonRestaurar";
import BackupCardAction from "../components/BackupCardAction";
import ModalGenerarMensual from "../components/ModalGenerarMensual";
import ModalGenerarRango from "../components/ModalGenerarRango";
import ModalDescargar from "../components/ModalDescargar";
import ModalRestaurar from "../components/ModalRestaurar";
import { useBackupActions } from "../hooks/useBackupActions";
import { useBackups } from "../hooks/useBackups";
const styles = {
    container: { padding: 24, maxWidth: 1200, margin: "0 auto" },
    header: { marginBottom: 24 },
    title: { fontSize: 24, fontWeight: 700, marginBottom: 4 },
    subtitle: { color: "#666", fontSize: 14 },
    tabs: {
        display: "flex",
        gap: 4,
        borderBottom: "2px solid #e5e7eb",
        marginBottom: 24,
        overflowX: "auto",
    },
    tab: (active) => ({
        padding: "12px 20px",
        border: "none",
        background: "transparent",
        cursor: "pointer",
        fontSize: 14,
        fontWeight: active ? 600 : 500,
        color: active ? "#4f46e5" : "#6b7280",
        borderBottom: active ? "2px solid #4f46e5" : "2px solid transparent",
        marginBottom: -2,
        whiteSpace: "nowrap",
    }),
    grid: {
        display: "grid",
        gridTemplateColumns: "repeat(auto-fit, minmax(240px, 1fr))",
        gap: 16,
    },
    badge: (tipo) => {
        const colors = {
            tablas: { bg: "#dbeafe", color: "#1e40af" },
            datos: { bg: "#dcfce7", color: "#166534" },
            mensual: { bg: "#fef3c7", color: "#92400e" },
            rango: { bg: "#ede9fe", color: "#5b21b6" },
            otro: { bg: "#f3f4f6", color: "#374151" },
        };
        const c = colors[tipo] || colors.otro;
        return {
            display: "inline-block",
            padding: "2px 10px",
            borderRadius: 12,
            background: c.bg,
            color: c.color,
            fontSize: 12,
            fontWeight: 500,
            textTransform: "capitalize",
        };
    },
};

const BackupPage = () => {
    const [tab, setTab] = useState("generar");
    const [modal, setModal] = useState(null);
    const [archivoSeleccionado, setArchivoSeleccionado] = useState(null);
    const [archivoDescargar, setArchivoDescargar] = useState(null);
    const { items, loading: loadingList, refetch } = useBackups();

    const {
        loading: loadingAction,
        error,
        clearError,
        generarTablas,
        generarDatos,
        generarMensual,
        generarRango,
        restaurar,
        descargar,
    } = useBackupActions();
    // ─── HANDLERS ─────────────────────────────────────────────────────
    const handleGenerar = async (fn, ...args) => {
        try {
            await fn(...args);
            setModal(null);
            refetch();
        } catch (err) {
            /* error queda en hook */
        }
    };

    const handleRestaurar = async (payload) => {
        try {
            await restaurar(payload);
            setModal(null);
            setArchivoSeleccionado(null);
            refetch();
            alert("Restauración exitosa");
        } catch (err) {
            /* error queda en hook */
        }
    };

    const abrirRestaurarConArchivo = (nombre) => {
        setArchivoSeleccionado(nombre);
        setModal("restaurar");
    };

    // ─── COLUMNAS DE LA TABLA ─────────────────────────────────────────
    const columns = [
        { key: "nombre", label: "Archivo" },
        {
            key: "tipo",
            label: "Tipo",
            render: (row) => (
                <span style={styles.badge(row.tipo)}>{row.tipo}</span>
            ),
        },
        { key: "tamaño", label: "Tamaño" },
        { key: "fechaCreacion", label: "Generado" },
    ];

    const renderActions = (row) => (
        <div style={{ display: "flex", gap: 6, justifyContent: "center" }}>
            <ButtonRestaurar
                onClick={() => abrirRestaurarConArchivo(row.nombre)}
                size="sm"
            >
                Restaurar
            </ButtonRestaurar>
            <ButtonDescargar
                size="sm" 
                onClick={() => {
                    setArchivoDescargar(row);
                    setModal("descargar");
                }}
            >
                ⬇ Descargar
            </ButtonDescargar>
        </div>
    );
    const handleDescargar = async (payload) => {
        try {
            await descargar(payload);
            setModal(null);
            setArchivoDescargar(null);
        } catch (err) {
            /* error queda en hook */
        }
    };
    // ─── RENDER ───────────────────────────────────────────────────────
    return (
        <div style={styles.container}>
            <div style={styles.header}>
                <div style={styles.title}>Copias de seguridad</div>
                <div style={styles.subtitle}>
                    Genera, restaura y revisa el histórico de backups
                </div>
            </div>

            <div style={styles.tabs}>
                <button
                    style={styles.tab(tab === "generar")}
                    onClick={() => setTab("generar")}
                >
                    Generar
                </button>
                <button
                    style={styles.tab(tab === "restaurar")}
                    onClick={() => setTab("restaurar")}
                >
                    Restaurar
                </button>
                <button
                    style={styles.tab(tab === "historico")}
                    onClick={() => setTab("historico")}
                >
                    Histórico
                </button>
            </div>

            {/* ── TAB: GENERAR ───────────────────────────────────────── */}
            {tab === "generar" && (
                <div style={styles.grid}>
                    <BackupCardAction
                        icon="🗂️"
                        title="Solo estructura"
                        description="Tablas + relaciones (FKs), sin datos."
                        color="#3b82f6"
                        loading={loadingAction}
                        onClick={() => handleGenerar(generarTablas)}
                    />
                    <BackupCardAction
                        icon="💾"
                        title="Solo datos"
                        description="Datos completos de todas las tablas."
                        color="#10b981"
                        loading={loadingAction}
                        onClick={() => handleGenerar(generarDatos)}
                    />
                    <BackupCardAction
                        icon="📅"
                        title="Por mes"
                        description="Datos de un mes específico del año actual."
                        color="#f59e0b"
                        loading={loadingAction}
                        onClick={() => setModal("mensual")}
                    />
                    <BackupCardAction
                        icon="📆"
                        title="Por rango"
                        description="Datos entre dos fechas específicas."
                        color="#8b5cf6"
                        loading={loadingAction}
                        onClick={() => setModal("rango")}
                    />
                </div>
            )}

            {/* ── TAB: RESTAURAR ─────────────────────────────────────── */}
            {tab === "restaurar" && (
                <div style={{ textAlign: "center", padding: "40px 20px" }}>
                    <div style={{ fontSize: 48, marginBottom: 12 }}>📥</div>
                    <div
                        style={{
                            fontSize: 16,
                            marginBottom: 16,
                            color: "#374151",
                        }}
                    >
                        Sube un archivo .sql para restaurar
                    </div>
                    <Button
                        onClick={() => {
                            setArchivoSeleccionado(null);
                            setModal("restaurar");
                        }}
                    >
                        Seleccionar archivo
                    </Button>
                </div>
            )}

            {/* ── TAB: HISTÓRICO ─────────────────────────────────────── */}
            {tab === "historico" && (
                <DataTable
                    columns={columns}
                    data={items}
                    actions={renderActions}
                    loading={loadingList}
                    rowKey="nombre"
                    emptyMessage="No hay backups generados aún"
                />
            )}

            {/* ── MODALES ────────────────────────────────────────────── */}
            <ModalGenerarMensual
                open={modal === "mensual"}
                onClose={() => setModal(null)}
                loading={loadingAction}
                onConfirm={(mes) => handleGenerar(generarMensual, mes)}
            />

            <ModalGenerarRango
                open={modal === "rango"}
                onClose={() => setModal(null)}
                loading={loadingAction}
                onConfirm={(rango) => handleGenerar(generarRango, rango)}
            />

            <ModalRestaurar
                open={modal === "restaurar"}
                onClose={() => {
                    setModal(null);
                    setArchivoSeleccionado(null);
                }}
                loading={loadingAction}
                error={error}
                clearError={clearError}
                archivoSeleccionado={archivoSeleccionado}
                onConfirm={handleRestaurar}
            />
            <ModalDescargar
                open={modal === "descargar"}
                onClose={() => {
                    setModal(null);
                    setArchivoDescargar(null);
                }}
                loading={loadingAction}
                error={error}
                clearError={clearError}
                archivo={archivoDescargar}
                onConfirm={handleDescargar}
            />
        </div>
    );
};

export default BackupPage;
