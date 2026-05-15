// modules/QuizRanking/services/api/quizRankingService.js
import apiClient from "../../../service/apiClient";

export const getQuizRanking = (codigoActividad) =>
    apiClient.get(`/quiz-ranking/${codigoActividad}`);
export const iniciarSalaRanking = (codigoActividad) =>
    apiClient.post(`/quiz-ranking/${codigoActividad}/iniciar-sala`);
export const iniciarQuizRanking = (codigoActividad) =>
    apiClient.post(`/quiz-ranking/${codigoActividad}/iniciar`);
export const entregarQuizRanking = (idParticipacion, respuestas) =>
    apiClient.post(`/quiz-ranking/${idParticipacion}/entregar`, { respuestas });
 
export const responderPregunta = (idParticipacion, data) =>
    apiClient.post(`/quiz-ranking/${idParticipacion}/responder`, data);