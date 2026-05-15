import { useContext, useState } from "react";
import { useNavigate } from "react-router-dom";
import Input from "../../../components/common/forms/Input";
import ToastAlert, {
  notifyError,
  notifySuccess,
} from "../../../components/common/other/ToastAlert";
import Button from "../../../components/common/ui/Button";
import Typography from "../../../components/common/ui/Typography";
import { AuthContext } from "../../../context/AuthContext";
import { useTheme } from "../../../context/ThemeContext";
import { useDevice } from "../../../hooks/useDevice";

export default function Login() {
    const navigate = useNavigate();
    const { login } = useContext(AuthContext);
    const { theme } = useTheme();
    const { isMobile, isTablet } = useDevice();
    const [usuario, setUsuario] = useState("");
    const [password, setPassword] = useState("");
    const [loading, setLoading] = useState(false);

    // ✅ Ya no recibe (e) porque no es un form
    const handleSubmit = async () => {
        if (!usuario.trim()) {
            notifyError("El campo usuario es obligatorio.");
            return;
        }
        if (!password.trim()) {
            notifyError("El campo contraseña es obligatorio.");
            return;
        }
        if (password.length < 5) {
            notifyError("La contraseña debe tener al menos 5 caracteres.");
            return;
        }

        setLoading(true);
        try {
            const result = await login(usuario, password);

            if (result.success) {
                notifySuccess("¡Inicio de sesión exitoso!");

                const redirectTo = localStorage.getItem("redirectAfterLogin");
                if (redirectTo) {
                    localStorage.removeItem("redirectAfterLogin");
                    navigate(redirectTo);
                } else {
                    const routes = {
                        Admin: "/home",
                        Estudiante: "/homeEstudiante",
                        Docente: "/homeDocente",
                    };
                    navigate(
                        routes[result.user?.roles?.[0]] || "/Unauthorized",
                    );
                }
            } else {
                notifyError(
                    typeof result.error === "string"
                        ? result.error
                        : Object.values(result.error).flat().join(", "),
                );
            }
        } catch {
            notifyError("Error de conexión, intente nuevamente.");
        } finally {
            setLoading(false);
        }
    };

    // ✅ Enter en los inputs también dispara el submit
    const handleKeyDown = (e) => {
        if (e.key === "Enter") handleSubmit();
    };

    return (
        <div style={styles.loginContainer}>
            <ToastAlert />

            {/* ✅ div en lugar de form */}
            <div
                style={{
                    ...styles.loginForm,
                    backgroundColor: theme.secondary,
                    color: theme.primary,
                    width: isMobile ? "50vh" : isTablet ? "40vh" : "60vh",
                    padding: isMobile ? "1rem" : isTablet ? "1.5rem" : "1.5rem",
                }}
            >
                <Typography variant="h1">Bienvenido</Typography>
                <Typography variant="p">
                    Inicia sesión para continuar
                </Typography>

                <div style={styles.inputGroup}>
                    <Input
                        label="Usuario:"
                        name="usuario"
                        type="text"
                        placeholder="Ingresa tu usuario"
                        value={usuario}
                        onChange={(e) => setUsuario(e.target.value)}
                        onKeyDown={handleKeyDown} // ✅ Enter dispara submit
                    />
                    <Input
                        label="Contraseña:"
                        name="password"
                        type="password"
                        placeholder="Ingresa tu contraseña"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        onKeyDown={handleKeyDown} // ✅ Enter dispara submit
                    />
                </div>

                <Button
                    fullWidth
                    disabled={loading}
                    onClick={handleSubmit} // ✅ onClick en lugar de type="submit"
                    style={{
                        background: theme.textMuted,
                        opacity: loading ? 0.7 : 1,
                        marginBottom: isMobile
                            ? "0.5vh"
                            : isTablet
                              ? "1vh"
                              : "1.5vh",
                    }}
                >
                    {loading ? "Ingresando..." : "Ingresar"}
                </Button>

                <div style={styles.footerLinks}>
                    <p style={{ color: theme.text }}>¿No tienes cuenta? /</p>
                    <Button
                        variant="ghost"
                        fullWidth={false}
                        customFontSize="14px"
                        onClick={() => navigate("/register")}
                        style={{
                            fontWeight: "bold",
                            background: theme.textMuted,
                        }}
                    >
                        Registrarse
                    </Button>
                </div>
            </div>
        </div>
    );
}

const styles = {
    loginContainer: {
        display: "flex",
        justifyContent: "center",
        alignItems: "center",
        width: "100vw",
        height: "100vh",
        backgroundImage: "url('/image/fondo.png')",
        backgroundSize: "cover",
        backgroundPosition: "center",
        backgroundRepeat: "no-repeat",
        position: "absolute",
        top: 0,
        left: 0,
        overflow: "hidden",
    },
    loginForm: {
        borderRadius: "1.5rem",
        boxShadow: "0px 20px 60px rgba(0, 0, 0, 0.3)",
        textAlign: "center",
        boxSizing: "border-box",
    },
    inputGroup: {
        textAlign: "left",
        marginBottom: "1rem",
    },
    footerLinks: {
        display: "flex",
        flexWrap: "wrap",
        justifyContent: "center",
        alignItems: "center",
        gap: "0.5rem",
       
    },
};
