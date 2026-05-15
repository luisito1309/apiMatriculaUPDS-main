import React from 'react';
import { Plus, Trash2, CheckCircle, Circle, X } from "lucide-react";
import { Input, Select, Textarea } from "../../../../components/common/forms";
import { Button } from "../../../../components/common/ui";

/**
 * Componente para gestionar la lista de preguntas de una actividad.
 * @param {Array} preguntas - Lista de preguntas en el estado.
 * @param {Function} setPreguntas - Setter para actualizar la lista de preguntas.
 */
const PreguntasComponente = ({ preguntas, setPreguntas }) => {

    const addQuestion = () => {
        setPreguntas([...preguntas, {
            id: Date.now(),
            enunciado: '',
            tipo: 'multiple',
            opciones: [
                { id: Date.now() + 1, texto: '', esCorrecta: false },
                { id: Date.now() + 2, texto: '', esCorrecta: false },
                { id: Date.now() + 3, texto: '', esCorrecta: true }
            ],
            respuestaCorrecta: 'verdadero'
        }]);
    };

    const removeQuestion = (id) => {
        setPreguntas(preguntas.filter(q => q.id !== id));
    };

    const updateQuestion = (id, field, value) => {
        setPreguntas(preguntas.map(q => q.id === id ? { ...q, [field]: value } : q));
    };

    const addOption = (qId) => {
        setPreguntas(preguntas.map(q => {
            if (q.id === qId) {
                return {
                    ...q,
                    opciones: [...q.opciones, { id: Date.now(), texto: '', esCorrecta: false }]
                };
            }
            return q;
        }));
    };

    const updateOption = (qId, oId, field, value) => {
        setPreguntas(preguntas.map(q => {
            if (q.id === qId) {
                const newOpciones = q.opciones.map(o => {
                    if (o.id === oId) {
                        return { ...o, [field]: value };
                    }
                    if (field === 'esCorrecta' && value === true) {
                        return { ...o, [field]: false };
                    }
                    return o;
                });
                return { ...q, opciones: newOpciones };
            }
            return q;
        }));
    };

    const removeOption = (qId, oId) => {
        setPreguntas(preguntas.map(q => {
            if (q.id === qId) {
                return { ...q, opciones: q.opciones.filter(o => o.id !== oId) };
            }
            return q;
        }));
    };

    const questionTypes = [
        { value: 'opcion_multiple', label: 'Opción múltiple' },
        { value: 'verdadero_falso', label: 'Verdadero / Falso' },
        { value: 'abierta', label: 'Abierta' }
    ];

    return (
        <div style={styles.container}>
            <div style={styles.preguntaHeader}>
                <Button onClick={addQuestion} variant="ghost" style={styles.addPreguntaBtn}>
                    <Plus size={20} /> nueva pregunta
                </Button>
            </div>

            {preguntas.map((pregunta, index) => (
                <div key={pregunta.id} style={styles.preguntaCard}>
                    <div style={styles.preguntaActions}>
                        <button onClick={() => removeQuestion(pregunta.id)} style={styles.deleteBtn}>
                            <X size={20} />
                        </button>
                    </div>

                    <div style={styles.preguntaGrid}>
                        <div style={{ flex: 2 }}>
                            <Textarea 
                                label="ENUNCIADO PREGUNTA"
                                value={pregunta.enunciado} 
                                onChange={(e) => updateQuestion(pregunta.id, 'enunciado', e.target.value)}
                                rows={3}
                                style={styles.customTextarea}
                            />
                        </div>
                        <div style={{ flex: 0.5 }}>
                            <Select 
                            
                                label="TIPO PREGUNTA"
                                value={pregunta.tipo} 
                                options={questionTypes}
                                onChange={(e) => updateQuestion(pregunta.id, 'tipo', e.target.value)}
                            />
                        </div>
                    </div>

                    {/* Opciones según tipo */}
                    <div style={{ marginTop: '20px' }}>
                        {pregunta.tipo === 'multiple' && (
                            <div style={styles.opcionesList}>
                                {pregunta.opciones.map((opc, idx) => (
                                    <div key={opc.id} style={styles.opcionRow}>
                                        <span style={styles.opcionLetra}>{String.fromCharCode(65 + idx)})</span>
                                        <div style={{ flex: 1 }}>
                                            <Input 
                                                value={opc.texto} 
                                                onChange={(e) => updateOption(pregunta.id, opc.id, 'texto', e.target.value)}
                                                placeholder={`Opción ${String.fromCharCode(65 + idx)}`}
                                            />
                                        </div>
                                        <div 
                                            onClick={() => updateOption(pregunta.id, opc.id, 'esCorrecta', !opc.esCorrecta)}
                                            style={styles.correctaContainer}
                                        >
                                            {opc.esCorrecta ? <CheckCircle size={24} color="#00d1ff" /> : <Circle size={24} color="#fff" />}
                                            <span style={styles.correctaBadge}>CORRECTA</span>
                                        </div>
                                        <button onClick={() => removeOption(pregunta.id, opc.id)} style={styles.removeOpcBtn}>
                                            <Trash2 size={18} />
                                        </button>
                                    </div>
                                ))}
                                <Button onClick={() => addOption(pregunta.id)} variant="ghost" size="sm" style={styles.addOpcionBtn}>
                                    <Plus size={16} /> nueva opcion
                                </Button>
                            </div>
                        )}

                        {pregunta.tipo === 'falso_verdadero' && (
                            <div style={styles.fvContainer}>
                                <div 
                                    onClick={() => updateQuestion(pregunta.id, 'respuestaCorrecta', 'falso')}
                                    style={styles.fvRow}
                                >
                                    {pregunta.respuestaCorrecta === 'falso' ? <CheckCircle size={24} color="#00d1ff" /> : <Circle size={24} color="#fff" />}
                                    <span style={styles.fvLabel}>FALSO</span>
                                </div>
                                <div 
                                    onClick={() => updateQuestion(pregunta.id, 'respuestaCorrecta', 'verdadero')}
                                    style={styles.fvRow}
                                >
                                    {pregunta.respuestaCorrecta === 'verdadero' ? <CheckCircle size={24} color="#00d1ff" /> : <Circle size={24} color="#fff" />}
                                    <span style={styles.fvLabel}>VERDADERO</span>
                                </div>
                            </div>
                        )}

                        {pregunta.tipo === 'abierta' && (
                            <div style={styles.abiertaContainer}>
                                <span style={styles.abiertaPrefix}>R.</span>
                                <div style={{ flex: 1, maxWidth: '100%' }}>
                                    <Input
                                        value={pregunta.respuestaTexto || ''}
                                        onChange={(e) => updateQuestion(pregunta.id, 'respuestaTexto', e.target.value)}
                                        placeholder="Escribe la respuesta esperada..."
                                    />
                                </div>
                            </div>
                        )}
                    </div>
                </div>
            ))}
        </div>
    );
};

