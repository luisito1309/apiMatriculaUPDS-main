// modules/Actividad/components/Visor3DDocente.jsx
// Dependencias: npm install three
import { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader";

const MAX_PINES = 3;
const COLORES_PIN = ["#ff4d4d", "#00d1ff", "#f59e0b"];
const LABELS_PIN = ["PIN 1", "PIN 2", "PIN 3"];

// ─────────────────────────────────────────────────────────────────────────────
// Props:
//   modelUrl   : string  — blob URL del .glb subido
//   pines      : array   — [{ id, posicion:{x,y,z}, etiqueta, opciones:[{id,texto,esCorrecta}] }]
//   onPinesChange : fn   — callback cuando cambian los pines
// ─────────────────────────────────────────────────────────────────────────────
export default function Visor3DDocente({
    modelUrl,
    pines = [],
    onPinesChange,
}) {
    const mountRef = useRef(null);
    const sceneRef = useRef(null);
    const cameraRef = useRef(null);
    const rendererRef = useRef(null);
    const controlsRef = useRef(null);
    const modelRef = useRef(null);
    const pinesRef = useRef([]); // THREE.Mesh de los pines
    const raycasterRef = useRef(new THREE.Raycaster());
    const mouseRef = useRef(new THREE.Vector2());

    const [pinActivo, setPinActivo] = useState(null); // índice del pin abierto
    const [cargando, setCargando] = useState(true);
    const [error, setError] = useState(null);

    // ── Inicializar Three.js ────────────────────────────────────────────────
    useEffect(() => {
        const el = mountRef.current;
        if (!el) return;

        const W = el.clientWidth;
        const H = el.clientHeight;

        // Escena
        const scene = new THREE.Scene();
        scene.background = new THREE.Color(0x0d1117);
        sceneRef.current = scene;

        // Cámara
        const camera = new THREE.PerspectiveCamera(45, W / H, 0.01, 1000);
        camera.position.set(0, 1.5, 4);
        cameraRef.current = camera;

        // Renderer
        const renderer = new THREE.WebGLRenderer({ antialias: true });
        renderer.setSize(W, H);
        renderer.setPixelRatio(window.devicePixelRatio);
        renderer.shadowMap.enabled = true;
        el.appendChild(renderer.domElement);
        rendererRef.current = renderer;

        // Iluminación
        scene.add(new THREE.AmbientLight(0xffffff, 0.8));
        const dir = new THREE.DirectionalLight(0xffffff, 1.2);
        dir.position.set(5, 10, 7);
        scene.add(dir);
        const fill = new THREE.DirectionalLight(0x8ec5fc, 0.4);
        fill.position.set(-5, -2, -5);
        scene.add(fill);

        // Grid sutil
        const grid = new THREE.GridHelper(10, 20, 0x1e293b, 0x1e293b);
        scene.add(grid);

        // OrbitControls
        const controls = new OrbitControls(camera, renderer.domElement);
        controls.enableDamping = true;
        controls.dampingFactor = 0.07;
        controls.minDistance = 0.5;
        controls.maxDistance = 20;
        controlsRef.current = controls;

        // Loop
        let raf;
        const animate = () => {
            raf = requestAnimationFrame(animate);
            controls.update();
            renderer.render(scene, camera);
        };
        animate();

        // Resize
        const onResize = () => {
            const w = el.clientWidth;
            const h = el.clientHeight;
            camera.aspect = w / h;
            camera.updateProjectionMatrix();
            renderer.setSize(w, h);
        };
        window.addEventListener("resize", onResize);

        return () => {
            cancelAnimationFrame(raf);
            window.removeEventListener("resize", onResize);
            renderer.dispose();
            el.removeChild(renderer.domElement);
        };
    }, []);

    // ── Cargar modelo GLTF ─────────────────────────────────────────────────
    useEffect(() => {
        if (!modelUrl || !sceneRef.current) return;

        setCargando(true);
        setError(null);

        // Limpiar modelo anterior
        if (modelRef.current) {
            sceneRef.current.remove(modelRef.current);
            modelRef.current = null;
        }

        const loader = new GLTFLoader();
        loader.load(
            modelUrl,
            (gltf) => {
                const model = gltf.scene;

                // Centrar y escalar automáticamente
                const box = new THREE.Box3().setFromObject(model);
                const center = box.getCenter(new THREE.Vector3());
                const size = box.getSize(new THREE.Vector3());
                const maxDim = Math.max(size.x, size.y, size.z);
                const scale = 2.5 / maxDim;

                model.scale.setScalar(scale);
                model.position.sub(center.multiplyScalar(scale));

                sceneRef.current.add(model);
                modelRef.current = model;

                // Ajustar cámara
                cameraRef.current.position.set(
                    0,
                    size.y * scale * 0.5,
                    maxDim * scale * 2,
                );
                controlsRef.current.target.set(0, 0, 0);
                controlsRef.current.update();

                setCargando(false);
                // Re-renderizar pines existentes
                _renderizarPines(pines);
            },
            undefined,
            (err) => {
                setError("No se pudo cargar el modelo 3D");
                setCargando(false);
            },
        );
    }, [modelUrl]);

    // ── Sincronizar pines con Three.js ────────────────────────────────────
    useEffect(() => {
        _renderizarPines(pines);
    }, [pines]);

    const _renderizarPines = (listaPines) => {
        if (!sceneRef.current) return;

        // Limpiar pines anteriores
        pinesRef.current.forEach((m) => sceneRef.current.remove(m));
        pinesRef.current = [];

        listaPines.forEach((pin, i) => {
            const mesh = _crearMeshPin(i, pin.posicion);
            sceneRef.current.add(mesh);
            pinesRef.current.push(mesh);
        });
    };

    const _crearMeshPin = (indice, posicion) => {
        const color = COLORES_PIN[indice] ?? "#ffffff";
        const geo = new THREE.SphereGeometry(0.07, 16, 16);
        const mat = new THREE.MeshStandardMaterial({
            color,
            emissive: color,
            emissiveIntensity: 0.6,
            roughness: 0.2,
            metalness: 0.4,
        });
        const mesh = new THREE.Mesh(geo, mat);
        mesh.position.set(posicion.x, posicion.y, posicion.z);
        mesh.userData.pinIndice = indice;

        // Anillo exterior
        const ringGeo = new THREE.TorusGeometry(0.1, 0.015, 8, 32);
        const ringMat = new THREE.MeshStandardMaterial({
            color,
            transparent: true,
            opacity: 0.5,
        });
        const ring = new THREE.Mesh(ringGeo, ringMat);
        mesh.add(ring);

        return mesh;
    };

    // ── Click en el canvas ─────────────────────────────────────────────────
    const handleCanvasClick = (e) => {
        if (!mountRef.current || !sceneRef.current || !modelRef.current) return;

        const rect = mountRef.current.getBoundingClientRect();
        mouseRef.current.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
        mouseRef.current.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;

        raycasterRef.current.setFromCamera(mouseRef.current, cameraRef.current);

        // 1. ¿Hizo clic en un pin existente?
        const hitPin = raycasterRef.current.intersectObjects(
            pinesRef.current,
            true,
        );
        if (hitPin.length > 0) {
            const idx =
                hitPin[0].object.userData.pinIndice ??
                hitPin[0].object.parent?.userData.pinIndice;
            if (idx !== undefined) {
                setPinActivo((prev) => (prev === idx ? null : idx));
            }
            return;
        }

        // 2. ¿Hizo clic en el modelo → agregar pin?
        if (pines.length >= MAX_PINES) return;

        const hitModel = raycasterRef.current.intersectObject(
            modelRef.current,
            true,
        );
        if (hitModel.length > 0) {
            const punto = hitModel[0].point;
            const nuevoPines = [
                ...pines,
                {
                    id: `pin_${pines.length + 1}`,
                    posicion: { x: punto.x, y: punto.y, z: punto.z },
                    etiqueta: LABELS_PIN[pines.length],
                    opciones: [],
                },
            ];
            onPinesChange(nuevoPines);
            setPinActivo(pines.length); // abrir el nuevo pin
        }
    };

    // ── Actualizar opción de un pin ────────────────────────────────────────
    const updateOpcionPin = (pinIdx, opcIdx, field, value) => {
        const nuevos = pines.map((pin, pi) => {
            if (pi !== pinIdx) return pin;
            const ops = pin.opciones.map((op, oi) =>
                oi === opcIdx ? { ...op, [field]: value } : op,
            );
            return { ...pin, opciones: ops };
        });
        onPinesChange(nuevos);
    };

    const addOpcionPin = (pinIdx) => {
        if (pines[pinIdx]?.opciones.length >= 4) return;
        const nuevos = pines.map((pin, pi) => {
            if (pi !== pinIdx) return pin;
            return {
                ...pin,
                opciones: [
                    ...pin.opciones,
                    { id: Date.now(), texto: "", esCorrecta: false },
                ],
            };
        });
        onPinesChange(nuevos);
    };

    const removeOpcionPin = (pinIdx, opcIdx) => {
        const nuevos = pines.map((pin, pi) => {
            if (pi !== pinIdx) return pin;
            return {
                ...pin,
                opciones: pin.opciones.filter((_, oi) => oi !== opcIdx),
            };
        });
        onPinesChange(nuevos);
    };

    const removePin = (pinIdx) => {
        onPinesChange(pines.filter((_, i) => i !== pinIdx));
        setPinActivo(null);
    };

    const toggleCorrectaPin = (pinIdx, opcIdx) => {
        const pin = pines[pinIdx];
        const opcion = pin.opciones[opcIdx];
        // Solo 1 correcta por pin
        const nuevosOps = pin.opciones.map((o, oi) => ({
            ...o,
            esCorrecta: oi === opcIdx ? !opcion.esCorrecta : false,
        }));
        const nuevos = pines.map((p, pi) =>
            pi === pinIdx ? { ...p, opciones: nuevosOps } : p,
        );
        onPinesChange(nuevos);
    };

    // ── Render ─────────────────────────────────────────────────────────────
    return (
        <div style={s.wrapper}>
            {/* Instrucción */}
            <div style={s.instruccion}>
                <span style={s.instruccionIcono}>🖱️</span>
                <span>
                    {pines.length < MAX_PINES
                        ? `Haz clic en el modelo para agregar un pin (${pines.length}/${MAX_PINES})`
                        : `Máximo ${MAX_PINES} pines alcanzado · Haz clic en un pin para editarlo`}
                </span>
            </div>

            <div style={s.body}>
                {/* Visor */}
                <div style={s.visorWrapper}>
                    <div
                        ref={mountRef}
                        style={s.canvas}
                        onClick={handleCanvasClick}
                    />
                    {cargando && (
                        <div style={s.overlay}>
                            <div style={s.spinner} />
                            <span
                                style={{
                                    color: "#94a3b8",
                                    fontSize: "0.85rem",
                                    marginTop: 8,
                                }}
                            >
                                Cargando modelo...
                            </span>
                        </div>
                    )}
                    {error && (
                        <div style={s.overlay}>
                            <span style={{ color: "#ff4d4d" }}>{error}</span>
                        </div>
                    )}

                    {/* Badges de pines sobre el canvas */}
                    <div style={s.pinesBadges}>
                        {pines.map((pin, i) => (
                            <div
                                key={pin.id}
                                onClick={() =>
                                    setPinActivo(pinActivo === i ? null : i)
                                }
                                style={{
                                    ...s.pinBadge,
                                    borderColor: COLORES_PIN[i],
                                    color: COLORES_PIN[i],
                                    background:
                                        pinActivo === i
                                            ? `${COLORES_PIN[i]}22`
                                            : "rgba(13,17,23,0.8)",
                                }}
                            >
                                📍 {pin.etiqueta}
                                {pin.opciones.length > 0 && (
                                    <span
                                        style={{
                                            ...s.pinBadgeCount,
                                            background: COLORES_PIN[i],
                                        }}
                                    >
                                        {pin.opciones.length}
                                    </span>
                                )}
                            </div>
                        ))}
                    </div>
                </div>

                {/* Panel lateral — opciones del pin activo */}
                {pinActivo !== null && pines[pinActivo] && (
                    <div style={s.panel}>
                        <div style={s.panelHeader}>
                            <span
                                style={{
                                    ...s.panelTitulo,
                                    color: COLORES_PIN[pinActivo],
                                }}
                            >
                                📍 {pines[pinActivo].etiqueta}
                            </span>
                            <button
                                onClick={() => removePin(pinActivo)}
                                style={s.panelDeleteBtn}
                                title="Eliminar pin"
                            >
                                🗑️
                            </button>
                        </div>

                        <p style={s.panelSub}>
                            Posición: ({pines[pinActivo].posicion.x.toFixed(2)}
                            ,&nbsp;
                            {pines[pinActivo].posicion.y.toFixed(2)},&nbsp;
                            {pines[pinActivo].posicion.z.toFixed(2)})
                        </p>

                        {/* Opciones del pin */}
                        <div style={s.opcionesList}>
                            {pines[pinActivo].opciones.map((opc, oi) => (
                                <div key={opc.id} style={s.opcionRow}>
                                    <span
                                        style={{
                                            ...s.opcionLetra,
                                            color: COLORES_PIN[pinActivo],
                                        }}
                                    >
                                        {String.fromCharCode(65 + oi)})
                                    </span>
                                    <input
                                        value={opc.texto}
                                        onChange={(e) =>
                                            updateOpcionPin(
                                                pinActivo,
                                                oi,
                                                "texto",
                                                e.target.value,
                                            )
                                        }
                                        placeholder={`Opción ${String.fromCharCode(65 + oi)}`}
                                        style={s.opcionInput}
                                    />
                                    <div
                                        onClick={() =>
                                            toggleCorrectaPin(pinActivo, oi)
                                        }
                                        style={{
                                            ...s.correctaBtn,
                                            background: opc.esCorrecta
                                                ? COLORES_PIN[pinActivo]
                                                : "transparent",
                                            borderColor: COLORES_PIN[pinActivo],
                                        }}
                                        title="Marcar como correcta"
                                    >
                                        {opc.esCorrecta ? "✓" : ""}
                                    </div>
                                    <button
                                        onClick={() =>
                                            removeOpcionPin(pinActivo, oi)
                                        }
                                        style={s.removeBtn}
                                    >
                                        ✕
                                    </button>
                                </div>
                            ))}
                        </div>

                        {pines[pinActivo].opciones.length < 4 && (
                            <button
                                onClick={() => addOpcionPin(pinActivo)}
                                style={{
                                    ...s.addOpcionBtn,
                                    borderColor: COLORES_PIN[pinActivo],
                                    color: COLORES_PIN[pinActivo],
                                }}
                            >
                                + AGREGAR OPCIÓN
                            </button>
                        )}

                        {pines[pinActivo].opciones.length === 0 && (
                            <p style={s.hint}>
                                Agrega opciones y marca cuál es la correcta para
                                este pin.
                            </p>
                        )}
                    </div>
                )}
            </div>
        </div>
    );
}

