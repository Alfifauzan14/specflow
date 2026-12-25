import { useCallback, useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { Sliders } from 'lucide-react';
import {
  CONSOLE_AGENTS,
  CONSOLE_SOCKETS,
  CONSOLE_STAGES,
  SOCKET_ROW_Z,
  SOURCE_JACK_X,
  type AgentPreset,
  type SocketPreset,
  type StagePreset,
} from '../data/console';
import { AntigravityLogo, ClaudeLogo, CodexLogo, CursorLogo } from './BrandLogos';
import { Reveal } from './Reveal';

function AgentIcon({ id, active }: { id: AgentPreset['id']; active: boolean }) {
  const monoColor = active ? 'text-[#FFFFFF]' : 'text-[#181C20]';
  switch (id) {
    case 'claude':
      return <ClaudeLogo className="h-4 w-4 shrink-0" />;
    case 'codex':
      return <CodexLogo className={`h-4 w-4 shrink-0 ${monoColor}`} />;
    case 'cursor':
      return <CursorLogo className={`h-4 w-4 shrink-0 ${monoColor}`} />;
    case 'antigravity':
      return <AntigravityLogo className={`h-4 w-4 shrink-0 ${monoColor}`} />;
  }
}

/** High-resolution 1024x1024 procedural keycap top texture */
function createKeycapLabelTexture(
  keyNum: string,
  keycapLabel: string,
  active: boolean,
  maxAnisotropy: number,
): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 1024;
  canvas.height = 1024;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.fillStyle = active ? '#2A8C6A' : '#FFFFFF';
    ctx.fillRect(0, 0, 1024, 1024);

    ctx.strokeStyle = active ? '#227457' : '#D9DEE5';
    ctx.lineWidth = 36;
    ctx.strokeRect(24, 24, 976, 976);

    ctx.fillStyle = active ? '#FFFFFF' : '#E5E7EB';
    ctx.fillRect(96, 96, 160, 26);

    ctx.fillStyle = active ? '#FFFFFF' : '#181C20';
    ctx.font = '700 320px "JetBrains Mono", monospace';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(keyNum, 512, 430);

    ctx.fillStyle = active ? '#F6F7F8' : '#5A626A';
    ctx.font = '700 132px "JetBrains Mono", monospace';
    ctx.fillText(keycapLabel, 512, 780);
  }
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = maxAnisotropy;
  texture.minFilter = THREE.LinearMipmapLinearFilter;
  texture.magFilter = THREE.LinearFilter;
  texture.needsUpdate = true;
  return texture;
}

/**
 * High-resolution 2048x1024 silkscreen markings on the 5.20 x 3.00 top deck.
 * UV mapping: canvasX = ((X + 2.60) / 5.20) * 2048, canvasY = ((Z + 1.50) / 3.00) * 1024.
 * Every label is mathematically separated from bezels, keycaps, dial collar, sockets, and cable.
 */
function createDeckTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 2048;
  canvas.height = 1024;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(0, 0, 2048, 1024);

    // Outer technical hairline frame
    ctx.strokeStyle = '#E5E7EB';
    ctx.lineWidth = 8;
    ctx.strokeRect(36, 36, 1976, 952);

    // Clean vertical bay divider clear of Key 4, Dial collar, and Patchbay labels
    ctx.fillStyle = '#E5E7EB';
    ctx.fillRect(1388, 430, 4, 526);

    // Socket silkscreen labels aligned under each jack X (canvasY=290, clear below socket rim y=235)
    ctx.fillStyle = '#5A626A';
    ctx.font = '600 28px "JetBrains Mono", monospace';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'alphabetic';
    ctx.fillText('SRC', 1402, 290);
    ctx.fillText('PIPE', 1583, 290);
    ctx.fillText('FORK', 1756, 290);
    ctx.fillText('LOCK', 1930, 290);

    // Patchbay section heading positioned in unobstructed band between socket labels (290) and projected dial rim (415)
    ctx.font = '700 30px "JetBrains Mono", monospace';
    ctx.fillText('PATCHBAY', 1666, 358);

    // Front-bay labels aligned cleanly on y=964 (clear below Key wells y=876 & Dial collar y=908)
    ctx.fillStyle = '#5A626A';
    ctx.font = '700 32px "JetBrains Mono", monospace';
    ctx.textAlign = 'left';
    ctx.fillText('AGENT KEYS · 1–4', 118, 964);

    ctx.textAlign = 'center';
    ctx.fillText('STAGE DIAL · 01–08', 1717, 964);
  }
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = maxAnisotropy;
  texture.minFilter = THREE.LinearMipmapLinearFilter;
  texture.magFilter = THREE.LinearFilter;
  texture.needsUpdate = true;
  return texture;
}

