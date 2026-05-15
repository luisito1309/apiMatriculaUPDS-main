// modules/QuizRanking/pages/RealizarQuizRanking.jsx
import { useNavigate, useParams } from "react-router-dom";
import Loader from "../../../components/common/ui/Loader";
import PantallaAgotado from "../../QuizClasico/components/PantallaAgotado";
import PantallaInicio from "../../QuizClasico/components/PantallaInicio";
import PantallaFinalizadoRanking from "../components/PantallaFinalizadoRanking";
import PantallaPreguntaRanking from "../components/PantallaPreguntaRanking";
import { useQuizRanking } from "../hooks/useQuizRanking";

export default function RealizarQuizRanking() {
    const { codigoActividad } = useParams();
    const navigate = useNavigate();

    const {
        quiz,
        loading,
        error,
        quizIniciado,
        indicePregunta,
        preguntaActual,
        totalPreguntas,
        respuestaActual,
        finalizado,
        enviando,
        feedback,
        codigoMateria,
        comenzar,
        seleccionar,
        confirmarYAvanzar,
    } = useQuizRanking(codigoActividad);

    if (loading)
        return <Loader theme={{ background: "rgba(255,255,255,0.05)" }} />;
    if (error) return <div style={styles.statusMsg}>{error}</div>;
    if (!quiz) return null;

    // Finalizado → pantalla de cierre con redirect automático
    if (finalizado) {
        return <PantallaFinalizadoRanking codigoMateria={codigoMateria} />;
    }

    // Quiz en curso
    if (quizIniciado && preguntaActual) {
        return (
            <PantallaPreguntaRanking
                pregunta={preguntaActual}
                indicePregunta={indicePregunta}
                totalPreguntas={totalPreguntas}
                respuestaActual={respuestaActual}
                enviando={enviando}
                feedback={feedback}
                onSeleccionar={(texto) =>
                    seleccionar(preguntaActual.idPregunta, texto)
                }
                onConfirmar={confirmarYAvanzar}
            />
        );
    }

    // Agotó intentos
    if (quiz.agotoIntentos) {
        return (
            <PantallaAgotado
                quiz={quiz}
                onVolver={() =>
                    navigate(
                        codigoMateria
                            ? `/ver-detalle-Materia/${codigoMateria}`
                            : -1,
                    )
                }
            />
        );
    }

    // Pantalla de inicio — el docente ya inició, el estudiante llega directo aquí
    return (
        <PantallaInicio
            quiz={quiz}
            onComenzar={comenzar}
            onVolver={() =>
                navigate(
                    codigoMateria
                        ? `/ver-detalle-Materia/${codigoMateria}`
                        : -1,
                )
            }
        />
    );
}

const styles = {
    statusMsg: {
        color: "white",
        textAlign: "center",
        padding: "100px",
        fontSize: "20px",
    },
};
