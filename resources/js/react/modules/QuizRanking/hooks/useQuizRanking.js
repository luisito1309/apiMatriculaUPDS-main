// modules/QuizRanking/hooks/useQuizRanking.js
import { useCallback, useEffect, useState } from "react";
import { useLocation } from "react-router-dom";
import { adaptQuizClasico } from "../../QuizClasico/services/adapters/quizClasicoAdapter";
import {
    getQuizRanking,
    iniciarQuizRanking,
    responderPregunta as responderPreguntaApi,
} from "../services/quizRanking.service";

export const useQuizRanking = (codigoActividad) => {
    const location = useLocation();
    const codigoMateria = location.state?.codigoMateria ?? null;

    const [quiz, setQuiz] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [idParticipacion, setIdParticipacion] = useState(null);
    const [quizIniciado, setQuizIniciado] = useState(false);
    const [indicePregunta, setIndicePregunta] = useState(0);
    const [respuestas, setRespuestas] = useState({}); // { idPregunta: textoRespuesta }
    const [respondidas, setRespondidas] = useState(new Set()); // ids ya enviados al backend
    const [finalizado, setFinalizado] = useState(false);
    const [enviando, setEnviando] = useState(false);
    const [feedback, setFeedback] = useState(null); // { esCorrecta, puntaje }

    useEffect(() => {
        const fetchQuiz = async () => {
            try {
                setLoading(true);
                const res = await getQuizRanking(codigoActividad);
                const adapted = adaptQuizClasico(res.data.data);
                setQuiz(adapted);

                if (adapted.enCurso && adapted.idParticipacionEnCurso) {
                    setIdParticipacion(adapted.idParticipacionEnCurso);
                    setQuizIniciado(true);
                }
            } catch {
                setError("No se pudo cargar el quiz.");
            } finally {
                setLoading(false);
            }
        };
        fetchQuiz();
    }, [codigoActividad]);

    const comenzar = useCallback(async () => {
        try {
            setLoading(true);
            const res = await iniciarQuizRanking(codigoActividad);
            const { idParticipacionActividad, quiz: quizData } = res.data.data;
            setIdParticipacion(idParticipacionActividad);
            setQuiz({ ...adaptQuizClasico(quizData), agotoIntentos: false });
            setQuizIniciado(true);
            setIndicePregunta(0);
            setRespuestas({});
            setRespondidas(new Set());
        } catch {
            setError("No se pudo iniciar el quiz.");
        } finally {
            setLoading(false);
        }
    }, [codigoActividad]);

    // Guarda la selección local (sin enviar aún)
    const seleccionar = useCallback((idPregunta, textoRespuesta) => {
        setRespuestas((prev) => ({ ...prev, [idPregunta]: textoRespuesta }));
    }, []);

    // Envía la respuesta al backend y avanza
    const confirmarYAvanzar = useCallback(async () => {
        if (!idParticipacion || enviando) return;
        const preguntaActual = quiz?.preguntas?.[indicePregunta];
        if (!preguntaActual) return;

        const respuestaTexto = respuestas[preguntaActual.idPregunta];
        if (!respuestaTexto) return;

        try {
            setEnviando(true);
            const res = await responderPreguntaApi(idParticipacion, {
                idPregunta: preguntaActual.idPregunta,
                respuestaTexto,
            });

            const { esCorrecta, puntaje, finalizado: esFinal } = res.data.data;

            setFeedback({ esCorrecta, puntaje });
            setRespondidas(
                (prev) => new Set([...prev, preguntaActual.idPregunta]),
            );

            if (esFinal) {
                setFinalizado(true);
            } else {
                // Avanza a la siguiente después de 800ms (para mostrar feedback)
                setTimeout(() => {
                    setFeedback(null);
                    setIndicePregunta((i) => i + 1);
                }, 800);
            }
        } catch {
            setError("Error al enviar respuesta.");
        } finally {
            setEnviando(false);
        }
    }, [idParticipacion, enviando, quiz, indicePregunta, respuestas]);

    const preguntaActual = quiz?.preguntas?.[indicePregunta] ?? null;
    const totalPreguntas = quiz?.preguntas?.length ?? 0;
    const respuestaActual = preguntaActual
        ? (respuestas[preguntaActual.idPregunta] ?? "")
        : "";
    const yaRespondida = preguntaActual
        ? respondidas.has(preguntaActual.idPregunta)
        : false;

    return {
        quiz,
        loading,
        error,
        quizIniciado,
        indicePregunta,
        preguntaActual,
        totalPreguntas,
        respuestaActual,
        yaRespondida,
        finalizado,
        enviando,
        feedback,
        codigoMateria,
        comenzar,
        seleccionar,
        confirmarYAvanzar,
    };
};
