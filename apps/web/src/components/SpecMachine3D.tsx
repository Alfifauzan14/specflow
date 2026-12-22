import { useCallback, useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { Sliders } from 'lucide-react';

interface AgentPreset {
  keyNum: string;
  id: string;
  label: string;
  prefix: string;
  configPath: string;
}

interface StagePreset {
  stage: string;
  name: string;
  artifact: string;
}

interface SocketPreset {
  id: string;
  label: string;
  detail: string;
  accent: string;
  socketX: number;
}

const AGENTS: readonly AgentPreset[] = [
  { keyNum: '1', id: 'claude', label: 'Claude', prefix: '/', configPath: '.claude/skills/' },
  { keyNum: '2', id: 'codex', label: 'Codex', prefix: '$', configPath: '.agents/skills/' },
  { keyNum: '3', id: 'cursor', label: 'Cursor', prefix: '@', configPath: '.agents/skills/' },
  { keyNum: '4', id: 'antigravity', label: 'Antigravity', prefix: '@', configPath: '.agents/skills/' },
] as const;

const STAGES: readonly StagePreset[] = [
  { stage: '01', name: 'deep-discover', artifact: 'docs/specflow/01-discovery.md' },
  { stage: '02', name: 'spec-docs', artifact: 'docs/specflow/02-prd.md' },
  { stage: '03', name: 'db-schema', artifact: 'docs/specflow/05-db-schema.md' },
  { stage: '04', name: 'ui-system', artifact: 'docs/specflow/06-ui-system.md' },
  { stage: '05', name: 'build-slice', artifact: 'src/ + tests/ + 04-tasks.md' },
  { stage: '06', name: 'security-audit', artifact: 'docs/specflow/07-security-report.md' },
  { stage: '07', name: 'verify-qa', artifact: 'docs/specflow/08-qa-checklist.md' },
  { stage: '08', name: 'ship-release', artifact: 'CHANGELOG.md (manual gate)' },
] as const;

const SOCKETS: readonly SocketPreset[] = [
  {
    id: 'pipeline',
    label: 'SPEC PIPELINE',
    detail: 'Markdown specs in docs/specflow/',
    accent: '#2A8C6A',
    socketX: 0.72,
  },
  {
    id: 'fork',
    label: 'FORKED AUDIT',
    detail: 'context: fork isolated security scan',
    accent: '#E86A4A',
    socketX: 1.32,
  },
  {
    id: 'manual',
    label: 'MANUAL RELEASE',
    detail: 'disable-model-invocation: true lock',
    accent: '#E86A4A',
    socketX: 1.92,
  },
] as const;

function createKeycapLabelTexture(keyNum: string, name: string, active: boolean): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 160;
  canvas.height = 160;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.fillStyle = active ? '#2A8C6A' : '#FFFFFF';
    ctx.fillRect(0, 0, 160, 160);

    ctx.strokeStyle = active ? '#227457' : '#E3DFD6';
    ctx.lineWidth = 10;
    ctx.strokeRect(5, 5, 150, 150);

    ctx.fillStyle = active ? '#FAF8F4' : '#1E242B';
    ctx.font = '700 54px "JetBrains Mono", monospace';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(keyNum, 80, 66);

    ctx.fillStyle = active ? '#EFECE4' : '#5C646D';
    ctx.font = '600 20px "JetBrains Mono", monospace';
    ctx.fillText(name.slice(0, 6).toUpperCase(), 80, 122);
  }
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.needsUpdate = true;
  return texture;
}