/** High-resolution 2048x1024 procedural OLED CanvasTexture */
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

  ctx.fillStyle = '#14181C';
  ctx.fillRect(0, 0, 2048, 1024);

  ctx.strokeStyle = '#2D333B';
  ctx.lineWidth = 10;
  ctx.strokeRect(36, 36, 1976, 952);

  ctx.fillStyle = socket.accent;
  ctx.fillRect(92, 92, 44, 44);

  ctx.fillStyle = '#FFFFFF';
  ctx.font = '700 66px "JetBrains Mono", monospace';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText(`SPECFLOW // ${socket.label}`, 168, 116);

  ctx.fillStyle = '#9BA3AC';
  ctx.font = '600 60px "JetBrains Mono", monospace';
  ctx.textAlign = 'right';
  ctx.fillText(`STAGE ${stage.stage}/08`, 1948, 116);

  ctx.fillStyle = '#2D333B';
  ctx.fillRect(92, 196, 1864, 6);

  ctx.fillStyle = socket.accent;
  ctx.font = '700 124px "JetBrains Mono", monospace';
  ctx.textAlign = 'left';
  ctx.fillText(`${agent.prefix}${stage.name}`, 92, 384);

  ctx.fillStyle = '#FFFFFF';
  ctx.font = '500 64px "JetBrains Mono", monospace';
  ctx.fillText(`AGENT  ${agent.label} (${agent.configPath})`, 92, 560);

  ctx.fillStyle = '#D1D5DB';
  ctx.font = '500 58px "JetBrains Mono", monospace';
  ctx.fillText(`OUT    ${stage.artifact}`, 92, 686);

  for (let i = 0; i < 8; i += 1) {
    const barX = 92 + i * 236;
    const isCurrent = i + 1 === Number.parseInt(stage.stage, 10);
    const isPast = i + 1 < Number.parseInt(stage.stage, 10);
    ctx.fillStyle = isCurrent ? socket.accent : isPast ? '#2A8C6A' : '#2D333B';
    ctx.fillRect(barX, 840, 200, 48);
  }
}

