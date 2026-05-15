import {
    createContext,
    useCallback,
    useContext,
    useEffect, useRef,
    useState
} from 'react';
import api from '../service/apiClient';
import { createEcho } from '../service/echo';

const NotificationContext = createContext();

export function NotificationProvider({ children, user }) {
    const [notificaciones, setNotificaciones] = useState([]);
    const [noLeidas, setNoLeidas] = useState(0);
    const [conectado, setConectado] = useState(false);
    const echoRef = useRef(null);

    // Cargar desde la API
    const fetchNotificaciones = useCallback(async () => {
        if (!user) return;
        try {
            const res = await api.get('/notificaciones');
            const { data } = res.data;
            setNotificaciones(data.notificaciones || []);
            setNoLeidas(data.no_leidas || 0);
        } catch (err) {
            console.error('Error cargando notificaciones:', err);
        }
    }, [user]);

    // Conectar WebSocket
    useEffect(() => {
        if (!user) {
            echoRef.current?.disconnect();
            echoRef.current = null;
            setConectado(false);
            return;
        }

        const token = localStorage.getItem('token');
        if (!token) return;

        const echo = createEcho(token);
        echoRef.current = echo;

        echo.private(`user.${user.id}`)
            .listen('.NuevaNotificacion', (evento) => {                console.log('🔔 Notificación recibida:', evento);

                // Agregar al inicio de la lista
                setNotificaciones(prev => {
                    if (prev.find(n => n.id === evento.id)) return prev;
                    return [evento, ...prev];
                });
                // Sumar al contador
                setNoLeidas(prev => prev + 1);
            });

        echo.connector.pusher.connection.bind('conectado', () => {
            console.log('✅ WebSocket conectado');
            setConectado(true);
        });

        echo.connector.pusher.connection.bind('desconectado', () => {
            console.log('❌ WebSocket desconectado');
            setConectado(false);
        });

        fetchNotificaciones();

        return () => {
            echo.leave(`user.${user.id}`);
            echo.disconnect();
            echoRef.current = null;
            setConectado(false);
        };
    }, [user]);

   const marcarLeida = useCallback(async (id) => {
       try {
           await api.patch(`/notificaciones/${id}/leida`);

           setNotificaciones((prev) =>
               prev.map((n) =>
                   n.id === id
                       ? { ...n, is_leido: true } // 🔥 CLAVE
                       : n,
               ),
           );

           setNoLeidas((prev) => Math.max(0, prev - 1));
       } catch (err) {
           console.error("Error al marcar como leída:", err);
       }
   }, []);

    const marcarTodasLeidas = useCallback(async () => {
        try {
            await api.patch('/notificaciones/todas-leidas');
         setNotificaciones((prev) =>
             prev.map((n) => ({ ...n, is_leido: true })),
         );
            setNoLeidas(0);
        } catch (err) {
            console.error('Error al marcar todas como leídas:', err);
        }
    }, []);

    return (
        <NotificationContext.Provider value={{
            notificaciones,
            noLeidas,
            conectado,
            marcarLeida,
            marcarTodasLeidas,
            fetchNotificaciones,
        }}>
            {children}
        </NotificationContext.Provider>
    );
}

export const useNotificaciones = () => useContext(NotificationContext);

