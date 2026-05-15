import { Navigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function ProtectedRoute({
  children,
  requiredRole,
  requiredPermission
}) {
  const { user, hasRole, hasPermission, loading } = useAuth();

  // Si todavía está cargando el estado de autenticación
  if (loading) return null;

  // Si no hay usuario → redirigir a login
  if (!user) {
    return <Navigate to="/login" replace />;
  }

  // 🔥 Validación OR: basta con cumplir rol o permiso
  const hasRoleAccess = requiredRole
    ? Array.isArray(requiredRole)
      ? requiredRole.some(r => hasRole(r))
      : hasRole(requiredRole)
    : false;

  const hasPermissionAccess = requiredPermission
    ? Array.isArray(requiredPermission)
      ? requiredPermission.some(p => hasPermission(p))
      : hasPermission(requiredPermission)
    : false;

  // Si hay rol o permiso definido y el usuario no cumple ninguno → bloqueado
  if ((requiredRole || requiredPermission) && !(hasRoleAccess || hasPermissionAccess)) {
    return <Navigate to="/Unauthorized" replace />;
  }

  // Si pasa la validación → renderiza los hijos
  return children;
}