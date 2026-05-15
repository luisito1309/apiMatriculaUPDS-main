// layouts/components/Sidebar.jsx
import React, { useEffect, useRef, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import UserProfile from "../../components/common/other/UserProfile";
import { useAuth } from "../../context/AuthContext";
import { useDevice } from "../../hooks/useDevice";
import { menuConfig } from "./menu.config";

export default function Sidebar({ isOpen, onClose }) {
    const { user, hasPermission, hasRole } = useAuth();
    const navigate = useNavigate();
    const location = useLocation();
    const { isMobile, isTablet, isDesktop } = useDevice();
    const sidebarRef = useRef(null);

    const [expandedPath, setExpandedPath] = useState([]);

    if (!user) return null;

    // 🔥 Manejo de expansión (soporta niveles)
    const toggleModule = (key) => {
        const parts = key.split("-");

        setExpandedPath(prev => {
            const isSame = prev.join("-") === key;

            // Si hace click en el mismo → cerrar
            if (isSame) return [];

            // Si no → abrir solo ese camino
            return parts;
        });
    };

    // 🔥 Verifica si un item está expandido
    const isExpanded = (key) => {
        const parts = key.split("-");
        return parts.every((part, i) => expandedPath[i] === part);
    };

    // 🔥 Filtrar menú
    const filterMenu = (items) =>
        items
            .map(item => {
                if (item.showInSidebar === false) return null;

                const hasRoleAccess = item.role
                    ? Array.isArray(item.role)
                        ? item.role.some(r => hasRole(r))
                        : hasRole(item.role)
                    : false;

                const hasPermissionAccess = item.permission
                    ? Array.isArray(item.permission)
                        ? item.permission.some(p => hasPermission(p))
                        : hasPermission(item.permission)
                    : false;

                if (item.role || item.permission) {
                    if (!(hasRoleAccess || hasPermissionAccess)) {
                        return null;
                    }
                }

                if (item.children && item.children.length > 0) {
                    const filteredChildren = filterMenu(item.children);

                    if (filteredChildren.length > 0) {
                        return { ...item, children: filteredChildren };
                    }

                    if (!item.path) return null;
                }

                if (!item.path && (!item.children || item.children.length === 0)) {
                    return null;
                }

                return item;
            })
            .filter(Boolean);

    const filteredMenu = filterMenu(menuConfig);

    // 🔥 Scroll automático al item activo
    const itemRefs = useRef({});

    const scrollToActiveItem = () => {
        const activeItem = itemRefs.current[location.pathname];
        if (activeItem && sidebarRef.current) {
            const sidebarTop = sidebarRef.current.getBoundingClientRect().top;
            const itemTop = activeItem.getBoundingClientRect().top;
            sidebarRef.current.scrollTop += itemTop - sidebarTop - 80;
        }
    };

    useEffect(() => {
        scrollToActiveItem();
    }, [location.pathname, isOpen]);

    // 🔥 Abrir automáticamente el menú activo
    useEffect(() => {
        const findActivePath = (items, parentKey = "") => {
            for (let index = 0; index < items.length; index++) {
                const item = items[index];
                const key = parentKey ? `${parentKey}-${index}` : `${index}`;

                if (item.path && location.pathname.startsWith(item.path)) {
                    return key.split("-");
                }

                if (item.children) {
                    const childPath = findActivePath(item.children, key);
                    if (childPath.length) return childPath;
                }
            }
            return [];
        };

        const activePath = findActivePath(filteredMenu);
        if (activePath.length) {
            setExpandedPath(activePath);
        }
    }, [location.pathname]);

    // 🔥 Renderizar íconos (FIX ERROR)
    const renderIcon = (Icon) => {
        if (!Icon) return null;

        // Si es componente React
        if (typeof Icon === "function") {
            return <Icon size={18} />;
        }

        // Si ya es elemento JSX
        if (React.isValidElement(Icon)) {
            return Icon;
        }

        return null;
    };

    // 🔥 Render recursivo
    const renderMenu = (items, parentKey = "") =>
        items.map((item, index) => {
            const hasChildren = item.children && item.children.length > 0;

            const moduleKey = parentKey ? `${parentKey}-${index}` : `${index}`;
            const expanded = isExpanded(moduleKey);
            const isActive = item.path && location.pathname.startsWith(item.path);

            return (
                <div key={moduleKey}>
                    {/* ITEM */}
                    <div
                        ref={(el) => {
                            if (item.path) {
                                itemRefs.current[item.path] = el;
                            }
                        }}
                        onClick={() => {
                            if (hasChildren) {
                                toggleModule(moduleKey);
                            } else if (item.path) {
                                navigate(item.path);
                                if (isMobile || isTablet) onClose();
                            }
                        }}
                        style={{
                            ...styles.menuItem,
                            ...(isActive ? styles.activeItem : {}),
                            ...(item.style || {}),
                            fontWeight: hasChildren ? "600" : "500",
                        }}
                    >
                        {/* ICONO */}
                        <span style={styles.iconWrapper}>
                            {renderIcon(item.icon)}
                        </span>

                        {/* TEXTO */}
                        <span style={styles.label}>
                            {item.label}
                            {item.badge && (
                                <span style={styles.badge}>
                                    {item.badge}
                                </span>
                            )}
                        </span>

                        {/* FLECHA */}
                        {hasChildren && (
                            <span style={{ marginLeft: "auto", fontSize: "10px" }}>
                                {expanded ? "▲" : "▼"}
                            </span>
                        )}
                    </div>

                    {/* SUBMENÚ */}
                    {hasChildren && expanded && (
                        <div style={styles.subMenu}>
                            {renderMenu(item.children, moduleKey)}
                        </div>
                    )}
                </div>
            );
        });
    const sidebarDynamicStyles = {
        ...styles.sidebarContainer,
        marginTop: isMobile ? "10px" : isTablet ? "20px" : "0px",
        width: isMobile ? "220px" : isTablet ? "250px" : "260px",


    };
    return (
        <>
            {/* Overlay móvil */}
            {(isMobile || isTablet) && isOpen && (
                <div style={styles.overlay} onClick={onClose} />
            )}

            <aside
                ref={sidebarRef}
                style={{
                    ...sidebarDynamicStyles, // 👈 CORREGIDO: antes decía styles.sidebarDynamicStyles
                    left: isOpen ? 0 : -260,
                    top: isMobile ? 60 : isTablet ? 40 : 70,
                }}
            >
                <div style={styles.navStack}>
                    {/* 👤 USER CARD SOLO EN MOBILE/TABLET */}
                    {isMobile && (
                        <div style={styles.userCard}>
                            <UserProfile
                                showUserInfo={true}
                                showDropdown={false}
                            />
                        </div>
                    )}

                    <p style={styles.sectionTitle}>Menú Principal</p>

                    {/* 👇 contenedor con scroll independiente */}
                    <div style={styles.menuScrollArea}>
                        {renderMenu(filteredMenu)}
                    </div>
                </div>

                {/* Línea de brillo neón al final */}
                <div
                    style={{
                        ...styles.glowLine,
                        background: `linear-gradient(to right, transparent, transparent)`,
                    }}
                />
            </aside>
        </>
    );
}

// 🎨 Estilos
const styles = {
    sidebarContainer: {
        position: "fixed",

        bottom: 0,
        background: "#0a0c14",
        borderRight: "1px solid #1f2937",
        color: "white",
        zIndex: 400,
        transition: "left 0.3s ease-in-out",
        display: "flex",
        flexDirection: "column",
        padding: "20px 0",
        overflow: "hidden",
    },
    overlay: {
        position: "fixed",
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        backgroundColor: "rgba(0,0,0,0.5)",
        zIndex: 399,
    },
    navStack: {
        display: "flex",
        flexDirection: "column",
        gap: "8px",
        padding: "0 15px"
    },
    sectionTitle: {
        fontSize: "11px",
        textTransform: "uppercase",
        color: "#6b7280",
        letterSpacing: "1px",
        marginBottom: "10px",
        paddingLeft: "10px"
    },
    menuItem: {
        display: "flex",
        alignItems: "center",
        padding: "12px 15px",
        borderRadius: "10px",
        cursor: "pointer",
        transition: "all 0.2s ease",
        color: "#9ca3af"
    },
    activeItem: {
        background: "#1c1f2e",
        color: "#00e5ff"
    },
    iconWrapper: {
        marginRight: "12px",
        display: "flex",
        alignItems: "center"
    },
    label: {
        fontSize: "14px",
        flex: 1,
        display: "flex",
        alignItems: "center",
        gap: "8px"
    },
    badge: {
        fontSize: "9px",
        background: "#6366f1",
        color: "white",
        padding: "2px 6px",
        borderRadius: "12px",
        fontWeight: "bold",
        textTransform: "uppercase"
    },
    subMenu: {
        marginLeft: "20px",
        marginTop: "4px",
        display: "flex",
        flexDirection: "column",
        gap: "4px"
    },
    sidebarFooter: {
        marginTop: "auto",
        position: "relative",
        height: "50px"
    },
    glowLine: {
        position: "absolute",
        bottom: 0,
        left: 0,
        width: "100%",
        height: "1px",
        background: "linear-gradient(to right, transparent, #06b6d4, transparent)"
    },
    userCard: {
        background: "#111827",
        border: "1px solid #1f2937",
        borderRadius: "16px",
        padding: "10px",
        marginBottom: "0px",
        boxShadow: "0 10px 25px rgba(0,0,0,0.4)",
    },

    menuScrollArea: {
        display: "flex",
        flexDirection: "column",
        gap: "5px",
        overflowY: "auto",
        maxHeight: "calc(100vh - 220px)", // ajusta según tu header
    },
};
