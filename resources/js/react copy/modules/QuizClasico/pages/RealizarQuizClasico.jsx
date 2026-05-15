import { useEffect } from "react";
import { useNavigate, useParams } from "react-router-dom";
import Loader from "../../../components/common/ui/Loader";
import PantallaAgotado from "../components/PantallaAgotado";
import PantallaInicio from "../components/PantallaInicio";
import PantallaPregunta from "../components/PantallaPregunta";
import { useQuizClasico } from "../hooks/useQuizClasico";

export default function RealizarQuizClasico() {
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
        todasRespondidas,
        resultado,
        enviando,
        codigoMateria,
        comenzar,
        responder,
        siguiente,
        anterior,
        entregar,
    } = useQuizClasico(codigoActividad);

    // Redirige automáticamente tras resultado con alerta
    useEffect(() => {
        if (!resultado) return;

        const aprobado =
            resultado.puntajeActividad >= quiz?.puntajeActividad * 0.51;
        const mensaje = aprobado
            ? `✅ ¡Quiz entregado! Obtuviste ${resultado.puntajeActividad} pts`
            : `📋 Quiz entregado. Obtuviste ${resultado.puntajeActividad} pts`;

        alert(mensaje);

        const destino = codigoMateria
            ? `/ver-detalle-Materia/${codigoMateria}`
            : -1;

        navigate(destino);
    }, [resultado]);

    if (loading)
        return <Loader theme={{ background: "rgba(255,255,255,0.05)" }} />;
    if (error) return <div style={styles.statusMsg}>{error}</div>;
    if (!quiz) return null;

    if (quizIniciado && preguntaActual) {
        return (
            <PantallaPregunta
                pregunta={preguntaActual}
                indicePregunta={indicePregunta}
                totalPreguntas={totalPreguntas}
                respuestaActual={respuestaActual}
                todasRespondidas={todasRespondidas}
                enviando={enviando}
                onResponder={(texto) =>
                    responder(preguntaActual.idPregunta, texto)
                }
                onSiguiente={siguiente}
                onAnterior={anterior}
                onEntregar={entregar}
            />
        );
    }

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
