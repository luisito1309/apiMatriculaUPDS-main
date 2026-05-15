import { useNavigate } from "react-router-dom";
import { useAuth } from "../../../context/AuthContext";
import { useDevice } from "../../../hooks/useDevice";

const UserProfile = ({
    showUserInfo = true,
    showDropdown = true,
    isOpen, // ✅ controlado desde Header
    onToggle, // ✅ abre/cierra desde Header
    onClose, // ✅ cierra al navegar
}) => {
    const navigate = useNavigate();
    const { user, roles, logout } = useAuth();
    const { isMobile } = useDevice();

    if (!user) return null;

    const userName = user.usuario;
    const userRole = roles?.[0] || "Sin rol";

    const handleToggle = () => {
        if (showDropdown && onToggle) onToggle();
    };

    const styles = {
        container: {
            display: "flex",
            alignItems: "center",
            gap: "5px",
            position: "relative",
        },
        userWrapper: {
            display: "flex",
            alignItems: "center",
            cursor: showDropdown ? "pointer" : "default", // ✅ cursor según prop
            borderRadius: "8px",
            transition: "background 0.2s",
            padding: "4px",
        },
        userIconCircle: {
            width: isMobile ? "34px" : "40px",
            height: isMobile ? "34px" : "40px",
            backgroundColor: "#e2e8f0",
            borderRadius: "50%",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            border: "2px solid #ffffff",
            flexShrink: 0,
        },
        userSymbol: {
            fontSize: isMobile ? "18px" : "22px",
            color: "#475569",
        },
        textDetails: {
            display: "flex",
            flexDirection: "column",
            paddingLeft: "10px",
        },
        nameText: {
            fontSize: "15px",
            fontWeight: "bold",
            color: "#ffffff",
            lineHeight: "1.2",
            whiteSpace: "nowrap",
        },
        roleText: {
            fontSize: "12px",
            color: "#cbd5e1",
            lineHeight: "1.2",
        },
        dropdown: {
            position: "absolute",
            top: "110%",
            right: 0,
            backgroundColor: "#1e293b",
            border: "1px solid #334155",
            borderRadius: "8px",
            boxShadow: "0px 10px 15px -3px rgba(0,0,0,0.5)",
            zIndex: 9999,
            overflow: "hidden",
            padding: "5px 0",
            minWidth: "180px",
        },
        dropdownItem: {
            padding: "10px 15px",
            fontSize: "14px",
            color: "#ffffff",
            display: "flex",
            alignItems: "center",
            gap: "10px",
            cursor: "pointer",
            whiteSpace: "nowrap",
        },
        divider: {
            height: "1px",
            backgroundColor: "#334155",
            margin: "4px 0",
        },
    };

    return (
        <div style={styles.container}>
            <div style={styles.userWrapper} onClick={handleToggle}>
                <div style={styles.userIconCircle}>
                    <span style={styles.userSymbol}>👤</span>
                </div>
                {showUserInfo && (
                    <div style={styles.textDetails}>
                        <span style={styles.nameText}>{userName}</span>
                        <span style={styles.roleText}>{userRole}</span>
                    </div>
                )}
            </div>

            {/* ✅ Dropdown solo si showDropdown=true y está abierto */}
            {showDropdown && isOpen && (
                <div style={styles.dropdown}>
                    <div
                        style={styles.dropdownItem}
                        onClick={() => {
                            navigate("/perfil");
                            onClose?.();
                        }}
                    >
                        <span>✏️</span>
                        <span>Ver Perfil</span>
                    </div>
                    <div
                        style={styles.dropdownItem}
                        onClick={() => {
                            navigate("/certificados");
                            onClose?.();
                        }}
                    >
                        <span>📄</span>
                        <span>Ver Certificados</span>
                    </div>
                    <div style={styles.divider} />
                    <div
                        style={{ ...styles.dropdownItem, color: "#f87171" }}
                        onClick={() => {
                            logout();
                            onClose?.();
                        }}
                    >
                        <span>🚪</span>
                        <span>Cerrar sesión</span>
                    </div>
                </div>
            )}
        </div>
    );
};

export default UserProfile;