function drawOledCanvas(
  canvas: HTMLCanvasElement,
  agent: AgentPreset,
  stage: StagePreset,
  socket: SocketPreset,
): void {
  const ctx = canvas.getContext('2d');
  if (!ctx) {
    return;
  }

  // Flat dark OLED surface (zero gradients)
  ctx.fillStyle = '#171C22';
  ctx.fillRect(0, 0, 512, 256);

  // Crisp inner hairline border
  ctx.strokeStyle = '#343D48';
  ctx.lineWidth = 3;
  ctx.strokeRect(10, 10, 492, 236);

  // Top telemetry strip
  ctx.fillStyle = '#2A8C6A';
  ctx.fillRect(24, 24, 12, 12);

  ctx.fillStyle = '#FAF8F4';
  ctx.font = '700 18px "JetBrains Mono", monospace';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText(`SPECFLOW // ${socket.label}`, 46, 30);

  ctx.fillStyle = '#5C646D';
  ctx.font = '600 16px "JetBrains Mono", monospace';
  ctx.textAlign = 'right';
  ctx.fillText(`STAGE ${stage.stage}/08`, 486, 30);

  // Hairline divider
  ctx.fillStyle = '#343D48';
  ctx.fillRect(24, 52, 464, 2);

  // Active command readout
  ctx.fillStyle = socket.accent;
  ctx.font = '700 32px "JetBrains Mono", monospace';
  ctx.textAlign = 'left';
  ctx.fillText(`${agent.prefix}${stage.name}`, 24, 102);

  // Agent & Output path
  ctx.fillStyle = '#FAF8F4';
  ctx.font = '500 17px "JetBrains Mono", monospace';
  ctx.fillText(`AGENT:  ${agent.label} (${agent.configPath})`, 24, 146);

  ctx.fillStyle = '#EFECE4';
  ctx.font = '500 16px "JetBrains Mono", monospace';
  ctx.fillText(`OUT:    ${stage.artifact}`, 24, 178);

  // Bottom 8-stage hardware LED meter
  for (let i = 0; i < 8; i += 1) {
    const barX = 24 + i * 58;
    const isCurrent = i + 1 === Number.parseInt(stage.stage, 10);
    const isPast = i + 1 < Number.parseInt(stage.stage, 10);
    ctx.fillStyle = isCurrent ? socket.accent : isPast ? '#2A8C6A' : '#343D48';
    ctx.fillRect(barX, 214, 48, 12);
  }
}

function createPatchCableGeometry(socketX: number): THREE.TubeGeometry {
  const curve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-1.82, 0.34, -0.78),
    new THREE.Vector3(-1.35, 1.02, -0.92),
    new THREE.Vector3((socketX - 1.82) * 0.45, 1.18, -0.62),
    new THREE.Vector3(socketX, 0.92, -0.68),
    new THREE.Vector3(socketX, 0.34, -0.78),
  ]);
  return new THREE.TubeGeometry(curve, 36, 0.048, 12, false);
}

interface FallbackSvgProps {
  agent: AgentPreset;
  stage: StagePreset;
  socket: SocketPreset;
}

function StaticHardwareFallback({ agent, stage, socket }: FallbackSvgProps) {
  return (
    <div className="flex h-full w-full items-center justify-center p-4">
      <svg
        viewBox="0 0 640 340"
        className="h-auto w-full max-w-xl"
        role="img"
        aria-label="Static SpecFlow hardware console fallback diagram"
      >
        {/* Plinth */}
        <rect x="44" y="42" width="552" height="264" rx="14" fill="#1E242B" />
        {/* Matte cream chassis */}
        <rect x="38" y="30" width="552" height="260" rx="12" fill="#FAF8F4" stroke="#E3DFD6" strokeWidth="2" />
        {/* OLED bezel */}
        <rect x="64" y="54" width="332" height="122" rx="6" fill="#171C22" stroke="#343D48" strokeWidth="2" />
        <rect x="80" y="70" width="10" height="10" fill={socket.accent} />
        <text x="98" y="79" fill="#FAF8F4" fontFamily="JetBrains Mono, monospace" fontSize="12" fontWeight="700">
          {`SPECFLOW // ${socket.label}`}
        </text>
        <text x="80" y="114" fill={socket.accent} fontFamily="JetBrains Mono, monospace" fontSize="22" fontWeight="700">
          {`${agent.prefix}${stage.name}`}
        </text>
        <text x="80" y="144" fill="#EFECE4" fontFamily="JetBrains Mono, monospace" fontSize="12">
          {`OUT: ${stage.artifact}`}
        </text>
        {/* Rotary coral dial */}
        <circle cx="496" cy="116" r="44" fill="#E86A4A" stroke="#1E242B" strokeWidth="2" />
        <line x1="496" y1="116" x2="496" y2="80" stroke="#FAF8F4" strokeWidth="4" strokeLinecap="square" />
        <text x="496" y="178" textAnchor="middle" fill="#5C646D" fontFamily="JetBrains Mono, monospace" fontSize="11">
          {`STAGE ${stage.stage}/08`}
        </text>
        {/* 4 Keycaps */}
        {AGENTS.map((item, idx) => {
          const x = 64 + idx * 86;
          const isActive = item.id === agent.id;
          return (
            <g key={item.id}>
              <rect
                x={x}
                y="204"
                width="74"
                height="62"
                rx="6"
                fill={isActive ? '#2A8C6A' : '#FFFFFF'}
                stroke={isActive ? '#227457' : '#E3DFD6'}
                strokeWidth="2"
              />
              <text
                x={x + 37}
                y="232"
                textAnchor="middle"
                fill={isActive ? '#FAF8F4' : '#1E242B'}
                fontFamily="JetBrains Mono, monospace"
                fontSize="16"
                fontWeight="700"
              >
                {item.keyNum}
              </text>
              <text
                x={x + 37}
                y="252"
                textAnchor="middle"
                fill={isActive ? '#EFECE4' : '#5C646D'}
                fontFamily="JetBrains Mono, monospace"
                fontSize="10"
              >
                {item.label.toUpperCase()}
              </text>
            </g>
          );
        })}
        {/* 3 Sockets */}
        {SOCKETS.map((item, idx) => {
          const cx = 444 + idx * 52;
          const active = item.id === socket.id;
          return (
            <g key={item.id}>
              <rect
                x={cx - 14}
                y="222"
                width="28"
                height="28"
                rx="4"
                fill={active ? item.accent : '#EFECE4'}
                stroke="#1E242B"
                strokeWidth="2"
              />
            </g>
          );
        })}
      </svg>
    </div>
  );
}