const styles = {
    container: {
        width: '100%',
    },
    preguntaHeader: {
        display: 'flex',
        justifyContent: 'flex-end',
        marginTop: '30px',
        marginBottom: '15px',
    },
    addPreguntaBtn: {
        color: '#fff',
        fontWeight: 'bold',
        gap: '8px',
        border: 'none'
    },
    preguntaCard: {
        backgroundColor: 'rgba(255,255,255,0.03)',
        border: '1px solid rgba(255,255,255,0.1)',
        padding: '25px',
        borderRadius: '1.25rem',
        marginBottom: '20px',
        position: 'relative',
    },
    preguntaActions: {
        position: 'absolute',
        top: '15px',
        right: '15px',
        zIndex: 5,
    },
    deleteBtn: {
        background: 'none',
        border: 'none',
        color: '#ff4d4d',
        cursor: 'pointer',
        transition: 'transform 0.2s ease',
    },
    preguntaGrid: {
        display: 'flex',
        gap: '30px',
        flexWrap: 'wrap',
    },
    customTextarea: {
        marginBottom: 0,
    },
    opcionesList: {
        display: 'flex',
        flexDirection: 'column',
        gap: '12px',
    },
    opcionRow: {
        display: 'flex',
        alignItems: 'center',
        gap: '15px',
    },
    opcionLetra: {
        fontWeight: 'bold',
        fontSize: '1.1rem',
        minWidth: '25px',
        color: '#00d1ff',
    },
    correctaContainer: {
        cursor: 'pointer',
        display: 'flex',
        alignItems: 'center',
        gap: '10px',
        minWidth: '120px',
    },
    correctaBadge: {
        fontSize: '0.75rem',
        fontWeight: 'bold',
        backgroundColor: '#fff',
        color: '#333',
        padding: '5px 10px',
        borderRadius: '8px',
        textTransform: 'uppercase',
    },
    addOpcionBtn: {
        color: '#fff',
        gap: '5px',
        marginTop: '10px',
        alignSelf: 'flex-start',
        border: 'none'
    },
    removeOpcBtn: {
        background: 'none',
        border: 'none',
        color: 'rgba(255,255,255,0.3)',
        cursor: 'pointer',
    },
    fvContainer: {
        display: 'flex',
        flexDirection: 'column',
        gap: '15px',
    },
    fvRow: {
        display: 'flex',
        alignItems: 'center',
        gap: '15px',
        cursor: 'pointer',
    },
    fvLabel: {
        backgroundColor: '#fff',
        color: '#333',
        padding: '8px 25px',
        borderRadius: '10px',
        fontWeight: 'bold',
        minWidth: '140px',
        textAlign: 'center',
        fontSize: '0.9rem',
    },
    abiertaContainer: {
        display: 'flex',
        alignItems: 'center',
        gap: '20px',
    },
    abiertaPrefix: {
        fontSize: '1.5rem',
        fontWeight: '900',
        color: '#00d1ff',
    }
};

export default PreguntasComponente;
