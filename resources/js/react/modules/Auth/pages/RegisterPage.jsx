import { useContext, useState } from "react";
import { FiEye, FiEyeOff } from "react-icons/fi";
import { useNavigate } from "react-router-dom";
import Input from "../../../components/common/forms/Input";
import Button from "../../../components/common/ui/Button";
import Typography from "../../../components/common/ui/Typography";
import { AuthContext } from "../../../context/AuthContext";
import { useTheme } from "../../../context/ThemeContext"; // ✅ AGREGADO
import { useDevice } from "../../../hooks/useDevice"; // ✅ AGREGADO

export default function Register() {
    const navigate = useNavigate();
    const { register } = useContext(AuthContext);
    const { theme } = useTheme(); // ✅ AGREGADO
    const { isMobile, isTablet } = useDevice(); // ✅ AGREGADO

    const [usuario, setUsuario] = useState("");
    const [password, setPassword] = useState("");
    const [confirmPassword, setConfirmPassword] = useState("");
    const [showPassword, setShowPassword] = useState(false);
    const [showConfirmPassword, setShowConfirmPassword] = useState(false);
    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");
    const [loading, setLoading] = useState(false);

    // ✅ Sin (e) porque lo cambiaremos a div igual que Login
    const handleSubmit = async () => {
        setError("");
        setSuccess("");

        if (!usuario || !password || !confirmPassword) {
            setError("Todos los campos son obligatorios.");
            return;
        }
        if (usuario.length > 30) {
            setError("El usuario no puede superar 30 caracteres.");
            return;
        }
        if (password.length < 8) {
            setError("La contraseña debe tener al menos 8 caracteres.");
            return;
        }
        if (password !== confirmPassword) {
            setError("Las contraseñas no coinciden.");
            return;
        }

        setLoading(true);
        try {
            const result = await register(usuario, password);
            setLoading(false);

           if (result.success) {
               setSuccess("Registro exitoso. Redirigiendo...");
               setTimeout(() => {
                   // ✅ AGREGAR ESTO — igual que Login
                   const redirectTo =
                       localStorage.getItem("redirectAfterLogin");
                   if (redirectTo) {
                       localStorage.removeItem("redirectAfterLogin");
                       navigate(redirectTo);
                       return;
                   }

                   const routes = {
                       Admin: "/home",
                       Estudiante: "/homeEstudiante",
                       Docente: "/homeDocente",
                   };
                   navigate(routes[result.user?.roles?.[0]] || "/Unauthorized");
               }, 2000);
           }
        } catch {
            setLoading(false);
            setError("Error de conexión, intente nuevamente.");
        }
    };

    // ✅ Enter en inputs dispara submit
    const handleKeyDown = (e) => {
        if (e.key === "Enter") handleSubmit();
    };

    return (
        <div style={styles.container}>
            {/* ✅ div en lugar de form, igual que Login */}
            <div
                style={{
                    ...styles.form,
                    backgroundColor: theme.secondary, // ✅ mismo color que Login
                    color: theme.primary, // ✅ mismo color que Login
                    width: isMobile
                        ? "80%"
                        : isTablet
                          ? "50%"
                          : "clamp(300px, 50%, 500px)",
                    padding: isMobile
                        ? "1rem"
                        : isTablet
                          ? "2rem"
                          : "clamp(1.5rem, 5vw, 2.5rem)",
                }}
            >
                <div style={{ textAlign: "center" }}>
                    <Typography variant="h1" style={{ marginBottom: "0.5rem" }}>
                        Crear Cuenta
                    </Typography>
                    <Typography variant="p" style={{ marginBottom: "1.5rem" }}>
                        Regístrate para acceder
                    </Typography>
                </div>

                {/* ✅ Mensajes de error/éxito con colores del tema */}
                {error && (
                    <div
                        style={{
                            ...styles.errorMessage,
                            fontSize: isMobile ? "0.8rem" : "0.9rem",
                        }}
                    >
                        ⚠ {error}
                    </div>
                )}
                {success && (
                    <div
                        style={{
                            ...styles.successMessage,
                            fontSize: isMobile ? "0.8rem" : "0.9rem",
                        }}
                    >
                        ✔ {success}
                    </div>
                )}

                <Input
                    label="Usuario"
                    placeholder="Ingresa tu usuario"
                    value={usuario}
                    onChange={(e) => setUsuario(e.target.value)}
                    onKeyDown={handleKeyDown}
                />

                <Input
                    label="Contraseña"
                    placeholder="Ingresa tu contraseña"
                    type={showPassword ? "text" : "password"}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    onKeyDown={handleKeyDown}
                    icon={showPassword ? <FiEyeOff /> : <FiEye />}
                    onIconClick={() => setShowPassword(!showPassword)}
                />

                <Input
                    label="Confirmar Contraseña"
                    placeholder="Confirma tu contraseña"
                    type={showConfirmPassword ? "text" : "password"}
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    onKeyDown={handleKeyDown}
                    icon={showConfirmPassword ? <FiEyeOff /> : <FiEye />}
                    onIconClick={() =>
                        setShowConfirmPassword(!showConfirmPassword)
                    }
                />

                <Button
                    fullWidth
                    disabled={loading}
                    onClick={handleSubmit} // ✅ onClick igual que Login
                    style={{
                        background: theme.textMuted, // ✅ mismo color que Login
                        opacity: loading ? 0.7 : 1,
                         
                        marginBottom: isMobile
                            ? "0.5vh"
                            : isTablet
                              ? "1vh"
                              : "1.5vh",
                    }}
                >
                    {loading ? "Registrando..." : "Registrarse"}
                </Button>

                <div style={styles.footerLinks}>
                    <p style={{ color: theme.text }}>¿Ya tienes cuenta? /</p>
                    <Button
                        variant="ghost"
                        fullWidth={false}
                        customFontSize="14px"
                        style={{
                            fontWeight: "bold",
                            background: theme.textMuted,
                        }}
                        onClick={() => navigate("/login")}
                    >
                        Inicia sesión
                    </Button>
                </div>
            </div>
        </div>
    );
}

const styles = {
    container: {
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
    form: {
        borderRadius: "1.5rem",
        boxShadow: "0px 20px 60px rgba(0, 0, 0, 0.3)",
        textAlign: "left",
        boxSizing: "border-box",
        zIndex: 1,
        position: "relative",
    },
    errorMessage: {
        background: "#fef2f2",
        color: "#dc2626",
        padding: "0.875rem",
        borderRadius: "0.75rem",
        marginBottom: "1rem",
        textAlign: "center",
    },
    successMessage: {
        background: "#ecfdf5",
        color: "#16a34a",
        padding: "0.875rem",
        borderRadius: "0.75rem",
        marginBottom: "1rem",
        textAlign: "center",
    },
    footerLinks: {
        display: "flex",
        flexWrap: "wrap",
        justifyContent: "center",
        alignItems: "center",
        gap: "0.5rem",
    },
};