export default function SpecMachine3D() {
  const stageRef = useRef<HTMLDivElement | null>(null);
  const [activeAgentIdx, setActiveAgentIdx] = useState(0);
  const [activeStageIdx, setActiveStageIdx] = useState(0);
  const [activeSocketIdx, setActiveSocketIdx] = useState(0);
  const [webglUnavailable, setWebglUnavailable] = useState(false);

  const stateRef = useRef({
    agentIdx: 0,
    stageIdx: 0,
    socketIdx: 0,
    keyPressedAt: [0, 0, 0, 0] as number[],
    dialTargetAngle: 0,
    cableNeedsRebuild: false,
    oledNeedsRedraw: true,
    keysNeedRedraw: true,
  });

  const selectAgent = useCallback((idx: number) => {
    setActiveAgentIdx(idx);
    stateRef.current.agentIdx = idx;
    stateRef.current.keyPressedAt[idx] = performance.now();
    stateRef.current.oledNeedsRedraw = true;
    stateRef.current.keysNeedRedraw = true;
  }, []);

  const rotateDialNext = useCallback(() => {
    setActiveStageIdx((prev) => {
      const next = (prev + 1) % STAGES.length;
      stateRef.current.stageIdx = next;
      stateRef.current.dialTargetAngle -= (Math.PI * 2) / STAGES.length;
      stateRef.current.oledNeedsRedraw = true;
      return next;
    });
  }, []);

  const selectSocket = useCallback((idx: number) => {
    setActiveSocketIdx(idx);
    stateRef.current.socketIdx = idx;
    stateRef.current.cableNeedsRebuild = true;
    stateRef.current.oledNeedsRedraw = true;
  }, []);

  const cycleSocket = useCallback(() => {
    setActiveSocketIdx((prev) => {
      const next = (prev + 1) % SOCKETS.length;
      stateRef.current.socketIdx = next;
      stateRef.current.cableNeedsRebuild = true;
      stateRef.current.oledNeedsRedraw = true;
      return next;
    });
  }, []);

  // Keyboard shortcuts: 1-4 for agent keys, Space for rotary dial
  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement | null;
      const isFormEl =
        target !== null &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.tagName === 'SELECT' ||
          target.isContentEditable);
      if (isFormEl) {
        return;
      }

      // Skip shortcuts if a dialog modal is currently open
      if (document.querySelector('[role="dialog"]')) {
        return;
      }

      if (event.key >= '1' && event.key <= '4') {
        selectAgent(Number.parseInt(event.key, 10) - 1);
      } else if (event.code === 'Space') {
        const activeTag = document.activeElement?.tagName;
        const isInteractiveFocused = activeTag === 'BUTTON' || activeTag === 'A';
        if (!isInteractiveFocused) {
          event.preventDefault();
          rotateDialNext();
        }
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [rotateDialNext, selectAgent]);

  // Procedural Three.js scene lifecycle & strict cleanup
  useEffect(() => {
    const container = stageRef.current;
    if (!container) {
      return;
    }

    const reducedMotionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    let reduceMotion = reducedMotionQuery.matches;
    const onMotionChange = (event: MediaQueryListEvent) => {
      reduceMotion = event.matches;
    };
    reducedMotionQuery.addEventListener('change', onMotionChange);

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: true,
        alpha: false,
        powerPreference: 'high-performance',
      });
    } catch {
      setWebglUnavailable(true);
      reducedMotionQuery.removeEventListener('change', onMotionChange);
      return;
    }

    const disposables: {
      geometries: THREE.BufferGeometry[];
      materials: THREE.Material[];
      textures: THREE.Texture[];
    } = {
      geometries: [],
      materials: [],
      textures: [],
    };

    const trackGeo = <T extends THREE.BufferGeometry>(geo: T): T => {
      disposables.geometries.push(geo);
      return geo;
    };
    const trackMat = <T extends THREE.Material>(mat: T): T => {
      disposables.materials.push(mat);
      return mat;
    };
    const trackTex = <T extends THREE.Texture>(tex: T): T => {
      disposables.textures.push(tex);
      return tex;
    };

    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setClearColor('#EFECE4', 1);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.domElement.style.display = 'block';
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';

    container.innerHTML = '';
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    scene.background = new THREE.Color('#EFECE4');

    const camera = new THREE.PerspectiveCamera(34, 16 / 9, 0.1, 100);
    camera.position.set(0, 3.85, 5.55);
    camera.lookAt(0, 0.1, 0);

    // Clean neutral studio lighting (flat matte feel, zero colored neon glow)
    const ambientLight = new THREE.AmbientLight('#FFFFFF', 1.35);
    scene.add(ambientLight);

    const keyLight = new THREE.DirectionalLight('#FFFDF8', 1.3);
    keyLight.position.set(4.5, 8.5, 5.2);
    scene.add(keyLight);

    const fillLight = new THREE.DirectionalLight('#EAE6DC', 0.65);
    fillLight.position.set(-5.0, 4.0, -3.5);
    scene.add(fillLight);

    const machineGroup = new THREE.Group();
    scene.add(machineGroup);

    // 1. Matte cream chassis (4.6 x 0.56 x 2.7)
    const chassisGeo = trackGeo(new THREE.BoxGeometry(4.6, 0.56, 2.7));
    const chassisMat = trackMat(
      new THREE.MeshStandardMaterial({
        color: '#FAF8F4',
        roughness: 0.82,
        metalness: 0.04,
      }),
    );
    const chassisMesh = new THREE.Mesh(chassisGeo, chassisMat);
    chassisMesh.position.set(0, 0, 0);
    machineGroup.add(chassisMesh);

    // Subtle chassis hairline top deck accent trim
    const trimGeo = trackGeo(new THREE.BoxGeometry(4.42, 0.02, 2.52));
    const trimMat = trackMat(
      new THREE.MeshStandardMaterial({
        color: '#E3DFD6',
        roughness: 0.9,
        metalness: 0.02,
      }),
    );
    const trimMesh = new THREE.Mesh(trimGeo, trimMat);
    trimMesh.position.set(0, 0.285, 0);
    machineGroup.add(trimMesh);

    // 2. Dark espresso plinth (#1E242B)
    const plinthGeo = trackGeo(new THREE.BoxGeometry(4.74, 0.16, 2.84));
    const plinthMat = trackMat(
      new THREE.MeshStandardMaterial({
        color: '#1E242B',
        roughness: 0.72,
        metalness: 0.08,
      }),
    );
    const plinthMesh = new THREE.Mesh(plinthGeo, plinthMat);
    plinthMesh.position.set(0, -0.36, 0);
    machineGroup.add(plinthMesh);

    // 3. Recessed OLED bezel & dynamic CanvasTexture (512x256)
    const bezelGeo = trackGeo(new THREE.BoxGeometry(2.44, 0.08, 1.24));
    const bezelMat = trackMat(
      new THREE.MeshStandardMaterial({
        color: '#1E242B',
        roughness: 0.6,
        metalness: 0.1,
      }),
    );
    const bezelMesh = new THREE.Mesh(bezelGeo, bezelMat);
    bezelMesh.position.set(-0.78, 0.31, -0.32);
    machineGroup.add(bezelMesh);

    const oledCanvas = document.createElement('canvas');
    oledCanvas.width = 512;
    oledCanvas.height = 256;
    const oledTexture = trackTex(new THREE.CanvasTexture(oledCanvas));
    oledTexture.colorSpace = THREE.SRGBColorSpace;

    const screenGeo = trackGeo(new THREE.PlaneGeometry(2.26, 1.12));
    const screenMat = trackMat(
      new THREE.MeshBasicMaterial({
        map: oledTexture,
      }),
    );
    const screenMesh = new THREE.Mesh(screenGeo, screenMat);
    screenMesh.rotation.x = -Math.PI / 2;
    screenMesh.position.set(-0.78, 0.356, -0.32);
    machineGroup.add(screenMesh);

    // 4. Pulsing status LED cube
    const ledGeo = trackGeo(new THREE.BoxGeometry(0.16, 0.12, 0.16));
    const ledMat = trackMat(
      new THREE.MeshStandardMaterial({
        color: '#2A8C6A',
        emissive: new THREE.Color('#2A8C6A'),
        emissiveIntensity: 0.55,
        roughness: 0.35,
      }),
    );
    const ledMesh = new THREE.Mesh(ledGeo, ledMat);
    ledMesh.position.set(-2.06, 0.34, -0.1);
    machineGroup.add(ledMesh);

    // 5. 4 Clickable mechanical keycaps (1-4)
    const interactiveMeshes: THREE.Object3D[] = [];
    const keycapMeshes: THREE.Mesh[] = [];
    const keycapSideMat = trackMat(
      new THREE.MeshStandardMaterial({
        color: '#E3DFD6',
        roughness: 0.72,
        metalness: 0.04,
      }),
    );
    const keycapTopMaterials: THREE.MeshStandardMaterial[] = [];
    const keycapGeo = trackGeo(new THREE.BoxGeometry(0.68, 0.22, 0.68));
    const keyBaseY = 0.38;

    AGENTS.forEach((agent, idx) => {
      const tex = trackTex(createKeycapLabelTexture(agent.keyNum, agent.label, idx === 0));
      const topMat = trackMat(
        new THREE.MeshStandardMaterial({
          map: tex,
          roughness: 0.65,
          metalness: 0.02,
        }),
      );
      keycapTopMaterials.push(topMat);

      const materials: THREE.Material[] = [
        keycapSideMat,
        keycapSideMat,
        topMat,
        keycapSideMat,
        keycapSideMat,
        keycapSideMat,
      ];

      const keyMesh = new THREE.Mesh(keycapGeo, materials);
      keyMesh.position.set(-1.68 + idx * 0.84, keyBaseY, 0.78);
      keyMesh.userData = { kind: 'key', index: idx };
      machineGroup.add(keyMesh);
      keycapMeshes.push(keyMesh);
      interactiveMeshes.push(keyMesh);
    });

    // 6. Rotatable coral rotary dial (#E86A4A)
    const dialGroup = new THREE.Group();
    dialGroup.position.set(1.48, 0.38, 0.64);
    machineGroup.add(dialGroup);

    const dialCollarGeo = trackGeo(new THREE.CylinderGeometry(0.54, 0.58, 0.08, 32));
    const dialCollarMat = trackMat(
      new THREE.MeshStandardMaterial({
        color: '#1E242B',
        roughness: 0.7,
        metalness: 0.1,
      }),
    );
    const dialCollar = new THREE.Mesh(dialCollarGeo, dialCollarMat);
    dialCollar.position.set(0, -0.06, 0);
    dialGroup.add(dialCollar);

    const dialGeo = trackGeo(new THREE.CylinderGeometry(0.42, 0.45, 0.28, 32));
    const dialMat = trackMat(
      new THREE.MeshStandardMaterial({
        color: '#E86A4A',
        roughness: 0.5,
        metalness: 0.06,
      }),
    );
    const dialMesh = new THREE.Mesh(dialGeo, dialMat);
    dialMesh.position.set(0, 0.1, 0);
    dialMesh.userData = { kind: 'dial' };
    dialGroup.add(dialMesh);
    interactiveMeshes.push(dialMesh);

    const notchGeo = trackGeo(new THREE.BoxGeometry(0.06, 0.04, 0.24));
    const notchMat = trackMat(
      new THREE.MeshStandardMaterial({
        color: '#FAF8F4',
        roughness: 0.4,
      }),
    );
    const notchMesh = new THREE.Mesh(notchGeo, notchMat);
    notchMesh.position.set(0, 0.25, -0.18);
    notchMesh.userData = { kind: 'dial' };
    dialGroup.add(notchMesh);
    interactiveMeshes.push(notchMesh);

    // 7. Source jack + 3 physical patch sockets + repluggable TubeGeometry cable
    const jackGeo = trackGeo(new THREE.CylinderGeometry(0.14, 0.16, 0.12, 24));
    const jackMat = trackMat(
      new THREE.MeshStandardMaterial({
        color: '#1E242B',
        roughness: 0.45,
        metalness: 0.2,
      }),
    );
    const sourceJack = new THREE.Mesh(jackGeo, jackMat);
    sourceJack.position.set(-1.82, 0.34, -0.78);
    machineGroup.add(sourceJack);

    const socketMeshes: THREE.Mesh[] = [];
    SOCKETS.forEach((socket, idx) => {
      const sockMesh = new THREE.Mesh(jackGeo, jackMat);
      sockMesh.position.set(socket.socketX, 0.34, -0.78);
      sockMesh.userData = { kind: 'socket', index: idx };
      machineGroup.add(sockMesh);
      socketMeshes.push(sockMesh);
      interactiveMeshes.push(sockMesh);

      const ringGeo = trackGeo(new THREE.CylinderGeometry(0.08, 0.08, 0.14, 16));
      const ringMat = trackMat(
        new THREE.MeshStandardMaterial({
          color: socket.accent,
          roughness: 0.5,
        }),
      );
      const ringMesh = new THREE.Mesh(ringGeo, ringMat);
      ringMesh.position.set(socket.socketX, 0.35, -0.78);
      ringMesh.userData = { kind: 'socket', index: idx };
      machineGroup.add(ringMesh);
      interactiveMeshes.push(ringMesh);
    });

    const cableMat = trackMat(
      new THREE.MeshStandardMaterial({
        color: '#2A8C6A',
        roughness: 0.55,
        metalness: 0.05,
      }),
    );
    let currentCableGeo = createPatchCableGeometry(SOCKETS[0]!.socketX);
    const cableMesh = new THREE.Mesh(currentCableGeo, cableMat);
    cableMesh.userData = { kind: 'cable' };
    machineGroup.add(cableMesh);
    interactiveMeshes.push(cableMesh);

    // Raycaster & pointer parallax
    const raycaster = new THREE.Raycaster();
    const pointerNdc = new THREE.Vector2(0, 0);
    let targetTiltX = 0;
    let targetTiltY = 0;
    let currentTiltX = 0;
    let currentTiltY = 0;
    let currentDialAngle = 0;

    const getPointerNdc = (clientX: number, clientY: number) => {
      const rect = renderer.domElement.getBoundingClientRect();
      if (rect.width === 0 || rect.height === 0) {
        return;
      }
      pointerNdc.x = ((clientX - rect.left) / rect.width) * 2 - 1;
      pointerNdc.y = -((clientY - rect.top) / rect.height) * 2 + 1;
    };

    const onPointerMove = (event: PointerEvent) => {
      getPointerNdc(event.clientX, event.clientY);
      targetTiltY = pointerNdc.x * 0.14;
      targetTiltX = -pointerNdc.y * 0.09;

      raycaster.setFromCamera(pointerNdc, camera);
      const hits = raycaster.intersectObjects(interactiveMeshes, false);
      renderer.domElement.style.cursor = hits.length > 0 ? 'pointer' : 'grab';
    };

    const onPointerLeave = () => {
      targetTiltX = 0;
      targetTiltY = 0;
      renderer.domElement.style.cursor = 'default';
    };

    const onClick = (event: MouseEvent) => {
      getPointerNdc(event.clientX, event.clientY);
      raycaster.setFromCamera(pointerNdc, camera);
      const hits = raycaster.intersectObjects(interactiveMeshes, false);
      const firstHit = hits[0];
      if (!firstHit) {
        return;
      }
      const data = firstHit.object.userData as { kind?: string; index?: number };
      if (data.kind === 'key' && typeof data.index === 'number') {
        selectAgent(data.index);
      } else if (data.kind === 'dial') {
        rotateDialNext();
      } else if (data.kind === 'socket' && typeof data.index === 'number') {
        selectSocket(data.index);
      } else if (data.kind === 'cable') {
        cycleSocket();
      }
    };

    renderer.domElement.addEventListener('pointermove', onPointerMove);
    renderer.domElement.addEventListener('pointerleave', onPointerLeave);
    renderer.domElement.addEventListener('click', onClick);

    const resize = () => {
      const width = Math.max(container.clientWidth, 1);
      const height = Math.max(container.clientHeight, 1);
      camera.aspect = width / height;
      // Zoom out gracefully on narrow mobile screens so entire chassis stays framed
      const responsiveZ = width < 480 ? 7.35 : width < 768 ? 6.25 : 5.45;
      const responsiveY = width < 480 ? 4.65 : width < 768 ? 4.15 : 3.75;
      camera.position.set(0, responsiveY, responsiveZ);
      camera.lookAt(0, 0.1, 0);
      camera.updateProjectionMatrix();
      renderer.setSize(width, height, false);
    };

    resize();
    const resizeObserver = new ResizeObserver(resize);
    resizeObserver.observe(container);

    let rafId = 0;
    const animate = (now: number) => {
      rafId = window.requestAnimationFrame(animate);
      const state = stateRef.current;

      // Sync OLED canvas when state changes
      if (state.oledNeedsRedraw) {
        const currentAgent = AGENTS[state.agentIdx] ?? AGENTS[0]!;
        const currentStage = STAGES[state.stageIdx] ?? STAGES[0]!;
        const currentSocket = SOCKETS[state.socketIdx] ?? SOCKETS[0]!;
        drawOledCanvas(oledCanvas, currentAgent, currentStage, currentSocket);
        oledTexture.needsUpdate = true;
        ledMat.color.set(currentSocket.accent);
        ledMat.emissive.set(currentSocket.accent);
        cableMat.color.set(currentSocket.accent);
        state.oledNeedsRedraw = false;
      }

      // Sync active keycap textures
      if (state.keysNeedRedraw) {
        AGENTS.forEach((agent, idx) => {
          const mat = keycapTopMaterials[idx];
          if (!mat) {
            return;
          }
          const oldMap = mat.map;
          const nextMap = createKeycapLabelTexture(agent.keyNum, agent.label, idx === state.agentIdx);
          mat.map = nextMap;
          mat.needsUpdate = true;
          if (oldMap) {
            oldMap.dispose();
          }
        });
        state.keysNeedRedraw = false;
      }

      // Rebuild repluggable TubeGeometry cable when socket switches
      if (state.cableNeedsRebuild) {
        const nextSocket = SOCKETS[state.socketIdx] ?? SOCKETS[0]!;
        const nextGeo = createPatchCableGeometry(nextSocket.socketX);
        cableMesh.geometry = nextGeo;
        currentCableGeo.dispose();
        currentCableGeo = nextGeo;
        state.cableNeedsRebuild = false;
      }

      // Gentle sine-wave float (0.04 amplitude) + mouse-tilt parallax (0.07 damp)
      if (reduceMotion) {
        machineGroup.position.y = 0;
        machineGroup.rotation.x = 0;
        machineGroup.rotation.y = 0;
      } else {
        machineGroup.position.y = Math.sin(now * 0.0018) * 0.04;
        currentTiltX += (targetTiltX - currentTiltX) * 0.07;
        currentTiltY += (targetTiltY - currentTiltY) * 0.07;
        machineGroup.rotation.x = currentTiltX;
        machineGroup.rotation.y = currentTiltY;
      }

      // Mechanical keycap press spring (0.22 lerp)
      keycapMeshes.forEach((mesh, idx) => {
        const pressedAgo = now - (state.keyPressedAt[idx] ?? 0);
        const isDepressed = pressedAgo >= 0 && pressedAgo < 140;
        const targetY = isDepressed ? keyBaseY - 0.07 : idx === state.agentIdx ? keyBaseY - 0.02 : keyBaseY;
        mesh.position.y += (targetY - mesh.position.y) * 0.22;
      });

      // Smooth coral dial rotation (0.16 lerp)
      currentDialAngle += (state.dialTargetAngle - currentDialAngle) * 0.16;
      dialGroup.rotation.y = currentDialAngle;

      // Subtle LED pulse
      ledMat.emissiveIntensity = reduceMotion ? 0.55 : 0.4 + Math.sin(now * 0.004) * 0.22;

      renderer.render(scene, camera);
    };

    rafId = window.requestAnimationFrame(animate);

    return () => {
      window.cancelAnimationFrame(rafId);
      resizeObserver.disconnect();
      reducedMotionQuery.removeEventListener('change', onMotionChange);
      renderer.domElement.removeEventListener('pointermove', onPointerMove);
      renderer.domElement.removeEventListener('pointerleave', onPointerLeave);
      renderer.domElement.removeEventListener('click', onClick);

      currentCableGeo.dispose();
      keycapTopMaterials.forEach((mat) => {
        if (mat.map) {
          mat.map.dispose();
        }
      });
      disposables.geometries.forEach((g) => g.dispose());
      disposables.materials.forEach((m) => m.dispose());
      disposables.textures.forEach((t) => t.dispose());
      renderer.dispose();
    };
  }, [cycleSocket, rotateDialNext, selectAgent, selectSocket]);

  const currentAgent = AGENTS[activeAgentIdx] ?? AGENTS[0]!;
  const currentStage = STAGES[activeStageIdx] ?? STAGES[0]!;
  const currentSocket = SOCKETS[activeSocketIdx] ?? SOCKETS[0]!;

  return (
    <section id="machine" className="border-b border-[#E3DFD6] bg-[#FAF8F4] py-14 sm:py-20">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="mb-8 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="font-mono text-xs uppercase tracking-[0.14em] text-[#2A8C6A]">
              INTERACTIVE HARDWARE CONSOLE
            </p>
            <h2 className="mt-1.5 text-2xl font-bold tracking-tight text-[#1E242B] sm:text-3xl">
              The SpecFlow 3D Patch Console
            </h2>
          </div>
          <p className="font-mono text-xs text-[#5C646D]">
            Click 3D keys or press <span className="text-[#1E242B]">1–4</span> · Click coral dial or press{' '}
            <span className="text-[#1E242B]">Space</span> · Replug cable
          </p>
        </div>

        <div className="overflow-hidden rounded-xl border border-[#E3DFD6] bg-[#EFECE4]">
          {/* Hardware Telemetry Strip */}
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#E3DFD6] bg-[#FFFFFF] px-4 py-3 font-mono text-xs">
            <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-[#1E242B]">
              <span className="inline-flex items-center gap-2 font-semibold">
                <span
                  className="inline-block h-2.5 w-2.5 rounded-sm"
                  style={{ backgroundColor: currentSocket.accent }}
                  aria-hidden="true"
                />
                {currentSocket.label}
              </span>
              <span className="text-[#5C646D]">{currentSocket.detail}</span>
            </div>
            <div className="text-[#1E242B]">
              CMD:{' '}
              <span className="font-semibold text-[#2A8C6A]">
                {currentAgent.prefix}
                {currentStage.name}
              </span>
            </div>
          </div>

          {/* 3D WebGL Stage (or Static SVG Fallback) */}
          <div className="relative h-[300px] w-full bg-[#EFECE4] sm:h-[400px]">
            {webglUnavailable ? (
              <StaticHardwareFallback
                agent={currentAgent}
                stage={currentStage}
                socket={currentSocket}
              />
            ) : (
              <div
                ref={stageRef}
                className="h-full w-full"
                role="region"
                aria-label="Interactive 3D SpecFlow hardware console"
              />
            )}
          </div>

          {/* Synchronized Accessible Tactile Controls */}
          <div className="grid grid-cols-1 gap-4 border-t border-[#E3DFD6] bg-[#FFFFFF] p-4 lg:grid-cols-12">
            {/* Agent Keys 1-4 */}
            <div className="lg:col-span-5">
              <p className="mb-2 font-mono text-[11px] uppercase tracking-wider text-[#5C646D]">
                Agent Trigger Keys (1–4)
              </p>
              <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
                {AGENTS.map((agent, idx) => {
                  const active = idx === activeAgentIdx;
                  return (
                    <button
                      key={agent.id}
                      type="button"
                      aria-pressed={active}
                      onClick={() => selectAgent(idx)}
                      className={`tactile-btn flex h-10 items-center justify-center gap-1.5 whitespace-nowrap rounded-lg border px-2.5 font-mono text-xs font-medium ${
                        active
                          ? 'border-[#2A8C6A] bg-[#2A8C6A] text-[#FFFFFF]'
                          : 'border-[#E3DFD6] bg-[#FAF8F4] text-[#1E242B] hover:border-[#1E242B]'
                      }`}
                    >
                      <span>{agent.keyNum}</span>
                      <span>{agent.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Coral Stage Dial */}
            <div className="lg:col-span-3">
              <p className="mb-2 font-mono text-[11px] uppercase tracking-wider text-[#5C646D]">
                Pipeline Dial (Space)
              </p>
              <button
                type="button"
                onClick={rotateDialNext}
                className="tactile-btn flex h-10 w-full items-center justify-between gap-2 whitespace-nowrap rounded-lg border border-[#E86A4A] bg-[#E86A4A] px-3 font-mono text-xs font-medium text-[#FFFFFF] hover:border-[#D5593A] hover:bg-[#D5593A]"
              >
                <span className="inline-flex items-center gap-1.5">
                  <Sliders className="h-3.5 w-3.5" strokeWidth={1.5} />
                  <span>Turn Dial</span>
                </span>
                <span>
                  {currentStage.stage} / 08
                </span>
              </button>
            </div>

            {/* 3 Patch Cable Sockets */}
            <div className="lg:col-span-4">
              <p className="mb-2 font-mono text-[11px] uppercase tracking-wider text-[#5C646D]">
                Patch Cable Socket
              </p>
              <div className="grid grid-cols-3 gap-2">
                {SOCKETS.map((socket, idx) => {
                  const active = idx === activeSocketIdx;
                  return (
                    <button
                      key={socket.id}
                      type="button"
                      aria-pressed={active}
                      onClick={() => selectSocket(idx)}
                      className={`tactile-btn flex h-10 items-center justify-center whitespace-nowrap rounded-lg border px-2 font-mono text-[11px] font-medium ${
                        active
                          ? 'border-[#1E242B] bg-[#1E242B] text-[#FAF8F4]'
                          : 'border-[#E3DFD6] bg-[#FAF8F4] text-[#5C646D] hover:border-[#1E242B] hover:text-[#1E242B]'
                      }`}
                    >
                      {socket.id === 'pipeline'
                        ? 'Pipeline'
                        : socket.id === 'fork'
                          ? 'Fork Audit'
                          : 'Manual Lock'}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
