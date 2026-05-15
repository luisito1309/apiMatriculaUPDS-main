// resources/js/react/layouts/Header/Header.jsx
import { useCallback, useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import SearchInput from "../../components/common/forms/SearchInput";
import NotificationBell from "../../components/common/other/NotificationBell";
import UserProfile from "../../components/common/other/UserProfile";
import Logo from "../../components/common/ui/Logo";
import ToggleButton from "../../components/common/ui/Toggle";
import { useAuth } from "../../context/AuthContext";
import { useBuscadorGlobal } from "../../hooks/useBuscadorGlobal";
import { useDevice } from "../../hooks/useDevice";
import { menuConfig } from "./menu.config";

// ─────────────────────────────────────────────────────────────────────────────
// BADGE CONFIG — agrega aquí cualquier tipo nuevo sin tocar el render
// ─────────────────────────────────────────────────────────────────────────────
const TIPO_BADGE = {
    materia: { bg: "#1e3a5f", color: "#58a6ff", label: "Materia" },
    actividad: { bg: "#3a2800", color: "#f0a500", label: "Actividad" },
    usuario: { bg: "#2a1a3a", color: "#bc8cff", label: "Usuario" },
    sistema: { bg: "#1a1a2a", color: "#94a3b8", label: "Sistema" },
    certificado: { bg: "#1a3a2a", color: "#3fb950", label: "Certificado" },
    perfil: { bg: "#3a1a2a", color: "#f472b6", label: "Perfil" },
    acceso: { bg: "#1a2a3a", color: "#38bdf8", label: "Acceso rápido" },
    menu: { bg: "#2a2a2a95", color: "#94a3b8", label: "Menú" },
};

// Debounce simple sin librería
const useDebounce = (fn, delay) => {
    const timer = useRef(null);
    return useCallback(
        (...args) => {
            clearTimeout(timer.current);
            timer.current = setTimeout(() => fn(...args), delay);
        },
        [fn, delay],
    );
};

const Header = ({ onSearch, isMenuOpen, setIsMenuOpen }) => {
    const { isMobile, isTablet } = useDevice();
    const { hasRole, hasPermission } = useAuth();
    const navigate = useNavigate();

    const [activePanel, setActivePanel] = useState(null);
    const [results, setResults] = useState([]);
    const [query, setQuery] = useState("");
    const [loading, setLoading] = useState(false);
    const searchRef = useRef(null);

    const { buscar, getAccesosDirectos } = useBuscadorGlobal(
        menuConfig,
        hasRole,
        hasPermission,
    );

    const getHomeByRole = () => {
        if (hasRole("Admin")) return "/home";
        if (hasRole("Docente")) return "/homeDocente";
        if (hasRole("Estudiante")) return "/homeEstudiante";
        if (hasRole("Decano")) return "/homeDecano";
        return "/";
    };

    const openPanel = (panel) => {
        setActivePanel((prev) => (prev === panel ? null : panel));
        if (panel !== null) setIsMenuOpen(false);
    };

    // Búsqueda con debounce (300ms) para no spamear la API
    const ejecutarBusqueda = useCallback(
        async (value) => {
            setLoading(true);
            try {
                const res = await buscar(value);
                setResults(res);
            } finally {
                setLoading(false);
            }
        },
        [buscar],
    );

    const buscarDebounced = useDebounce(ejecutarBusqueda, 300);

    const handleSearch = (value) => {
        setQuery(value);
        setIsMenuOpen(false);
        if (!value.trim()) {
            setResults(getAccesosDirectos());
            return;
        }
        buscarDebounced(value);
    };

    const handleFocus = () => {
        setIsMenuOpen(false);
        if (!query.trim()) setResults(getAccesosDirectos());
    };

    // Cerrar al hacer click fuera
    useEffect(() => {
        const handleClickOutside = (e) => {
            if (searchRef.current && !searchRef.current.contains(e.target)) {
                setResults([]);
                setQuery("");
            }
        };
        document.addEventListener("mousedown", handleClickOutside);
        return () =>
            document.removeEventListener("mousedown", handleClickOutside);
    }, []);

    const mostrarDropdown =
        results.length > 0 || loading || (query && results.length === 0);

    return (
        <div
            style={{
                ...styles.navbarContainer,
                height: isMobile ? "70px" : isTablet ? "60px" : "70px",
            }}
        >
            <header style={styles.headerInner}>
                {/* ── Izquierda ── */}
                <div style={styles.sectionLeft}>
                    <ToggleButton
                        isOpen={isMenuOpen}
                        onClick={() => {
                            setIsMenuOpen(!isMenuOpen);
                            setActivePanel(null);
                        }}
                        variant="ghost"
                    />
                    {!isMobile && !isTablet && (
                        <Logo size="sm" shape="circle" text="L-UPDS" />
                    )}
                </div>

                {/* ── Centro — buscador ── */}
                <div style={styles.sectionCenter}>
                    <div
                        style={{
                            position: "relative",
                            display: "flex",
                            alignItems: "center",
                            width: isMobile ? "100%" : "auto",
                        }}
                        ref={searchRef}
                    >
                        <SearchInput
                            onSearch={handleSearch}
                            onFocus={handleFocus}
                            onClear={() => {
                                setQuery("");
                                setResults([]);
                                navigate(getHomeByRole());
                            }}
                            placeholder="Buscar en el sistema..."
                            size={isMobile ? "base" : isTablet ? "xl" : "xxl"}
                            fontSize={
                                isMobile ? "sm" : isTablet ? "base" : "lg"
                            }
                            showButton={true}
                        />

                        {/* ── Dropdown ── */}
                        {mostrarDropdown && (
                            <div style={styles.searchResults}>
                                {/* Estado cargando */}
                                {loading && (
                                    <div style={styles.loadingItem}>
                                        <span style={styles.spinner} />
                                        Buscando...
                                    </div>
                                )}

                                {/* Sin resultados */}
                                {!loading && query && results.length === 0 && (
                                    <div style={styles.emptyItem}>
                                        Sin resultados para &quot;{query}&quot;
                                    </div>
                                )}

                                {/* Resultados */}
                                {!loading &&
                                    results.map((item, index) => {
                                        const badge =
                                            TIPO_BADGE[item.tipo] ??
                                            TIPO_BADGE.menu;
                                        return (
                                            <div
                                                key={`${item.path}-${index}`}
                                                style={styles.searchItem}
                                                onMouseEnter={(e) =>
                                                    (e.currentTarget.style.background =
                                                        "#273548")
                                                }
                                                onMouseLeave={(e) =>
                                                    (e.currentTarget.style.background =
                                                        "transparent")
                                                }
                                                onClick={() => {
                                                    navigate(item.path);
                                                    setQuery("");
                                                    setResults([]);
                                                }}
                                            >
                                                {/* Badge de tipo */}
                                                <span
                                                    style={{
                                                        fontSize: "10px",
                                                        padding: "2px 8px",
                                                        borderRadius: "20px",
                                                        fontWeight: "bold",
                                                        background: badge.bg,
                                                        color: badge.color,
                                                        flexShrink: 0,
                                                        whiteSpace: "nowrap",
                                                        border: `1px solid ${badge.color}33`,
                                                    }}
                                                >
                                                    {badge.label}
                                                </span>

                                                {/* Texto principal + sublabel */}
                                                <div style={styles.itemText}>
                                                    <span
                                                        style={styles.itemLabel}
                                                    >
                                                        {item.label}
                                                    </span>
                                                    {item.sublabel && (
                                                        <span
                                                            style={
                                                                styles.itemSublabel
                                                            }
                                                        >
                                                            {item.sublabel}
                                                        </span>
                                                    )}
                                                </div>
                                            </div>
                                        );
                                    })}
                            </div>
                        )}
                    </div>
                </div>

                {/* ── Derecha ── */}
                <div style={styles.sectionRight}>
                    <NotificationBell
                        isOpen={activePanel === "notifications"}
                        onToggle={() => openPanel("notifications")}
                        onClose={() => setActivePanel(null)}
                    />
                    <UserProfile
                        showUserInfo={!isMobile}
                        showDropdownText={!isMobile}
                        isOpen={activePanel === "profile"}
                        onToggle={() => openPanel("profile")}
                        onClose={() => setActivePanel(null)}
                    />
                </div>
            </header>
        </div>
    );
};

const styles = {
    navbarContainer: {
        display: "flex",
        background: "#0a1337",
        color: "white",
        position: "fixed",
        width: "100%",
        padding: "10px 15px",
        top: 0,
        left: 0,
        zIndex: 1000,
    },
    headerInner: {
        display: "flex",
        justifyContent: "space-between",
        alignItems: "center",
        width: "100%",
        maxWidth: "1400px",
        margin: "0 auto",
        gap: "8px",
    },
    sectionLeft: {
        display: "flex",
        alignItems: "center",
        gap: "10px",
        flexShrink: 0,
    },
    sectionCenter: {
        flex: "1",
        display: "flex",
        justifyContent: "center",
        alignItems: "center",
        position: "relative",
    },
    sectionRight: {
        display: "flex",
        justifyContent: "flex-end",
        flexShrink: 0,
    },
    searchResults: {
        position: "absolute",
        top: "110%",
        left: 0,
        right: 0,
        background: "#1e293b",
        border: "1px solid #334155",
        borderRadius: "10px",
        maxHeight: "320px",
        overflowY: "auto",
        zIndex: 9999,
        minWidth: "280px",
        boxShadow: "0 8px 32px rgba(0,0,0,0.4)",
    },
    searchItem: {
        padding: "10px 15px",
        cursor: "pointer",
        borderBottom: "1px solid #1e2d3d",
        display: "flex",
        alignItems: "center",
        gap: "10px",
        transition: "background 0.15s",
    },
    itemText: {
        display: "flex",
        flexDirection: "column",
        flex: 1,
        minWidth: 0,
    },
    itemLabel: {
        color: "white",
        fontSize: "13px",
        whiteSpace: "nowrap",
        overflow: "hidden",
        textOverflow: "ellipsis",
    },
    itemSublabel: {
        color: "#64748b",
        fontSize: "11px",
        marginTop: "1px",
        whiteSpace: "nowrap",
        overflow: "hidden",
        textOverflow: "ellipsis",
    },
    emptyItem: {
        padding: "14px 15px",
        color: "#94a3b8",
        fontSize: "13px",
        textAlign: "center",
    },
    loadingItem: {
        padding: "12px 15px",
        color: "#64748b",
        fontSize: "13px",
        display: "flex",
        alignItems: "center",
        gap: "8px",
    },
    spinner: {
        display: "inline-block",
        width: "14px",
        height: "14px",
        border: "2px solid #334155",
        borderTopColor: "#58a6ff",
        borderRadius: "50%",
        animation: "spin 0.7s linear infinite",
    },
};

// CSS global para el spinner (inyectado una vez)
if (
    typeof document !== "undefined" &&
    !document.getElementById("buscador-spin")
) {
    const style = document.createElement("style");
    style.id = "buscador-spin";
    style.textContent = `@keyframes spin { to { transform: rotate(360deg); } }`;
    document.head.appendChild(style);
}

export default Header;
