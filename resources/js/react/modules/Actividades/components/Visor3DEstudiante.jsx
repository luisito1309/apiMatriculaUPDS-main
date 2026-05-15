3; // modules/QuizClasico/components/Visor3DEstudiante.jsx
// Dependencias: npm install three
import { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader";

const COLORES_PIN = {
    sinResponder: "#94a3b8",
    respondido: "#22c55e",
    activo: "#f59e0b",
};

const COLOR_POR_INDICE = ["#ff4d4d", "#00d1ff", "#f59e0b"];

// ─────────────────────────────────────────────────────────────────────────────
// Props:
//   modelUrl    : string  — URL del .glb del servidor
//   pines       : array   — [{ id, etiqueta, posicion, opciones:[{id,texto,esCorrecta}] }]
//   respuestas  : object  — { pinId: textoOpcion }  (estado actual)
//   onResponder : fn      — (pinId, textoOpcion) => void
// ─────────────────────────────────────────────────────────────────────────────
export default function Visor3DEstudiante({
    modelUrl,
    pines = [],
    respuestas = {},
    onResponder,
}) {
    const mountRef = useRef(null);
    const sceneRef = useRef(null);
    const cameraRef = useRef(null);
    const rendererRef = useRef(null);
    const controlsRef = useRef(null);
    const modelRef = useRef(null);
    const pinesRef = useRef([]);
    const raycasterRef = useRef(new THREE.Raycaster());
    const mouseRef = useRef(new THREE.Vector2());

    const [cargando, setCargando] = useState(true);
    const [error, setError] = useState(null);
    const [pinActivo, setPinActivo] = useState(null); // id del pin con popover abierto

    // ── Inicializar Three.js ────────────────────────────────────────────────
    useEffect(() => {
        const el = mountRef.current;
        if (!el) return;

        const W = el.clientWidth || 600;
        const H = el.clientHeight || 400;

        const scene = new THREE.Scene();
        scene.background = new THREE.Color("#e4e7e9");

        sceneRef.current = scene;

        const camera = new THREE.PerspectiveCamera(45, W / H, 0.01, 1000);
        camera.position.set(0, 1.5, 4);
        cameraRef.current = camera;

        const renderer = new THREE.WebGLRenderer({ antialias: true });
        renderer.setSize(W, H);
        renderer.setPixelRatio(window.devicePixelRatio);
        el.appendChild(renderer.domElement);
        rendererRef.current = renderer;

        // Iluminación
        scene.add(new THREE.AmbientLight(0xffffff, 0.9));
        const dir = new THREE.DirectionalLight(0xffffff, 1.2);
        dir.position.set(5, 10, 7);
        scene.add(dir);
        const fill = new THREE.DirectionalLight(0x8ec5fc, 0.3);
        fill.position.set(-5, -2, -5);
        scene.add(fill);

        // Grid sutil
        //scene.add(new THREE.GridHelper(10, 20, 0x1e293b, 0x1e293b));

        const controls = new OrbitControls(camera, renderer.domElement);
        controls.enableDamping = true;
        controls.dampingFactor = 0.07;
        controls.minDistance = 0.5;
        controls.maxDistance = 20;
        controlsRef.current = controls;

        let raf;
        const animate = () => {
            raf = requestAnimationFrame(animate);
            controls.update();
            renderer.render(scene, camera);
        };
        animate();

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
            if (el.contains(renderer.domElement))
                el.removeChild(renderer.domElement);
        };
    }, []);

    // ── Cargar modelo ──────────────────────────────────────────────────────
    useEffect(() => {
        if (!modelUrl || !sceneRef.current) return;

        setCargando(true);
        setError(null);

        if (modelRef.current) {
            sceneRef.current.remove(modelRef.current);
            modelRef.current = null;
        }

        const loader = new GLTFLoader();
        loader.load(
            modelUrl,
            (gltf) => {
                const model = gltf.scene;
                const box = new THREE.Box3().setFromObject(model);
                const center = box.getCenter(new THREE.Vector3());
                const size = box.getSize(new THREE.Vector3());
                const maxDim = Math.max(size.x, size.y, size.z);
                const scale = 2.5 / maxDim;

                model.scale.setScalar(scale);
                model.position.sub(center.multiplyScalar(scale));

                sceneRef.current.add(model);
                modelRef.current = model;

                cameraRef.current.position.set(
                    0,
                    size.y * scale * 0.5,
                    maxDim * scale * 2,
                );
                controlsRef.current.target.set(0, 0, 0);
                controlsRef.current.update();

                setCargando(false);
            },
            undefined,
            () => {
                setError("No se pudo cargar el modelo 3D");
                setCargando(false);
            },
        );
    }, [modelUrl]);

    // ── Renderizar pines ───────────────────────────────────────────────────
    useEffect(() => {
        if (!sceneRef.current) return;

        // Limpiar pines anteriores
        pinesRef.current.forEach((m) => sceneRef.current.remove(m));
        pinesRef.current = [];

        pines.forEach((pin, i) => {
            const respondido = Boolean(respuestas[pin.id]);
            const esActivo = pinActivo === pin.id;

            const color = esActivo
                ? COLORES_PIN.activo
                : (COLOR_POR_INDICE[i] ?? COLORES_PIN.sinResponder);

            const geo = new THREE.SphereGeometry(0.08, 16, 16);
            const mat = new THREE.MeshStandardMaterial({
                color,
                emissive: color,
                emissiveIntensity: esActivo ? 1.0 : 0.5,
                roughness: 0.2,
                metalness: 0.4,
            });
            const mesh = new THREE.Mesh(geo, mat);
            mesh.position.set(pin.posicion.x, pin.posicion.y, pin.posicion.z);
            mesh.userData.pinId = pin.id;

            // Anillo exterior pulsante si no respondido
            const ringGeo = new THREE.TorusGeometry(0.12, 0.015, 8, 32);
            const ringMat = new THREE.MeshStandardMaterial({
                color,
                transparent: true,
                opacity: esActivo ? 0.9 : 0.4,
            });
            mesh.add(new THREE.Mesh(ringGeo, ringMat));

            sceneRef.current.add(mesh);
            pinesRef.current.push(mesh);
        });
    }, [pines, respuestas, pinActivo]);

    // ── Click en canvas ────────────────────────────────────────────────────
    const handleCanvasClick = (e) => {
        if (!mountRef.current || !sceneRef.current) return;

        const rect = mountRef.current.getBoundingClientRect();
        mouseRef.current.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
        mouseRef.current.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;

        raycasterRef.current.setFromCamera(mouseRef.current, cameraRef.current);

        const hits = raycasterRef.current.intersectObjects(
            pinesRef.current,
            true,
        );
        if (hits.length > 0) {
            const pinId =
                hits[0].object.userData.pinId ??
                hits[0].object.parent?.userData.pinId;
            if (pinId !== undefined) {
                setPinActivo((prev) => (prev === pinId ? null : pinId));
                // Desactivar orbit mientras hay popover
                if (controlsRef.current) controlsRef.current.enabled = false;
            }
        } else {
            setPinActivo(null);
            if (controlsRef.current) controlsRef.current.enabled = true;
        }
    };

    const seleccionarOpcion = (pinId, textoOpcion) => {
        onResponder(pinId, textoOpcion);
        setPinActivo(null);
        if (controlsRef.current) controlsRef.current.enabled = true;
    };

    const pinActivoData = pines.find((p) => p.id === pinActivo);
    const pinActivoIdx = pines.findIndex((p) => p.id === pinActivo);

    const respondidosCount = pines.filter((p) => respuestas[p.id]).length;

    // ── Render ─────────────────────────────────────────────────────────────
    return (
        <div style={s.wrapper}>
            {/* Instrucción */}
            <div style={s.instruccion}>
                <span>🧊</span>
                <span>
                    Rota el modelo y haz clic en los pines para identificar cada
                    parte. &nbsp;
                    <strong style={{ color: "#22c55e" }}>
                        {respondidosCount}/{pines.length}
                    </strong>{" "}
                    respondidos.
                </span>
            </div>

            {/* Visor */}
            <div style={s.visorWrapper}>
                <div
                    ref={mountRef}
                    style={s.canvas}
                    onClick={handleCanvasClick}
                />

                {/* Overlay de carga */}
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

                {/* Badges de estado de pines */}
                <div style={s.pinesBadges}>
                    {pines.map((pin, i) => {
                        const respondido = Boolean(respuestas[pin.id]);
                        const color = COLOR_POR_INDICE[i];
                        return (
                            <div
                                key={pin.id}
                                onClick={() => {
                                    setPinActivo((prev) =>
                                        prev === pin.id ? null : pin.id,
                                    );
                                    if (controlsRef.current)
                                        controlsRef.current.enabled = false;
                                }}
                                style={{
                                    ...s.pinBadge,
                                    borderColor: color,
                                    color,
                                    background:
                                        pinActivo === pin.id
                                            ? `${color}22`
                                            : "rgba(13,17,23,0.85)",
                                }}
                            >
                                {respondido ? "✓" : "📍"} {pin.etiqueta}
                                {respondido && (
                                    <span
                                        style={{
                                            ...s.respuestaBadge,
                                            background:
                                                "rgba(255,255,255,0.12)",
                                            color: "#e2e8f0",
                                        }}
                                    >
                                        {respuestas[pin.id]}
                                    </span>
                                )}
                            </div>
                        );
                    })}
                </div>

                {/* Popover de opciones */}
                {pinActivo !== null && pinActivoData && (
                    <div
                        style={s.popoverOverlay}
                        onClick={() => {
                            setPinActivo(null);
                            if (controlsRef.current)
                                controlsRef.current.enabled = true;
                        }}
                    >
                        <div
                            style={{
                                ...s.popover,
                                borderColor:
                                    COLOR_POR_INDICE[pinActivoIdx] ?? "#00d1ff",
                            }}
                            onClick={(e) => e.stopPropagation()}
                        >
                            {/* Header */}
                            <div style={s.popoverHeader}>
                                <span
                                    style={{
                                        ...s.popoverTitulo,
                                        color:
                                            COLOR_POR_INDICE[pinActivoIdx] ??
                                            "#00d1ff",
                                    }}
                                >
                                    📍 {pinActivoData.etiqueta}
                                </span>
                                <button
                                    onClick={() => {
                                        setPinActivo(null);
                                        if (controlsRef.current)
                                            controlsRef.current.enabled = true;
                                    }}
                                    style={s.popoverClose}
                                >
                                    ✕
                                </button>
                            </div>

                            <p style={s.popoverSub}>¿Qué estructura es esta?</p>

                            {/* Opciones */}
                            <div style={s.opcionesList}>
                                {pinActivoData.opciones.map((opc, idx) => {
                                    const seleccionada =
                                        respuestas[pinActivo] === opc.texto;
                                    const color =
                                        COLOR_POR_INDICE[pinActivoIdx] ??
                                        "#00d1ff";
                                    return (
                                        <button
                                            key={opc.id}
                                            onClick={() =>
                                                seleccionarOpcion(
                                                    pinActivo,
                                                    opc.texto,
                                                )
                                            }
                                            style={{
                                                ...s.opcionBtn,
                                                borderColor: seleccionada
                                                    ? color
                                                    : "rgba(255,255,255,0.1)",
                                                background: seleccionada
                                                    ? `${color}22`
                                                    : "rgba(255,255,255,0.03)",
                                                color: seleccionada
                                                    ? "#fff"
                                                    : "#cbd5e1",
                                            }}
                                        >
                                            <span
                                                style={{
                                                    ...s.opcionLetra,
                                                    color,
                                                }}
                                            >
                                                {String.fromCharCode(65 + idx)})
                                            </span>
                                            {opc.texto}
                                            {seleccionada && (
                                                <span
                                                    style={{
                                                        marginLeft: "auto",
                                                        color,
                                                    }}
                                                >
                                                    ✓
                                                </span>
                                            )}
                                        </button>
                                    );
                                })}
                            </div>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
}

// ─────────────────────────────────────────────────────────────────────────────
const s = {
    wrapper: {
        display: "flex",
        flexDirection: "column",
        gap: "12px",
        marginBottom: "24px",
    },
    instruccion: {
        display: "flex",
        alignItems: "center",
        gap: "8px",
        background: "rgba(0,209,255,0.05)",
        border: "1px solid rgba(0,209,255,0.15)",
        borderRadius: "10px",
        padding: "10px 14px",
        color: "#94a3b8",
        fontSize: "0.82rem",
    },
    visorWrapper: {
        position: "relative",
        borderRadius: "16px",
        overflow: "hidden",
        border: "1px solid rgba(255,255,255,0.08)",
        minHeight: "380px",
    },
    canvas: {
        width: "100%",
        height: "380px",
        cursor: "pointer",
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
        maxWidth: "200px",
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
        backdropFilter: "blur(4px)",
        transition: "background 0.2s",
        flexWrap: "wrap",
    },
    respuestaBadge: {
        fontSize: "0.65rem",
        color: "#0d1117",
        fontWeight: "900",
        padding: "2px 6px",
        borderRadius: "4px",
        maxWidth: "100px",
        overflow: "hidden",
        textOverflow: "ellipsis",
        whiteSpace: "nowrap",
    },
    // ── Popover ──────────────────────────────────────────────────────────
    popoverOverlay: {
        position: "absolute",
        inset: 0,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        background: "rgba(0,0,0,0.5)",
        backdropFilter: "blur(2px)",
        zIndex: 20,
    },
    popover: {
        background: "linear-gradient(145deg, #0f172a, #1e293b)",
        border: "2px solid",
        borderRadius: "16px",
        padding: "22px",
        width: "320px",
        maxWidth: "90%",
        display: "flex",
        flexDirection: "column",
        gap: "14px",
        boxShadow: "0 20px 60px rgba(0,0,0,0.6)",
    },
    popoverHeader: {
        display: "flex",
        justifyContent: "space-between",
        alignItems: "center",
    },
    popoverTitulo: {
        fontSize: "1rem",
        fontWeight: "bold",
    },
    popoverClose: {
        background: "none",
        border: "none",
        color: "rgba(255,255,255,0.4)",
        cursor: "pointer",
        fontSize: "1rem",
        padding: "2px 6px",
    },
    popoverSub: {
        color: "#94a3b8",
        fontSize: "0.85rem",
        margin: 0,
    },
    opcionesList: {
        display: "flex",
        flexDirection: "column",
        gap: "8px",
    },
    opcionBtn: {
        display: "flex",
        alignItems: "center",
        gap: "10px",
        background: "rgba(255,255,255,0.03)",
        border: "2px solid rgba(255,255,255,0.1)",
        borderRadius: "10px",
        padding: "12px 14px",
        cursor: "pointer",
        fontSize: "0.88rem",
        fontWeight: "600",
        transition: "all 0.15s",
        textAlign: "left",
        width: "100%",
    },
    opcionLetra: {
        fontWeight: "bold",
        fontSize: "0.9rem",
        minWidth: "18px",
        flexShrink: 0,
    },
};
