// layouts/components/menu.config.js

import {
    Database,
    Globe,
    GraduationCap,
    HomeIcon,
    Pencil,
    PlusCircle,
    UserIcon,
    Users,
    Headset,
    Activity,
    Gamepad2,
    Puzzle
} from "lucide-react";
import Home from "../../modules/Home/pages/home";
import HomeDocente from "../../modules/Home/pages/homeDocente";
import HomeEstudiante from "../../modules/Home/pages/homeEstudiante";

import Perfil from "../PerfilScreen";

// ── Backup y Restauración ────────────────────────────────────
 import BackupPage from "../../modules/Backup/pages/BackupPage";

// CERTIFICADO USUARIO
import CertificadoUsuario from "../../modules/CertificadoUsuario/pages/CertificadoScreen";

// MATERIA ESTUDIANTE
import DetalleMateriaEstudiante from "../../modules/MateriaEstudiante/pages/DetalleMateriaEstudiante";
import ListarMateriaEstudiante from "../../modules/MateriaEstudiante/pages/ListarMateriaEstudiante";

// MATERIA HABILITADA
import CrearMateriaHabilitada from "../../modules/MateriaHabilitada/pages/CrearMateriaHabilitada";
import DetalleMateria from "../../modules/MateriaHabilitada/pages/DetalleMateria";
import ListarMateriaHabilitada from "../../modules/MateriaHabilitada/pages/ListarMateriaHabilitada";

// ACTIVIDADES GLOBALES
//Estudiantes
import DetalleActividadGlobalEstudiante from "../../modules/Actividades/pages/Estudiante/DetalleActividadGlobalEstudiante";
import ListarActividadesGlobalesEstudiante from "../../modules/Actividades/pages/Estudiante/ListarActividadesGlobalesEstudiante";

// RESOLVER QUIZ CLASICO
import RealizarQuizClasico from "../../modules/QuizClasico/pages/RealizarQuizClasico";
import RankingActividad from "../../modules/QuizRanking/pages/RankingActividad";
import RealizarQuizRanking from "../../modules/QuizRanking/pages/RealizarQuizRanking";

//DetalleActividadEstudiante
//Docentes
import DetalleActividadDocente from "../../modules/Actividades/pages/DestalleActividadDocente";
import ListarActividadesGlobales from "../../modules/Actividades/pages/ListarActividadesGlobales";
import NuevaActividadGlobal from "../../modules/Actividades/pages/NuevaActividadGlobal";

// CARRERAS
import CarreraFormPage from "../../modules/Carreras/pages/CarreraFormPage";
import CarreraPage from "../../modules/Carreras/pages/CarreraPage";

// VR PAGES
import DeportivosVR from "../../modules/Minijuego/pages/DeportivosVR";
import ArcadeVR from "../../modules/Minijuego/pages/ArcadeVR";
import PuzzlesVR from "../../modules/Minijuego/pages/PuzzlesVR";
import GameViewVR from "../../modules/Minijuego/pages/GameViewVR";

