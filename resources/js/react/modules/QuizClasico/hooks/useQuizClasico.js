// modules/QuizClasico/hooks/useQuizClasico.js
import { useCallback, useEffect, useState } from "react";
import { adaptQuizClasico } from "../services/adapters/quizClasicoAdapter";
import {
    entregarQuiz as entregarQuizApi,
    getQuizClasico,
    iniciarQuiz as iniciarQuizApi,
} from "../services/quizClasico.service";

export const useQuizClasico = (codigoActividad) => {
    const [quiz, setQuiz] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [idParticipacion, setIdParticipacion] = useState(null);
    const codigoMateria = location.state?.codigoMateria ?? null;

    const [quizIniciado, setQuizIniciado] = useState(false);
    const [indicePregunta, setIndicePregunta] = useState(0);
    const [respuestas, setRespuestas] = useState({});
    const [resultado, setResultado] = useState(null);
    const [enviando, setEnviando] = useState(false);

    useEffect(() => {
        const fetchQuiz = async () => {
            try {
                setLoading(true);
                const res = await getQuizClasico(codigoActividad);
                const adapted = adaptQuizClasico(res.data.data);
                setQuiz(adapted);
                if (adapted.enCurso && adapted.idParticipacionEnCurso) {
                    setIdParticipacion(adapted.idParticipacionEnCurso);
                    setQuizIniciado(true);
                }
            } catch {
                setError("No se pudo cargar la actividad.");
            } finally {
                setLoading(false);
            }
        };
        fetchQuiz();
    }, [codigoActividad]);

    const comenzar = useCallback(async () => {
        try {
            setLoading(true);
            const res = await iniciarQuizApi(codigoActividad);
            const { idParticipacionActividad, quiz } = res.data.data;
            setIdParticipacion(idParticipacionActividad);
            setQuiz({ ...adaptQuizClasico(quiz), agotoIntentos: false });
            setQuizIniciado(true);
            setIndicePregunta(0);
            setRespuestas({});
        } catch {
            setError("No se pudo iniciar el quiz.");
        } finally {
            setLoading(false);
        }
    }, [codigoActividad]);

    const responder = useCallback((idPregunta, textoRespuesta) => {
        setRespuestas((prev) => ({ ...prev, [idPregunta]: textoRespuesta }));
    }, []);

    const siguiente = useCallback(() => {
        setIndicePregunta((i) =>
            Math.min(i + 1, (quiz?.preguntas?.length ?? 1) - 1),
        );
    }, [quiz]);

    const anterior = useCallback(() => {
        setIndicePregunta((i) => Math.max(i - 1, 0));
    }, []);

    const entregar = useCallback(async () => {
        if (!idParticipacion) return;
        try {
            setEnviando(true);
            const payload = Object.entries(respuestas).map(
                ([idPregunta, respuestaTexto]) => {
                    const texto =
                        typeof respuestaTexto === "object"
                            ? Object.entries(respuestaTexto)
                                  .map(
                                      ([pinId, opcion]) => `${pinId}:${opcion}`,
                                  )
                                  .join(",")
                            : respuestaTexto;
                    return {
                        idPregunta: Number(idPregunta),
                        respuestaTexto: texto,
                    };
                },
            );
            const res = await entregarQuizApi(idParticipacion, payload);
            setResultado(res.data.data);
            setQuizIniciado(false);
        } catch {
            setError("Error al entregar el quiz.");
        } finally {
            setEnviando(false);
        }
    }, [idParticipacion, respuestas]);

    const preguntaActual = quiz?.preguntas?.[indicePregunta] ?? null;
    const totalPreguntas = quiz?.preguntas?.length ?? quiz?.totalPreguntas ?? 0;
    const respuestaActual = preguntaActual
        ? (respuestas[preguntaActual.idPregunta] ?? "")
        : "";

    const todasRespondidas =
        totalPreguntas > 0 &&
        quiz?.preguntas?.every((p) => {
            if (
                p.tipoPregunta === "Emparejar 3d" ||
                p.tipoPregunta === "emparejar3D"
            ) {
                const pines = p.medioPregunta?.pines ?? [];
                if (pines.length === 0) return false;
                const respuesta = respuestas[p.idPregunta];
                return (
                    respuesta &&
                    typeof respuesta === "object" &&
                    pines.every((pin) => respuesta[pin.id])
                );
            }
            return Boolean(respuestas[p.idPregunta]);
        });

    return {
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
    };
};
