// modules/QuizClasico/services/quizClasico.service.js
import apiClient from "../../../service/apiClient";

export const getQuizClasico = (codigoActividad) =>
    apiClient.get(`/quiz-clasico/${codigoActividad}`);

export const iniciarQuiz = (codigoActividad) =>
    apiClient.post(`/quiz-clasico/${codigoActividad}/iniciar`);

export const entregarQuiz = (idParticipacion, respuestas) =>
    apiClient.post(`/quiz-clasico/${idParticipacion}/entregar`, { respuestas });
