// src/components/ToastAlert.jsx 
import React from "react";
import { toast, ToastContainer } from "react-toastify";  
import 'react-toastify/dist/ReactToastify.css';  

const ToastAlert = () => {
    return (
        <>
        
            <ToastContainer
                position="top-center"   // Posición por defecto
                autoClose={3000}       // Tiempo de cierre automático (3s)
                hideProgressBar        // Oculta la barra de progreso
                newestOnTop            // Nuevas notificaciones arriba
                closeOnClick           // Cerrar al hacer clic
                pauseOnHover           // Pausar cierre si pasas el mouse
                draggable              // Permite arrastrar la alerta
                className="toast-container-responsive" // Clase personalizada
            /> 
            <style>
                {`
                    /* Estilos generales de las notificaciones */
                    .toast-container-responsive {
                        width: auto !important;
                        max-width: 100% !important;
                    }
                    
                    .toast-container-responsive .Toastify__toast {
                        margin: 8px;
                        border-radius: 8px;
                    }

                    /* Estilo especial para confirmaciones */
                    .confirm-toast {
                        background-color: #A6C4FF !important;
                        width: 90% !important;
                        max-width: 400px !important;
                        margin: 0 auto !important;
                        left: 0 !important;
                        right: 0 !important;
                        transform: translateX(0) !important;
                        border-radius: 8px !important;
                        text-align: center !important;
                        top: 45% !important;  // Centrada verticalmente
                    }
                    
                    /* Cuerpo del toast de confirmación */
                    .confirm-toast-body {
                        color: white !important;
                    }
                    
                    /* Contenido del mensaje */
                    .confirm-toast-content {
                        padding: 10px;
                        color: white;
                    }
                    
                    /* Estilos del párrafo */
                    .confirm-toast-content p {
                        margin: 0 0 15px 0;
                        font-size: 16px;
                        line-height: 1.4;
                    }
                    
                    /* Botonera de confirmación */
                    .confirm-toast-buttons {
                        display: flex;
                        justify-content: center;
                        gap: 12px;
                        flex-wrap: wrap;
                    }
                    
                    /* Estilo base de botones */
                    .confirm-btn {
                        border: none;
                        padding: 8px 16px;
                        border-radius: 4px;
                        cursor: pointer;
                        font-size: 14px;
                        min-width: 80px;
                        transition: opacity 0.2s;
                    }
                    
                    .confirm-btn:hover {
                        opacity: 0.9;
                    }
                    
                    /* Botón "Sí" */
                    .confirm-yes {
                        background-color: #2563eb;
                        color: white;
                    }
                    
                    /* Botón "No" */
                    .confirm-no {
                        background-color: #dc2626;
                        color: white;
                    }
                    
                    /* Personalización del botón de cerrar (X) */
                    .confirm-toast .Toastify__close-button {
                        color: white;
                        opacity: 0.8;
                    }
                    
                    .confirm-toast .Toastify__close-button:hover {
                        opacity: 1;
                    }
                    
                    /* Estilos responsivos para tablets */
                    @media (max-width: 768px) {
                        .toast-container-responsive .Toastify__toast {
                            margin: 8px !important;
                            border-radius: 8px !important;
                        }
                        
                        .confirm-toast {
                            width: 95% !important;
                            top: 30% !important;
                        }
                        
                        .confirm-toast-content p {
                            font-size: 15px;
                        }
                        
                        .confirm-btn {
                            padding: 10px 14px;
                            font-size: 15px;
                        }
                    }
                    
                    /* Estilos responsivos para móviles */
                    @media (max-width: 480px) {
                        .confirm-toast {
                            width: 100% !important;
                            border-radius: 0 !important;
                            top: 20% !important;
                        }
                        
                        .confirm-toast-content p {
                            font-size: 14px;
                        }
                        
                        .confirm-toast-buttons {
                            flex-direction: column;
                            align-items: center;
                        }
                        
                        .confirm-btn {
                            width: 100%;
                            max-width: 200px;
                        }
                        
                        /* Ajuste para notificaciones top-right en pantallas pequeñas */
                        .toast-container-responsive .Toastify__toast--top-right {
                            top: 1em;
                            right: 1em;
                        }
                    }
                `}
            </style>
        </>
    );
};

// ---- Funciones reutilizables para mostrar notificaciones rápidas ----
export const notifySuccess = (message) => toast.success(message); // Notificación de éxito
export const notifyError = (message) => toast.error(message);     // Notificación de error
export const notifyInfo = (message) => toast.info(message);       // Notificación de información
export const notifyWarning = (message) => toast.warning(message); // Notificación de advertencia

// ---- Función personalizada para confirmación con botones ----
export const notifyConfirm = (message, onConfirm) => {
    // Cierra cualquier confirmación abierta antes de mostrar una nueva
    toast.dismiss();

    // Muestra un toast con botones de confirmación
    toast.info(
        <div className="confirm-toast-content">
            <p>{message}</p>
            <div className="confirm-toast-buttons">
                {/* Botón Sí -> ejecuta callback y cierra */}
                <button
                    onClick={() => { toast.dismiss(); onConfirm(); }}
                    className="confirm-btn confirm-yes"
                >
                    Sí
                </button>
                {/* Botón No -> solo cierra */}
                <button
                    onClick={() => toast.dismiss()}
                    className="confirm-btn confirm-no"
                >
                    No
                </button>
            </div>
        </div>,
        {
            autoClose: false,                 // No se cierra automáticamente
            closeOnClick: false,              // Evita cierre al hacer clic
            className: "confirm-toast",       // Estilos personalizados
            bodyClassName: "confirm-toast-body",
            closeButton: true,                // Mostrar botón de cierre (X)
        }
    );
};

export default ToastAlert; // Exporta el componente principal