export const menuConfig = [
    {
        label: "Home Admin",
        path: "/home",
        role: "Admin",
        permission: "",
        icon: HomeIcon,
        element: Home,
        showInSidebar: false,
    },
    {
        label: "Home Estudiante",
        path: "/homeEstudiante",
        role: "Estudiante",
        permission: "",
        icon: HomeIcon,
        element: HomeEstudiante,
        showInSidebar: false,
    },
    {
        label: "Home Docente",
        path: "/homeDocente",
        role: "Docente",
        permission: "",
        icon: HomeIcon,
        element: HomeDocente,
        showInSidebar: false,
    },

    {
        label: "Usuarios",
        icon: Users,
        children: [
            {
                label: "Gestión de Usuario",
                children: [
                    { label: "Listar Estudiantes", path: "", permission: "" },
                    { label: "Listar Docentes", path: "", permission: "" },
                    {
                        label: "Listar Usuarios sin Rol",
                        path: "",
                        permission: "",
                    },
                ],
            },
            { label: "Accesos", path: "", permission: "" },
            {
                label: "Rol",
                children: [
                    { label: "Gestión Rol", path: "", permission: "" },
                    {
                        label: "Gestión Roles Usuarios",
                        path: "",
                        permission: "",
                    },
                    { label: "Reportes", path: "", permission: "" },
                ],
            },
            {
                label: "Permisos",
                children: [
                    { label: "Gestión Permisos", path: "", permission: "" },
                    {
                        label: "Gestión Permisos Roles",
                        path: "",
                        permission: "",
                    },
                ],
            },
            {
                label: "Perfil",
                path: "/Perfil",
                role: "",
                permission: "",
                icon: UserIcon,
                element: Perfil,
            },
            {
                label: "Certificado",
                path: "/certificados",
                role: "",
                permission: "indexUsuario.certificados",
                icon: UserIcon,
                element: CertificadoUsuario,
            },
        ],
    },
    {
        label: "Gestión Universitaria",
        icon: GraduationCap,
        children: [
            {
                label: "Carrera",
                path: "/carreras",
                role: "",
                permission: "",
                icon: GraduationCap,
                element: CarreraPage,
            },
            {
                label: "Nueva carrera",
                path: "/nueva-carrera",
                role: "",
                permission: "store.carreras",
                icon: PlusCircle,
                element: CarreraFormPage,
            },
            {
                label: "Editar carrera",
                path: "/carreras/:id/editar",
                role: "",
                permission: "update.carreras",
                icon: Pencil, // 👈 editar
                element: CarreraFormPage,
                showInSidebar: false,
            },
        ],

        //
    },
    {
        label: "Gestión Académica",
        icon: GraduationCap,
        children: [
            //-------------------- ---------------------------------
            //---           Docente --------------------------------
            //-------------------- ---------------------------------
            {
                label: "Gestión Materia Habilitada",
                path: "/materia-habilitada",
                permission: "index.materiaHabilitadas",
                //role: "Docente",
                element: ListarMateriaHabilitada,
            },
            {
                label: "Crear Materia Habilitada",
                path: "/Habilitar-nueva-materia",
                permission: "store.materiaHabilitadas",
                element: CrearMateriaHabilitada,
                showInSidebar: false,
            },
            {
                label: "Detalle Materia",
                path: "/ver-detalle-MateriaH/:code",
                permission: "index.materiaHabilitadas",
                element: DetalleMateria,
                showInSidebar: false,
            },
            {
                label: "Nueva Actividad Materia",
                path: "/Nueva-Actividad-Materia/:idMateriaOfertada/:code",
                permission: "store.actividades",
                element: NuevaActividadGlobal,
                showInSidebar: false,
            },

            // GLOBAL  DOCENTE
            {
                label: "Gestión Actividades Globales",
                path: "/actividades-globales",
                permission: "global.actividades",
                element: ListarActividadesGlobales,
            },
            {
                label: "Detalle Actividad",
                path: "/detalle-Actividad/:codigoActividad",
                permission: "rankingDetalle.actividades",
                element: DetalleActividadDocente,
                showInSidebar: false,
            },
           
            {
                label: "Nueva Actividad",
                path: "/Nueva-Actividad",
                permission: "store.actividades",
                element: NuevaActividadGlobal,
                role: "",
            },

            //-------------------- ---------------------------------
            //---           ESTUDIANTE --------------------------------
            //-------------------- ---------------------------------
            {
                label: "Gestión Materia Estudiante",
                path: "/materia-estudiante",
                role: "Estudiante",
                permission: "index.materiaEstudiantes",
                element: ListarMateriaEstudiante,
            },
            {
                label: "Detalle Materia Estudiante",
                path: "/ver-detalle-Materia/:code",
                role: "Estudiante",
                permission: "index.materiaEstudiantes",
                element: DetalleMateriaEstudiante,
                showInSidebar: false,
            },

            // GLOBAL ESTUDIANTE
            {
                label: "Actividad Global",
                path: "/actividades-globales-estudiante",
                permission: "global.actividades",
                element: ListarActividadesGlobalesEstudiante,
            },
            {
                label: "Detalle Actividad Global Estudiante",
                path: "/detalle-actividad-estudiante/:codigoActividad",
                permission: "rankingDetalle.actividades",
                element: DetalleActividadGlobalEstudiante,
                showInSidebar: false,
            },
          
            // RESOLVER QUIZ CLASICO
            {
                label: "realizar actividad",
                path: "/realizar-actividad/:codigoActividad",
                permission: "",
                element: RealizarQuizClasico,
                showInSidebar: false,
            },

            {
                label: "Resolver Quiz Ranking",
                path: "/resolver-quiz/:codigoActividad",
                permission: "",
                element: RealizarQuizRanking,
                showInSidebar: false,
            },

            {
                label: "Ranking Actividad",
                path: "/ranking-actividad/:codigoActividad",
                permission: "",
                element: RankingActividad,
                showInSidebar: false,
            },
            //
            {
                label: "Gestión Actividades",
                children: [],
            },
        ],
    },
    {
        label: "VR",
        icon: Headset,
        badge: "NUEVO",
        style: {
            borderLeft: "2px solid #6366f1",
            background: "rgba(99, 102, 241, 0.05)",
        },
        children: [
            {
                label: "Deportivos y Habilidad Física",
                path: "/vr/deportes",
                icon: Activity,
                element: DeportivosVR,
            },
            {
                label: "Arcade y Acción Rápida",
                path: "/vr/arcade",
                icon: Gamepad2,
                element: ArcadeVR, 
            },
            {
                label: "Puzles y Agilidad Mental",
                path: "/vr/puzzles",
                icon: Puzzle,
                element: PuzzlesVR, 
            },
            {
                label: "Jugar VR",
                path: "/vr/jugar/:gameId",
                element: GameViewVR,
                showInSidebar: false,
            }
        ],
    },
    // ── Backup y Restauración ────────────────────────────────
    {
        label: "Backup y Restauración",
        icon: Database,
        children: [
            // {
            //     label: "Crear Backup",
            //     role: "Admin",
            //     path: "/crear-backup",
            //     permission: "", // ajusta al permiso real cuando lo tengas
            //     element: CrearBackup,
            // },
            // {
            //     label: "Restauración",
            //     role: "Admin",
            //     path: "/Irestaurar",
            //     permission: "",
            //     element: IRestaurar,
            // },
            {
                label: "Backup",
                role: "Admin",
                path: "/Irestaurar",
                permission: "",
                element: BackupPage,
            },
        ],
    },
    {
        label: "Globales",
        icon: Globe,
        children: [],
    },
];