// ─────────────────────────────────────────────────────────────────────────────
// ESTILOS
// ─────────────────────────────────────────────────────────────────────────────
const s = {
    wrapper: {
        display: "flex",
        flexDirection: "column",
        gap: "12px",
        marginTop: "16px",
    },
    instruccion: {
        display: "flex",
        alignItems: "center",
        gap: "8px",
        background: "rgba(0,209,255,0.06)",
        border: "1px solid rgba(0,209,255,0.2)",
        borderRadius: "10px",
        padding: "10px 14px",
        color: "#94a3b8",
        fontSize: "0.82rem",
    },
    instruccionIcono: { fontSize: "1rem" },
    body: {
        display: "flex",
        gap: "14px",
        alignItems: "flex-start",
    },
    visorWrapper: {
        flex: "1",
        position: "relative",
        borderRadius: "14px",
        overflow: "hidden",
        border: "1px solid rgba(255,255,255,0.08)",
        minHeight: "360px",
    },
    canvas: {
        width: "100%",
        height: "360px",
        cursor: "crosshair",
        display: "block",
    },
    overlay: {
        position: "absolute",
        inset: 0,
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        background: "rgba(13,17,23,0.85)",
        gap: "8px",
    },
    spinner: {
        width: "32px",
        height: "32px",
        border: "3px solid rgba(0,209,255,0.2)",
        borderTop: "3px solid #00d1ff",
        borderRadius: "50%",
        animation: "spin 0.8s linear infinite",
    },
    pinesBadges: {
        position: "absolute",
        top: "10px",
        left: "10px",
        display: "flex",
        flexDirection: "column",
        gap: "6px",
    },
    pinBadge: {
        display: "inline-flex",
        alignItems: "center",
        gap: "6px",
        fontSize: "0.75rem",
        fontWeight: "bold",
        padding: "5px 10px",
        borderRadius: "20px",
        border: "1px solid",
        cursor: "pointer",
        transition: "background 0.2s",
        backdropFilter: "blur(4px)",
    },
    pinBadgeCount: {
        display: "inline-flex",
        alignItems: "center",
        justifyContent: "center",
        width: "16px",
        height: "16px",
        borderRadius: "50%",
        fontSize: "0.65rem",
        color: "#0d1117",
        fontWeight: "900",
    },
    // ── Panel lateral ──────────────────────────────────────────────────────
    panel: {
        width: "260px",
        flexShrink: 0,
        background: "rgba(255,255,255,0.03)",
        border: "1px solid rgba(255,255,255,0.08)",
        borderRadius: "14px",
        padding: "18px",
        display: "flex",
        flexDirection: "column",
        gap: "12px",
    },
    panelHeader: {
        display: "flex",
        justifyContent: "space-between",
        alignItems: "center",
    },
    panelTitulo: {
        fontSize: "0.95rem",
        fontWeight: "bold",
    },
    panelDeleteBtn: {
        background: "none",
        border: "none",
        cursor: "pointer",
        fontSize: "1rem",
        opacity: 0.6,
    },
    panelSub: {
        color: "#475569",
        fontSize: "0.72rem",
        margin: 0, 
    },
    opcionesList: {
        display: "flex",
        flexDirection: "column",
        gap: "8px",
    },
    opcionRow: {
        display: "flex",
        alignItems: "center",
        gap: "6px",
    },
    opcionLetra: {
        fontWeight: "bold",
        fontSize: "0.9rem",
        minWidth: "18px",
    },
    opcionInput: {
        flex: 1,
        background: "rgba(255,255,255,0.05)",
        border: "1px solid rgba(255,255,255,0.1)",
        borderRadius: "6px",
        padding: "6px 8px",
        color: "#fff",
        fontSize: "0.8rem",
        outline: "none",
        minWidth: 0,
    },
    correctaBtn: {
        width: "22px",
        height: "22px",
        borderRadius: "50%",
        border: "2px solid",
        cursor: "pointer",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        fontSize: "0.7rem",
        color: "#fff",
        fontWeight: "bold",
        flexShrink: 0,
        transition: "background 0.2s",
    },
    removeBtn: {
        background: "none",
        border: "none",
        color: "rgba(255,255,255,0.3)",
        cursor: "pointer",
        fontSize: "0.75rem",
        padding: "2px 4px",
        flexShrink: 0,
    },
    addOpcionBtn: {
        background: "transparent",
        border: "1px dashed",
        borderRadius: "8px",
        padding: "7px 12px",
        fontSize: "0.75rem",
        fontWeight: "bold",
        cursor: "pointer",
        width: "100%",
        letterSpacing: "0.05em",
    },
    hint: {
        color: "#475569",
        fontSize: "0.78rem",
        textAlign: "center",
        margin: 0,
        lineHeight: 1.5,
    },
};