function createPatchCableGeometry(socketX: number): THREE.TubeGeometry {
  const midX = (SOURCE_JACK_X + socketX) / 2;
  const span = Math.abs(socketX - SOURCE_JACK_X);
  const archHeight = 0.54 + span * 0.14;
  // Gentle forward lean (+Z) ensures perspective projection never crosses top-edge PATCHBAY label
  const curve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(SOURCE_JACK_X, 0.34, SOCKET_ROW_Z),
    new THREE.Vector3(SOURCE_JACK_X + span * 0.22, archHeight * 0.9, SOCKET_ROW_Z + 0.08),
    new THREE.Vector3(midX, archHeight, SOCKET_ROW_Z + 0.14),
    new THREE.Vector3(socketX - span * 0.22, archHeight * 0.9, SOCKET_ROW_Z + 0.08),
    new THREE.Vector3(socketX, 0.34, SOCKET_ROW_Z),
  ]);
  return new THREE.TubeGeometry(curve, 44, 0.042, 16, false);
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
        viewBox="0 0 680 350"
        className="h-auto w-full max-w-xl"
        role="img"
        aria-label="Static SpecFlow hardware console fallback diagram"
      >
        <rect x="34" y="42" width="612" height="272" rx="14" fill="#252A32" />
        <rect x="28" y="30" width="612" height="268" rx="12" fill="#FFFFFF" stroke="#E5E7EB" strokeWidth="2" />
        <rect x="52" y="54" width="336" height="122" rx="6" fill="#14181C" stroke="#2D333B" strokeWidth="2" />
        <rect x="68" y="70" width="10" height="10" fill={socket.accent} />
        <text x="86" y="79" fill="#FFFFFF" fontFamily="JetBrains Mono, monospace" fontSize="12" fontWeight="700">
          {`SPECFLOW // ${socket.label}`}
        </text>
        <text x="68" y="114" fill={socket.accent} fontFamily="JetBrains Mono, monospace" fontSize="22" fontWeight="700">
          {`${agent.prefix}${stage.name}`}
        </text>
        <text x="68" y="144" fill="#D1D5DB" fontFamily="JetBrains Mono, monospace" fontSize="12">
          {`OUT: ${stage.artifact}`}
        </text>
        {CONSOLE_AGENTS.map((item, idx) => {
          const x = 52 + idx * 86;
          const isActive = item.id === agent.id;
          return (
            <g key={item.id}>
              <rect
                x={x}
                y="206"
                width="74"
                height="64"
                rx="6"
                fill={isActive ? '#2A8C6A' : '#FFFFFF'}
                stroke={isActive ? '#227457' : '#E5E7EB'}
                strokeWidth="2"
              />
              <text
                x={x + 37}
                y="234"
                textAnchor="middle"
                fill={isActive ? '#FFFFFF' : '#181C20'}
                fontFamily="JetBrains Mono, monospace"
                fontSize="16"
                fontWeight="700"
              >
                {item.keyNum}
              </text>
              <text
                x={x + 37}
                y="254"
                textAnchor="middle"
                fill={isActive ? '#F6F7F8' : '#5A626A'}
                fontFamily="JetBrains Mono, monospace"
                fontSize="10"
              >
                {item.keycapLabel}
              </text>
            </g>
          );
        })}
        <circle cx="536" cy="230" r="42" fill="#E86A4A" stroke="#252A32" strokeWidth="2" />
        <line x1="536" y1="230" x2="536" y2="196" stroke="#FFFFFF" strokeWidth="4" strokeLinecap="square" />
        {CONSOLE_SOCKETS.map((item, idx) => {
          const cx = 468 + idx * 54;
          const active = item.id === socket.id;
          return (
            <rect
              key={item.id}
              x={cx - 14}
              y="76"
              width="28"
              height="28"
              rx="4"
              fill={active ? item.accent : '#F6F7F8'}
              stroke="#252A32"
              strokeWidth="2"
            />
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
    keyImpulse: [0, 0, 0, 0] as number[],
    dialTargetAngle: 0,
    cableNeedsRebuild: false,
    oledNeedsRedraw: true,
    keysNeedRedraw: true,
  });

  const selectAgent = useCallback((idx: number) => {
    setActiveAgentIdx(idx);
    stateRef.current.agentIdx = idx;
    stateRef.current.keyImpulse[idx] = -2.1;
    stateRef.current.oledNeedsRedraw = true;
    stateRef.current.keysNeedRedraw = true;
  }, []);

  const rotateDialNext = useCallback(() => {
    setActiveStageIdx((prev) => {
      const next = (prev + 1) % CONSOLE_STAGES.length;
      stateRef.current.stageIdx = next;
      stateRef.current.dialTargetAngle -= (Math.PI * 2) / CONSOLE_STAGES.length;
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
      const next = (prev + 1) % CONSOLE_SOCKETS.length;
      stateRef.current.socketIdx = next;
      stateRef.current.cableNeedsRebuild = true;
      stateRef.current.oledNeedsRedraw = true;
      return next;
    });
  }, []);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement | null;
      const isFormEl =
        target !== null &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.tagName === 'SELECT' ||
          target.isContentEditable);
      if (isFormEl || document.querySelector('[role="dialog"]')) {
        return;
      }

      if (event.key >= '1' && event.key <= '4') {
        selectAgent(Number.parseInt(event.key, 10) - 1);
      } else if (event.code === 'Space') {
        const activeTag = document.activeElement?.tagName;
        if (activeTag !== 'BUTTON' && activeTag !== 'A') {
          event.preventDefault();
          rotateDialNext();
        }
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [rotateDialNext, selectAgent]);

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

    const maxAnisotropy = Math.min(renderer.capabilities.getMaxAnisotropy(), 16);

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
    renderer.setClearColor('#F6F7F8', 1);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.02;
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.domElement.style.display = 'block';
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';
    renderer.domElement.style.touchAction = 'pan-y';

    container.innerHTML = '';
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    scene.background = new THREE.Color('#F6F7F8');

    const camera = new THREE.PerspectiveCamera(32, 16 / 9, 0.1, 100);
    camera.position.set(0, 5.55, 4.65);
    camera.lookAt(0, -0.02, 0.08);

    // Studio 3-point lighting with soft directional contact shadows
    const hemiLight = new THREE.HemisphereLight('#FFFFFF', '#DDE3EA', 1.0);
    scene.add(hemiLight);

    const keyLight = new THREE.DirectionalLight('#FFFFFF', 1.35);
    keyLight.position.set(4.5, 9.4, 5.2);
    keyLight.castShadow = true;
    keyLight.shadow.mapSize.set(1024, 1024);
    keyLight.shadow.camera.near = 2;
    keyLight.shadow.camera.far = 20;
    keyLight.shadow.camera.left = -4.2;
    keyLight.shadow.camera.right = 4.2;
    keyLight.shadow.camera.top = 3.2;
    keyLight.shadow.camera.bottom = -3.2;
    keyLight.shadow.radius = 5;
    keyLight.shadow.bias = -0.0005;
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight('#E6ECF2', 0.55);
    rimLight.position.set(-6.0, 4.8, -5.2);
    scene.add(rimLight);

    // Soft grounded floor contact shadow plane directly beneath the floating console
    const shadowFloorGeo = trackGeo(new THREE.PlaneGeometry(14, 10));
    const shadowFloorMat = trackMat(
      new THREE.ShadowMaterial({
        color: '#181C20',
        opacity: 0.13,
      }),
    );
    const shadowFloor = new THREE.Mesh(shadowFloorGeo, shadowFloorMat);
    shadowFloor.rotation.x = -Math.PI / 2;
    shadowFloor.position.set(0, -0.49, 0.06);
    shadowFloor.receiveShadow = true;
    scene.add(shadowFloor);

    const machineGroup = new THREE.Group();
    scene.add(machineGroup);

    // 1. Matte Studio White Chassis (5.20 x 0.56 x 3.00) with crisp silkscreen top plate
    const chassisGeo = trackGeo(new THREE.BoxGeometry(5.2, 0.56, 3.0));
    const chassisSideMat = trackMat(
      new THREE.MeshStandardMaterial({
        color: '#F4F6F8',
        roughness: 0.62,
        metalness: 0.04,
      }),
    );
    const deckTexture = trackTex(createDeckTexture(maxAnisotropy));
    const chassisTopMat = trackMat(
      new THREE.MeshStandardMaterial({
        map: deckTexture,
        roughness: 0.56,
        metalness: 0.02,
      }),
    );
    const chassisMesh = new THREE.Mesh(chassisGeo, [
      chassisSideMat,
      chassisSideMat,
      chassisTopMat,
      chassisSideMat,
      chassisSideMat,
      chassisSideMat,
    ]);
    chassisMesh.castShadow = true;
    chassisMesh.receiveShadow = true;
    machineGroup.add(chassisMesh);

    // 2. Soft dark-slate rubberized base (#252A32 tone, calibrated for recessed overhang shadow)
    const baseGeo = trackGeo(new THREE.BoxGeometry(5.1, 0.14, 2.9));
    const baseMat = trackMat(
      new THREE.MeshStandardMaterial({
        color: '#252A32',
        emissive: new THREE.Color('#252A32'),
        emissiveIntensity: 0.42,
        roughness: 0.84,
        metalness: 0.04,
      }),
    );
    const baseMesh = new THREE.Mesh(baseGeo, baseMat);
    baseMesh.position.set(0, -0.35, 0);
    baseMesh.castShadow = true;
    machineGroup.add(baseMesh);

    // 3. Recessed OLED Bezel (X: [-2.30, +0.38], Z: [-1.14, +0.18]) + 2048x1024 CanvasTexture
    const bezelGeo = trackGeo(new THREE.BoxGeometry(2.68, 0.09, 1.32));
    const bezelMat = trackMat(
      new THREE.MeshStandardMaterial({
        color: '#252A32',
        roughness: 0.46,
        metalness: 0.12,
      }),
    );
    const bezelMesh = new THREE.Mesh(bezelGeo, bezelMat);
    bezelMesh.position.set(-0.96, 0.315, -0.48);
    machineGroup.add(bezelMesh);

    const oledCanvas = document.createElement('canvas');
    oledCanvas.width = 2048;
    oledCanvas.height = 1024;
    const oledTexture = trackTex(new THREE.CanvasTexture(oledCanvas));
    oledTexture.colorSpace = THREE.SRGBColorSpace;
    oledTexture.anisotropy = maxAnisotropy;
    oledTexture.minFilter = THREE.LinearMipmapLinearFilter;
    oledTexture.magFilter = THREE.LinearFilter;

    const screenGeo = trackGeo(new THREE.PlaneGeometry(2.5, 1.18));
    const screenMat = trackMat(new THREE.MeshBasicMaterial({ map: oledTexture }));
    const screenMesh = new THREE.Mesh(screenGeo, screenMat);
    screenMesh.rotation.x = -Math.PI / 2;
    screenMesh.position.set(-0.96, 0.364, -0.48);
    machineGroup.add(screenMesh);

    // 4. Pulsing Hardware Status LED cube (clear bay right of OLED bezel, zero overlap)
    const ledGeo = trackGeo(new THREE.BoxGeometry(0.14, 0.12, 0.14));
    const ledMat = trackMat(
      new THREE.MeshStandardMaterial({
        color: '#2A8C6A',
        emissive: new THREE.Color('#2A8C6A'),
        emissiveIntensity: 0.55,
        roughness: 0.3,
      }),
    );
    const ledMesh = new THREE.Mesh(ledGeo, ledMat);
    ledMesh.position.set(0.62, 0.33, -0.14);
    machineGroup.add(ledMesh);

    // 5. 4 Mechanical Keycaps (1-4: CLAUDE, CODEX, CURSOR, AGY)
    //    Z = +0.72 -> wells span Z [+0.375, +1.065], leaving clean room for AGENT KEYS label at front
    const interactiveMeshes: THREE.Object3D[] = [];
    const keycapMeshes: THREE.Mesh[] = [];
    const keycapSideMat = trackMat(
      new THREE.MeshStandardMaterial({
        color: '#E5E7EB',
        roughness: 0.52,
        metalness: 0.04,
      }),
    );
    const keycapWellMat = trackMat(
      new THREE.MeshStandardMaterial({
        color: '#252A32',
        roughness: 0.72,
      }),
    );
    const keycapTopMaterials: THREE.MeshStandardMaterial[] = [];
    const keycapWellGeo = trackGeo(new THREE.BoxGeometry(0.69, 0.04, 0.69));
    const keycapGeo = trackGeo(new THREE.BoxGeometry(0.64, 0.24, 0.64));
    const keyBaseY = 0.39;
    const keyRowZ = 0.72;

    CONSOLE_AGENTS.forEach((agent, idx) => {
      const xPos = -2.02 + idx * 0.8;

      const wellMesh = new THREE.Mesh(keycapWellGeo, keycapWellMat);
      wellMesh.position.set(xPos, 0.295, keyRowZ);
      machineGroup.add(wellMesh);

      const tex = trackTex(createKeycapLabelTexture(agent.keyNum, agent.keycapLabel, idx === 0, maxAnisotropy));
      const topMat = trackMat(
        new THREE.MeshStandardMaterial({
          map: tex,
          roughness: 0.48,
          metalness: 0.02,
        }),
      );
      keycapTopMaterials.push(topMat);

      const keyMesh = new THREE.Mesh(keycapGeo, [
        keycapSideMat,
        keycapSideMat,
        topMat,
        keycapSideMat,
        keycapSideMat,
        keycapSideMat,
      ]);
      keyMesh.position.set(xPos, keyBaseY, keyRowZ);
      keyMesh.castShadow = true;
      keyMesh.userData = { kind: 'key', index: idx };
      machineGroup.add(keyMesh);
      keycapMeshes.push(keyMesh);
      interactiveMeshes.push(keyMesh);
    });

    // 6. Rotatable Soft Coral Rotary Dial (#E86A4A) in dedicated front-right bay
    //    Center X = +1.76, Z = +0.68 -> projected top rim clears PATCHBAY (y=358), front collar clears STAGE DIAL (y=964)
    const dialGroup = new THREE.Group();
    dialGroup.position.set(1.76, 0.36, 0.68);
    machineGroup.add(dialGroup);

    const dialCollarGeo = trackGeo(new THREE.CylinderGeometry(0.46, 0.48, 0.08, 48));
    const dialCollarMat = trackMat(
      new THREE.MeshStandardMaterial({
        color: '#252A32',
        roughness: 0.56,
        metalness: 0.12,
      }),
    );
    const dialCollar = new THREE.Mesh(dialCollarGeo, dialCollarMat);
    dialCollar.position.set(0, -0.05, 0);
    dialGroup.add(dialCollar);

    const dialGeo = trackGeo(new THREE.CylinderGeometry(0.37, 0.39, 0.28, 48));
    const dialMat = trackMat(
      new THREE.MeshStandardMaterial({
        color: '#E86A4A',
        emissive: new THREE.Color('#E86A4A'),
        emissiveIntensity: 0,
        roughness: 0.38,
        metalness: 0.06,
      }),
    );
    const dialMesh = new THREE.Mesh(dialGeo, dialMat);
    dialMesh.position.set(0, 0.12, 0);
    dialMesh.castShadow = true;
    dialMesh.userData = { kind: 'dial' };
    dialGroup.add(dialMesh);
    interactiveMeshes.push(dialMesh);

    const notchGeo = trackGeo(new THREE.BoxGeometry(0.055, 0.04, 0.22));
    const notchMat = trackMat(new THREE.MeshStandardMaterial({ color: '#FFFFFF', roughness: 0.35 }));
    const notchMesh = new THREE.Mesh(notchGeo, notchMat);
    notchMesh.position.set(0, 0.275, -0.15);
    notchMesh.userData = { kind: 'dial' };
    dialGroup.add(notchMesh);
    interactiveMeshes.push(notchMesh);

    // 7. Patchbay Source Jack + 3 Target Sockets + Replugging TubeGeometry Cable
    const jackGeo = trackGeo(new THREE.CylinderGeometry(0.13, 0.15, 0.12, 32));
    const jackMat = trackMat(
      new THREE.MeshStandardMaterial({
        color: '#252A32',
        roughness: 0.4,
        metalness: 0.22,
      }),
    );
    const sourceJack = new THREE.Mesh(jackGeo, jackMat);
    sourceJack.position.set(SOURCE_JACK_X, 0.34, SOCKET_ROW_Z);
    machineGroup.add(sourceJack);

    const sourceRingGeo = trackGeo(new THREE.CylinderGeometry(0.075, 0.075, 0.14, 24));
    const sourceRingMat = trackMat(new THREE.MeshStandardMaterial({ color: '#FFFFFF', roughness: 0.4 }));
    const sourceRing = new THREE.Mesh(sourceRingGeo, sourceRingMat);
    sourceRing.position.set(SOURCE_JACK_X, 0.35, SOCKET_ROW_Z);
    machineGroup.add(sourceRing);

    CONSOLE_SOCKETS.forEach((socket, idx) => {
      const sockMesh = new THREE.Mesh(jackGeo, jackMat);
      sockMesh.position.set(socket.socketX, 0.34, SOCKET_ROW_Z);
      sockMesh.userData = { kind: 'socket', index: idx };
      machineGroup.add(sockMesh);
      interactiveMeshes.push(sockMesh);

      const ringGeo = trackGeo(new THREE.CylinderGeometry(0.075, 0.075, 0.14, 24));
      const ringMat = trackMat(new THREE.MeshStandardMaterial({ color: socket.accent, roughness: 0.42 }));
      const ringMesh = new THREE.Mesh(ringGeo, ringMat);
      ringMesh.position.set(socket.socketX, 0.35, SOCKET_ROW_Z);
      ringMesh.userData = { kind: 'socket', index: idx };
      machineGroup.add(ringMesh);
      interactiveMeshes.push(ringMesh);
    });

    const cableMat = trackMat(
      new THREE.MeshStandardMaterial({
        color: '#2A8C6A',
        emissive: new THREE.Color('#2A8C6A'),
        emissiveIntensity: 0,
        roughness: 0.46,
        metalness: 0.06,
      }),
    );
    let currentCableGeo = createPatchCableGeometry(CONSOLE_SOCKETS[0]!.socketX);
    const cableMesh = new THREE.Mesh(currentCableGeo, cableMat);
    cableMesh.castShadow = true;
    cableMesh.userData = { kind: 'cable' };
    machineGroup.add(cableMesh);
    interactiveMeshes.push(cableMesh);

    // Interactive pointer, gentle drag tilt, and spring-damped physics state
    const raycaster = new THREE.Raycaster();
    const pointerNdc = new THREE.Vector2(0, 0);
    let targetTiltX = 0;
    let targetTiltY = 0;
    let currentTiltX = 0;
    let currentTiltY = 0;
    let isDragging = false;
    let dragMoved = false;
    let dragStartX = 0;
    let dragStartY = 0;
    let hoveredKind: string | null = null;
    let hoveredKeyIdx = -1;

    const keyVelocities = [0, 0, 0, 0];
    let currentDialAngle = 0;
    let dialVelocity = 0;
    let currentBreathY = 0;

    const getPointerNdc = (clientX: number, clientY: number) => {
      const rect = renderer.domElement.getBoundingClientRect();
      if (rect.width === 0 || rect.height === 0) {
        return;
      }
      pointerNdc.x = ((clientX - rect.left) / rect.width) * 2 - 1;
      pointerNdc.y = -((clientY - rect.top) / rect.height) * 2 + 1;
    };

    const onPointerDown = (event: PointerEvent) => {
      getPointerNdc(event.clientX, event.clientY);
      raycaster.setFromCamera(pointerNdc, camera);
      const hits = raycaster.intersectObjects(interactiveMeshes, false);
      if (hits.length === 0) {
        isDragging = true;
        dragMoved = false;
        dragStartX = event.clientX;
        dragStartY = event.clientY;
        renderer.domElement.style.cursor = 'grabbing';
      }
    };

    const onPointerUp = () => {
      if (isDragging) {
        isDragging = false;
        targetTiltX = 0;
        targetTiltY = 0;
        renderer.domElement.style.cursor = hoveredKind ? 'pointer' : 'grab';
      }
    };

    const onPointerMove = (event: PointerEvent) => {
      getPointerNdc(event.clientX, event.clientY);

      if (isDragging) {
        const dx = event.clientX - dragStartX;
        const dy = event.clientY - dragStartY;
        if (Math.abs(dx) > 4 || Math.abs(dy) > 4) {
          dragMoved = true;
        }
        targetTiltY = Math.max(-0.26, Math.min(0.26, dx * 0.0022));
        targetTiltX = Math.max(-0.16, Math.min(0.16, dy * 0.0018));
        return;
      }

      targetTiltY = pointerNdc.x * 0.11;
      targetTiltX = -pointerNdc.y * 0.07;

      raycaster.setFromCamera(pointerNdc, camera);
      const hits = raycaster.intersectObjects(interactiveMeshes, false);
      const hitData = hits[0]?.object.userData as { kind?: string; index?: number } | undefined;
      hoveredKind = hitData?.kind ?? null;
      hoveredKeyIdx = hitData?.kind === 'key' && typeof hitData.index === 'number' ? hitData.index : -1;
      renderer.domElement.style.cursor = hoveredKind ? 'pointer' : 'grab';
    };

    const onPointerLeave = () => {
      isDragging = false;
      hoveredKind = null;
      hoveredKeyIdx = -1;
      targetTiltX = 0;
      targetTiltY = 0;
      renderer.domElement.style.cursor = 'default';
    };

    const onClick = (event: MouseEvent) => {
      if (dragMoved) {
        dragMoved = false;
        return;
      }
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

    renderer.domElement.addEventListener('pointerdown', onPointerDown);
    window.addEventListener('pointerup', onPointerUp);
    renderer.domElement.addEventListener('pointermove', onPointerMove);
    renderer.domElement.addEventListener('pointerleave', onPointerLeave);
    renderer.domElement.addEventListener('click', onClick);

    const resize = () => {
      const width = Math.max(container.clientWidth, 1);
      const height = Math.max(container.clientHeight, 1);
      camera.aspect = width / height;
      const responsiveZ = width < 480 ? 6.1 : width < 768 ? 5.2 : 4.65;
      const responsiveY = width < 480 ? 7.25 : width < 768 ? 6.2 : 5.55;
      camera.position.set(0, responsiveY, responsiveZ);
      camera.lookAt(0, -0.02, 0.08);
      camera.updateProjectionMatrix();
      renderer.setSize(width, height, false);
    };

    resize();
    const resizeObserver = new ResizeObserver(resize);
    resizeObserver.observe(container);

    let rafId = 0;
    let lastTime = performance.now();

    const animate = (now: number) => {
      rafId = window.requestAnimationFrame(animate);
      const dt = Math.min((now - lastTime) / 1000, 0.05);
      lastTime = now;
      const state = stateRef.current;

      if (state.oledNeedsRedraw) {
        const currentAgent = CONSOLE_AGENTS[state.agentIdx] ?? CONSOLE_AGENTS[0]!;
        const currentStage = CONSOLE_STAGES[state.stageIdx] ?? CONSOLE_STAGES[0]!;
        const currentSocket = CONSOLE_SOCKETS[state.socketIdx] ?? CONSOLE_SOCKETS[0]!;
        drawOledCanvas(oledCanvas, currentAgent, currentStage, currentSocket);
        oledTexture.needsUpdate = true;
        ledMat.color.set(currentSocket.accent);
        ledMat.emissive.set(currentSocket.accent);
        cableMat.color.set(currentSocket.accent);
        cableMat.emissive.set(currentSocket.accent);
        state.oledNeedsRedraw = false;
      }

      if (state.keysNeedRedraw) {
        CONSOLE_AGENTS.forEach((agent, idx) => {
          const mat = keycapTopMaterials[idx];
          if (!mat) {
            return;
          }
          const oldMap = mat.map;
          const nextMap = createKeycapLabelTexture(
            agent.keyNum,
            agent.keycapLabel,
            idx === state.agentIdx,
            maxAnisotropy,
          );
          mat.map = nextMap;
          mat.needsUpdate = true;
          if (oldMap) {
            oldMap.dispose();
          }
        });
        state.keysNeedRedraw = false;
      }

      if (state.cableNeedsRebuild) {
        const nextSocket = CONSOLE_SOCKETS[state.socketIdx] ?? CONSOLE_SOCKETS[0]!;
        const nextGeo = createPatchCableGeometry(nextSocket.socketX);
        cableMesh.geometry = nextGeo;
        currentCableGeo.dispose();
        currentCableGeo = nextGeo;
        state.cableNeedsRebuild = false;
      }

      // Idle breathing when not dragging + smooth damped pointer/drag tilt
      if (reduceMotion) {
        machineGroup.position.y = 0;
        machineGroup.rotation.x = 0;
        machineGroup.rotation.y = 0;
      } else {
        const targetBreathY = isDragging ? 0 : Math.sin(now * 0.0016) * 0.03;
        currentBreathY += (targetBreathY - currentBreathY) * Math.min(1, dt * 6);
        machineGroup.position.y = currentBreathY;

        const tiltSmooth = 1 - Math.exp(-8 * dt);
        currentTiltX += (targetTiltX - currentTiltX) * tiltSmooth;
        currentTiltY += (targetTiltY - currentTiltY) * tiltSmooth;
        machineGroup.rotation.x = currentTiltX;
        machineGroup.rotation.y = currentTiltY;
      }

      // Spring-damped keycap press physics + subtle hover lift
      const keyStiffness = 260;
      const keyDamping = 18;
      keycapMeshes.forEach((mesh, idx) => {
        const hoverBoost = !reduceMotion && hoveredKeyIdx === idx ? 0.014 : 0;
        const restY = (idx === state.agentIdx ? keyBaseY - 0.024 : keyBaseY) + hoverBoost;

        if (reduceMotion) {
          mesh.position.y = restY;
          keyVelocities[idx] = 0;
          state.keyImpulse[idx] = 0;
          return;
        }

        if (state.keyImpulse[idx] !== 0) {
          keyVelocities[idx] = (keyVelocities[idx] ?? 0) + (state.keyImpulse[idx] ?? 0);
          state.keyImpulse[idx] = 0;
        }

        const displacement = restY - mesh.position.y;
        const accel = displacement * keyStiffness - (keyVelocities[idx] ?? 0) * keyDamping;
        keyVelocities[idx] = (keyVelocities[idx] ?? 0) + accel * dt;
        mesh.position.y = Math.max(keyBaseY - 0.1, mesh.position.y + (keyVelocities[idx] ?? 0) * dt);
      });

      // Smooth damped rotation on the coral dial
      if (reduceMotion) {
        currentDialAngle = state.dialTargetAngle;
        dialVelocity = 0;
      } else {
        const dialStiffness = 140;
        const dialDamping = 18;
        const dialAccel = (state.dialTargetAngle - currentDialAngle) * dialStiffness - dialVelocity * dialDamping;
        dialVelocity += dialAccel * dt;
        currentDialAngle += dialVelocity * dt;
      }
      dialGroup.rotation.y = currentDialAngle;

      // Subtle tactile hover glow on interactive dial & cable
      const dialGlowTarget = hoveredKind === 'dial' ? 0.16 : 0;
      dialMat.emissiveIntensity += (dialGlowTarget - dialMat.emissiveIntensity) * Math.min(1, dt * 12);

      const cableGlowTarget = hoveredKind === 'cable' || hoveredKind === 'socket' ? 0.18 : 0;
      cableMat.emissiveIntensity += (cableGlowTarget - cableMat.emissiveIntensity) * Math.min(1, dt * 12);

      ledMat.emissiveIntensity = reduceMotion ? 0.55 : 0.4 + Math.sin(now * 0.004) * 0.22;

      renderer.render(scene, camera);
    };

    rafId = window.requestAnimationFrame(animate);

    return () => {
      window.cancelAnimationFrame(rafId);
      resizeObserver.disconnect();
      reducedMotionQuery.removeEventListener('change', onMotionChange);
      renderer.domElement.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('pointerup', onPointerUp);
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

  const currentAgent = CONSOLE_AGENTS[activeAgentIdx] ?? CONSOLE_AGENTS[0]!;
  const currentStage = CONSOLE_STAGES[activeStageIdx] ?? CONSOLE_STAGES[0]!;
  const currentSocket = CONSOLE_SOCKETS[activeSocketIdx] ?? CONSOLE_SOCKETS[0]!;

  return (
    <section id="machine" className="border-b border-[#E5E7EB] bg-[#FFFFFF] py-12 sm:py-16">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="mb-6 flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
          <Reveal variant="masked-heading">
            <h2 className="text-2xl font-bold tracking-tight text-[#181C20] sm:text-3xl">
              Interactive 3D Workflow Console
            </h2>
          </Reveal>
          <Reveal delayMs={70}>
            <p className="font-mono text-xs text-[#5A626A]">
              Keys <span className="text-[#181C20]">1–4</span> for agents ·{' '}
              <span className="text-[#181C20]">Space</span> for steps · Click cable for safety mode
            </p>
          </Reveal>
        </div>

        <Reveal delayMs={80}>
          <div className="overflow-hidden rounded-xl border border-[#E5E7EB] bg-[#F6F7F8]">
            {/* Telemetry Strip with crisp CLI command text-swap */}
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#E5E7EB] bg-[#FFFFFF] px-4 py-3 font-mono text-xs">
              <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[#181C20]">
                <span className="inline-flex items-center gap-2 font-semibold">
                  <span
                    className="inline-block h-2.5 w-2.5 rounded-sm"
                    style={{ backgroundColor: currentSocket.accent }}
                    aria-hidden="true"
                  />
                  <span key={currentSocket.id} className="cmd-swap">
                    {currentSocket.label}
                  </span>
                </span>
                <span className="text-[#5A626A]">{currentSocket.detail}</span>
              </div>
              <div className="font-semibold text-[#2A8C6A]">
                <span key={`${currentAgent.id}-${currentStage.stage}`} className="cmd-swap">
                  {currentAgent.prefix}
                  {currentStage.name}
                </span>
              </div>
            </div>

            {/* 3D WebGL Stage */}
            <div className="relative h-[300px] w-full bg-[#F6F7F8] sm:h-[400px]">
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

            {/* Synchronized Accessible Controls — uniform heights on desktop & mobile */}
            <div className="grid grid-cols-1 items-stretch gap-3 border-t border-[#E5E7EB] bg-[#FFFFFF] p-4 lg:grid-cols-12">
              <div className="lg:col-span-5">
                <div className="grid h-full grid-cols-2 gap-2 sm:grid-cols-4">
                  {CONSOLE_AGENTS.map((agent, idx) => {
                    const active = idx === activeAgentIdx;
                    return (
                      <button
                        key={agent.id}
                        type="button"
                        aria-pressed={active}
                        onClick={() => selectAgent(idx)}
                        className={`tactile-btn flex h-11 min-h-[44px] items-center justify-center gap-1.5 whitespace-nowrap rounded-lg border px-2.5 font-mono text-xs font-medium ${
                          active
                            ? 'border-[#2A8C6A] bg-[#2A8C6A] text-[#FFFFFF]'
                            : 'border-[#E5E7EB] bg-[#F6F7F8] text-[#181C20] hover:border-[#181C20]'
                        }`}
                      >
                        <AgentIcon id={agent.id} active={active} />
                        <span>{agent.label}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="lg:col-span-3">
                <button
                  type="button"
                  onClick={rotateDialNext}
                  className="tactile-btn flex h-11 min-h-[44px] w-full items-center justify-between gap-2 whitespace-nowrap rounded-lg border border-[#E86A4A] bg-[#E86A4A] px-3.5 font-mono text-xs font-medium text-[#FFFFFF] hover:border-[#D5593A] hover:bg-[#D5593A]"
                >
                  <span className="inline-flex items-center gap-1.5">
                    <Sliders className="h-3.5 w-3.5" strokeWidth={1.5} />
                    <span>Turn Dial</span>
                  </span>
                  <span key={currentStage.stage} className="cmd-swap">
                    {currentStage.stage} / 08
                  </span>
                </button>
              </div>

              <div className="lg:col-span-4">
                <div className="grid h-full grid-cols-3 gap-2">
                  {CONSOLE_SOCKETS.map((socket, idx) => {
                    const active = idx === activeSocketIdx;
                    return (
                      <button
                        key={socket.id}
                        type="button"
                        aria-pressed={active}
                        onClick={() => selectSocket(idx)}
                        className={`tactile-btn flex h-11 min-h-[44px] items-center justify-center whitespace-nowrap rounded-lg border px-2 font-mono text-[11px] font-medium ${
                          active
                            ? 'border-[#181C20] bg-[#181C20] text-[#FFFFFF]'
                            : 'border-[#E5E7EB] bg-[#F6F7F8] text-[#5A626A] hover:border-[#181C20] hover:text-[#181C20]'
                        }`}
                      >
                        {socket.buttonLabel}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
