import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';

export type ProcessStageIndex = 0 | 1 | 2 | 3;

interface WebGLLiquidProcessProps {
  activeStage: ProcessStageIndex;
}

function detectSoftwareGl(): boolean {
  try {
    const probeCanvas = document.createElement('canvas');
    const gl = probeCanvas.getContext('webgl2') || probeCanvas.getContext('webgl');
    if (!gl) return true;
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
    const gpu = String(gl.getParameter(param));
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
  } catch {
    return true;
  }
}

function createOrangePeelTextures(maxAnisotropy: number) {
  const size = 256;
  const colorCanvas = document.createElement('canvas');
  colorCanvas.width = size;
  colorCanvas.height = size;
  const cCtx = colorCanvas.getContext('2d');

  const bumpCanvas = document.createElement('canvas');
  bumpCanvas.width = size;
  bumpCanvas.height = size;
  const bCtx = bumpCanvas.getContext('2d');

  if (cCtx && bCtx) {
    const grad = cCtx.createLinearGradient(0, 0, 0, size);
    grad.addColorStop(0, '#ff8e1c');
    grad.addColorStop(0.5, '#f5760e');
    grad.addColorStop(1, '#e66008');
    cCtx.fillStyle = grad;
    cCtx.fillRect(0, 0, size, size);

    bCtx.fillStyle = '#808080';
    bCtx.fillRect(0, 0, size, size);

    // Deterministic citrus pores (dimpled peel texture)
    let seed = 42;
    const rand = () => {
      seed = (seed * 1664525 + 1013904223) % 4294967296;
      return seed / 4294967296;
    };

    for (let i = 0; i < 1600; i++) {
      const x = rand() * size;
      const y = rand() * size;
      const r = 0.8 + rand() * 1.9;

      cCtx.fillStyle = rand() > 0.5 ? 'rgba(255, 190, 92, 0.22)' : 'rgba(196, 72, 4, 0.22)';
      cCtx.beginPath();
      cCtx.arc(x, y, r, 0, Math.PI * 2);
      cCtx.fill();

      bCtx.fillStyle = rand() > 0.4 ? 'rgba(40, 40, 40, 0.45)' : 'rgba(215, 215, 215, 0.32)';
      bCtx.beginPath();
      bCtx.arc(x, y, r * 1.1, 0, Math.PI * 2);
      bCtx.fill();
    }
  }

  const albedo = new THREE.CanvasTexture(colorCanvas);
  albedo.colorSpace = THREE.SRGBColorSpace;
  albedo.wrapS = THREE.RepeatWrapping;
  albedo.wrapT = THREE.RepeatWrapping;
  albedo.anisotropy = maxAnisotropy;

  const bump = new THREE.CanvasTexture(bumpCanvas);
  bump.wrapS = THREE.RepeatWrapping;
  bump.wrapT = THREE.RepeatWrapping;
  bump.anisotropy = maxAnisotropy;

  return { albedo, bump };
}

function createLeafGeometry(): THREE.ExtrudeGeometry {
  const shape = new THREE.Shape();
  shape.moveTo(0, 0);
  shape.bezierCurveTo(0.24, 0.16, 0.34, 0.54, 0, 0.92);
  shape.bezierCurveTo(-0.34, 0.54, -0.24, 0.16, 0, 0);

  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: 0.024,
    bevelEnabled: true,
    bevelThickness: 0.012,
    bevelSize: 0.012,
    bevelSegments: 2,
    curveSegments: 16,
  });
  geo.center();
  return geo;
}

const LIQUID_CAP_VERT = `
  uniform float uTime;
  uniform float uAgitation;
  uniform vec2 uRipplePos;
  varying vec2 vUv;
  varying float vWave;

  void main() {
    vUv = uv;
    vec3 pos = position;
    float d = length(pos.xz - uRipplePos * 0.65);
    float w1 = sin(pos.x * 5.2 + uTime * 3.4) * cos(pos.z * 5.2 - uTime * 2.8);
    float w2 = sin(d * 14.0 - uTime * 6.4) * exp(-d * 2.0);
    float h = (w1 * 0.032 + w2 * 0.055) * uAgitation;
    pos.y += h;
    vWave = h;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(pos, 1.0);
  }
`;

const LIQUID_CAP_FRAG = `
  precision highp float;
  uniform float uTime;
  varying vec2 vUv;
  varying float vWave;

  void main() {
    vec2 centered = vUv - 0.5;
    float radial = length(centered) * 2.0;
    vec3 deepOrange = vec3(0.95, 0.45, 0.04);
    vec3 brightGold = vec3(1.0, 0.76, 0.18);
    vec3 specular = vec3(1.0, 0.94, 0.78);

    float waveHighlight = smoothstep(0.012, 0.055, vWave);
    float rim = smoothstep(0.55, 1.0, radial);

    vec3 col = mix(brightGold, deepOrange, radial * 0.55);
    col = mix(col, specular, clamp(waveHighlight * 0.72 + rim * 0.25, 0.0, 0.85));
    gl_FragColor = vec4(col, 0.97);
  }
`;

// Pre-allocated math helpers (zero GC inside animation loop)
const _dummy = new THREE.Object3D();
const _tmpColor = new THREE.Color();
const _citrusDropColor = new THREE.Color(0xff8c1a);
const _waterDropColor = new THREE.Color(0x9be2ff);
const _goldDustColor = new THREE.Color(0xffc966);
const _condensationColor = new THREE.Color(0xeef9ff);

export function WebGLLiquidProcess({ activeStage }: WebGLLiquidProcessProps) {
  const mountRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<ProcessStageIndex>(activeStage);
  const [webglError, setWebglError] = useState(false);

  useEffect(() => {
    stageRef.current = activeStage;
  }, [activeStage]);

  useEffect(() => {
    const mount = mountRef.current;
    if (!mount) return;

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const isSoftwareGl = detectSoftwareGl();

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: !isSoftwareGl,
        alpha: true,
        powerPreference: 'high-performance',
      });
    } catch {
      setWebglError(true);
      return;
    }

    const width = mount.clientWidth || 640;
    const height = mount.clientHeight || 440;

    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.12;
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
    renderer.setSize(width, height);
    renderer.shadowMap.enabled = !isSoftwareGl;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';
    renderer.domElement.style.display = 'block';
    mount.appendChild(renderer.domElement);

    const scene = new THREE.Scene();

    // Studio Environment Reflections (RoomEnvironment)
    const pmrem = new THREE.PMREMGenerator(renderer);
    const envTex = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    scene.environment = envTex;
    pmrem.dispose();

    const camera = new THREE.PerspectiveCamera(36, width / height, 0.1, 40);
    camera.position.set(0, 0.7, 6.2);

    // 3-point warm/cool studio lighting
    const hemiLight = new THREE.HemisphereLight(0xf6fbff, 0xfff0dc, 0.9);
    scene.add(hemiLight);

    const keyLight = new THREE.DirectionalLight(0xfff6e9, 2.2);
    keyLight.position.set(4.5, 6.5, 5.0);
    if (!isSoftwareGl) {
      keyLight.castShadow = true;
      keyLight.shadow.mapSize.set(1024, 1024);
      keyLight.shadow.bias = -0.0005;
      keyLight.shadow.normalBias = 0.02;
    }
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(0xffb347, 1.35);
    rimLight.position.set(-4.5, 2.5, -3.5);
    scene.add(rimLight);

    // Subtle soft contact shadow plane on studio floor
    const shadowCanvas = document.createElement('canvas');
    shadowCanvas.width = 128;
    shadowCanvas.height = 128;
    const sCtx = shadowCanvas.getContext('2d');
    if (sCtx) {
      const rg = sCtx.createRadialGradient(64, 64, 6, 64, 64, 60);
      rg.addColorStop(0, 'rgba(20, 32, 24, 0.24)');
      rg.addColorStop(0.55, 'rgba(20, 32, 24, 0.08)');
      rg.addColorStop(1, 'rgba(20, 32, 24, 0)');
      sCtx.fillStyle = rg;
      sCtx.fillRect(0, 0, 128, 128);
    }
    const shadowTex = new THREE.CanvasTexture(shadowCanvas);
    const contactShadowGeo = new THREE.PlaneGeometry(3.4, 3.4);
    const contactShadowMat = new THREE.MeshBasicMaterial({
      map: shadowTex,
      transparent: true,
      depthWrite: false,
    });
    const contactShadow = new THREE.Mesh(contactShadowGeo, contactShadowMat);
    contactShadow.rotation.x = -Math.PI / 2;
    contactShadow.position.y = -1.62;
    scene.add(contactShadow);

    // Composite 3D Orange Subject (5 parts: dimpled fruit, calyx, stem, 2 botanical leaves)
    const orangeGroup = new THREE.Group();
    const { albedo, bump } = createOrangePeelTextures(renderer.capabilities.getMaxAnisotropy());

    const peelGeo = new THREE.SphereGeometry(0.92, 48, 36);
    peelGeo.scale(1.0, 0.94, 1.0);
    const peelMat = new THREE.MeshPhysicalMaterial({
      map: albedo,
      bumpMap: bump,
      bumpScale: 0.032,
      roughness: 0.36,
      metalness: 0.0,
      clearcoat: 0.38,
      clearcoatRoughness: 0.26,
    });
    const fruitMesh = new THREE.Mesh(peelGeo, peelMat);
    fruitMesh.castShadow = !isSoftwareGl;
    orangeGroup.add(fruitMesh);

    const calyxGeo = new THREE.CylinderGeometry(0.14, 0.22, 0.07, 6);
    const calyxMat = new THREE.MeshStandardMaterial({
      color: 0x2d5a27,
      roughness: 0.72,
      metalness: 0.0,
    });
    const calyxMesh = new THREE.Mesh(calyxGeo, calyxMat);
    calyxMesh.position.set(0, 0.86, 0);
    orangeGroup.add(calyxMesh);

    const stemGeo = new THREE.CylinderGeometry(0.032, 0.045, 0.24, 10);
    const stemMat = new THREE.MeshStandardMaterial({ color: 0x4b6332, roughness: 0.78 });
    const stemMesh = new THREE.Mesh(stemGeo, stemMat);
    stemMesh.position.set(0.02, 0.98, 0);
    stemMesh.rotation.z = -0.15;
    orangeGroup.add(stemMesh);

    const leafGeo = createLeafGeometry();
    const leafMat = new THREE.MeshPhysicalMaterial({
      color: 0x166534,
      roughness: 0.24,
      metalness: 0.0,
      clearcoat: 0.55,
      clearcoatRoughness: 0.22,
    });
    const leaf1 = new THREE.Mesh(leafGeo, leafMat);
    leaf1.position.set(0.42, 1.05, 0.08);
    leaf1.rotation.set(0.45, 0.2, -0.82);
    leaf1.scale.set(0.86, 0.95, 1);
    orangeGroup.add(leaf1);

    const leaf2 = new THREE.Mesh(leafGeo, leafMat);
    leaf2.position.set(-0.28, 1.04, -0.1);
    leaf2.rotation.set(-0.35, -0.4, 0.95);
    leaf2.scale.set(0.62, 0.72, 1);
    orangeGroup.add(leaf2);

    scene.add(orangeGroup);

    // Ozone Rinse Water Halo Rings (visible in Stage 1: Wash)
    const washGroup = new THREE.Group();
    const ringGeo1 = new THREE.TorusGeometry(1.32, 0.022, 16, 72);
    const ringGeo2 = new THREE.TorusGeometry(1.54, 0.016, 16, 72);
    const washRingMat = new THREE.MeshPhysicalMaterial({
      color: 0x8be0ff,
      roughness: 0.08,
      metalness: 0.05,
      clearcoat: 1.0,
      transparent: true,
      opacity: 0,
    });
    const washRing1 = new THREE.Mesh(ringGeo1, washRingMat);
    const washRing2 = new THREE.Mesh(ringGeo2, washRingMat);
    washRing1.rotation.x = Math.PI * 0.42;
    washRing2.rotation.set(Math.PI * 0.58, 0.35, 0);
    washGroup.add(washRing1, washRing2);
    scene.add(washGroup);

    // Crystal Vessel + Live Liquid Orange Juice Volume + Pour Stream + Seal Cap
    const vesselGroup = new THREE.Group();

    const glassPoints = [
      new THREE.Vector2(0.0, -1.55),
      new THREE.Vector2(0.76, -1.55),
      new THREE.Vector2(0.82, -1.46),
      new THREE.Vector2(0.84, 0.48),
      new THREE.Vector2(0.78, 0.62),
      new THREE.Vector2(0.72, 0.62),
      new THREE.Vector2(0.76, 0.45),
      new THREE.Vector2(0.74, -1.42),
      new THREE.Vector2(0.0, -1.42),
    ];
    const glassGeo = new THREE.LatheGeometry(glassPoints, 48);
    const glassMat = new THREE.MeshPhysicalMaterial({
      color: 0xffffff,
      roughness: 0.06,
      metalness: 0.04,
      clearcoat: 1.0,
      clearcoatRoughness: 0.04,
      transparent: true,
      opacity: isSoftwareGl ? 0.28 : 0.22,
      depthWrite: false,
      side: THREE.DoubleSide,
    });
    const glassMesh = new THREE.Mesh(glassGeo, glassMat);
    glassMesh.renderOrder = 10;
    vesselGroup.add(glassMesh);

    // Liquid body inside glass
    const liquidBodyGeo = new THREE.CylinderGeometry(0.73, 0.72, 1.82, 40, 1, false);
    liquidBodyGeo.translate(0, 0.91, 0);
    const liquidBodyMat = new THREE.MeshPhysicalMaterial({
      color: 0xf97316,
      emissive: 0xd9480f,
      emissiveIntensity: 0.16,
      roughness: 0.14,
      metalness: 0.0,
      clearcoat: 0.85,
      clearcoatRoughness: 0.12,
    });
    const liquidBody = new THREE.Mesh(liquidBodyGeo, liquidBodyMat);
    liquidBody.position.y = -1.41;
    vesselGroup.add(liquidBody);

    // Animated GLSL wave meniscus cap on top of the liquid
    const liquidCapGeo = new THREE.CircleGeometry(0.735, 48);
    liquidCapGeo.rotateX(-Math.PI / 2);
    const rippleUniform = new THREE.Vector2(0, 0);
    const liquidCapMat = new THREE.ShaderMaterial({
      uniforms: {
        uTime: { value: 0 },
        uAgitation: { value: 1.0 },
        uRipplePos: { value: rippleUniform },
      },
      vertexShader: LIQUID_CAP_VERT,
      fragmentShader: LIQUID_CAP_FRAG,
      transparent: true,
    });
    const liquidCap = new THREE.Mesh(liquidCapGeo, liquidCapMat);
    liquidCap.position.y = -1.41;
    vesselGroup.add(liquidCap);

    // Live Liquid Orange Pour Stream (Stage 2: Press)
    const streamGeo = new THREE.CylinderGeometry(0.065, 0.11, 2.35, 24, 24);
    const streamMat = new THREE.MeshPhysicalMaterial({
      color: 0xff8914,
      emissive: 0xe8590c,
      emissiveIntensity: 0.18,
      roughness: 0.08,
      clearcoat: 1.0,
      transparent: true,
      opacity: 0,
    });
    const streamMesh = new THREE.Mesh(streamGeo, streamMat);
    streamMesh.position.set(0, 0.4, 0);
    vesselGroup.add(streamMesh);

    // Matte White Tamper-Evident Seal Cap (Stage 3: Seal)
    const capGroup = new THREE.Group();
    const capTopGeo = new THREE.CylinderGeometry(0.76, 0.78, 0.28, 40);
    const capMat = new THREE.MeshStandardMaterial({
      color: 0xfafaf8,
      roughness: 0.32,
      metalness: 0.04,
    });
    const capTop = new THREE.Mesh(capTopGeo, capMat);
    const capRingGeo = new THREE.TorusGeometry(0.77, 0.032, 12, 48);
    const capRingMat = new THREE.MeshStandardMaterial({
      color: 0x166534,
      roughness: 0.35,
    });
    const capRing = new THREE.Mesh(capRingGeo, capRingMat);
    capRing.rotation.x = Math.PI / 2;
    capRing.position.y = -0.14;
    capGroup.add(capTop, capRing);
    capGroup.position.y = 2.6;
    vesselGroup.add(capGroup);

    vesselGroup.position.set(0, -0.05, 0);
    scene.add(vesselGroup);

    // Instanced Floating Droplets (48 droplets dynamically adapting per stage)
    const DROPLET_COUNT = 48;
    const dropGeo = new THREE.SphereGeometry(0.065, 14, 12);
    const dropMat = new THREE.MeshPhysicalMaterial({
      color: 0xffffff,
      roughness: 0.08,
      metalness: 0.02,
      clearcoat: 1.0,
    });
    const droplets = new THREE.InstancedMesh(dropGeo, dropMat, DROPLET_COUNT);
    droplets.frustumCulled = false;

    const dropSeeds = Array.from({ length: DROPLET_COUNT }, (_, i) => ({
      angle: (i / DROPLET_COUNT) * Math.PI * 2,
      radius: 1.15 + ((i * 37) % 100) * 0.0085,
      heightOffset: ((i * 53) % 100) * 0.028 - 1.4,
      speed: 0.55 + ((i * 19) % 10) * 0.09,
      scale: 0.48 + ((i * 29) % 10) * 0.1,
    }));

    scene.add(droplets);

    if (!isSoftwareGl) {
      renderer.compile(scene, camera);
    }

    // Animated kinetic state
    let orangeY = 0.05;
    let orangeScale = 1.12;
    let vesselY = -3.8;
    let vesselScale = 0.72;
    let liquidFill = 0.08;
    let streamOpacity = 0;
    let washOpacity = 0;
    let capY = 2.6;
    let pointerX = 0;
    let pointerY = 0;
    let smoothPtrX = 0;
    let smoothPtrY = 0;
    let agitation = 0.65;

    let disposed = false;
    let contextLost = false;
    let frameId = 0;
    let lastTime = performance.now();
    const startTime = lastTime;

    const onPointerMove = (e: PointerEvent) => {
      const rect = mount.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) return;
      const nx = ((e.clientX - rect.left) / rect.width - 0.5) * 2;
      const ny = ((e.clientY - rect.top) / rect.height - 0.5) * 2;
      pointerX = THREE.MathUtils.clamp(nx, -1, 1);
      pointerY = THREE.MathUtils.clamp(ny, -1, 1);
      agitation = Math.min(2.1, agitation + 0.14);
    };

    const onPointerLeave = () => {
      pointerX = 0;
      pointerY = 0;
    };

    const onResize = () => {
      const w = mount.clientWidth || 640;
      const h = mount.clientHeight || 440;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };

    const onContextLost = (e: Event) => {
      e.preventDefault();
      contextLost = true;
    };

    const onContextRestored = () => {
      contextLost = false;
    };

    mount.addEventListener('pointermove', onPointerMove, { passive: true });
    mount.addEventListener('pointerleave', onPointerLeave, { passive: true });
    window.addEventListener('resize', onResize, { passive: true });
    renderer.domElement.addEventListener('webglcontextlost', onContextLost);
    renderer.domElement.addEventListener('webglcontextrestored', onContextRestored);

    const afterDraw = (cb: () => void) => {
      const gl = renderer.getContext() as WebGL2RenderingContext;
      if (gl && typeof gl.fenceSync === 'function') {
        const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
        gl.flush();
        const poll = () => {
          if (disposed) return;
          const state = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
          if (state === gl.UNSIGNALED) {
            frameId = window.setTimeout(poll, 5);
          } else {
            if (sync) gl.deleteSync(sync);
            frameId = window.setTimeout(cb, 80);
          }
        };
        frameId = window.setTimeout(poll, 5);
      } else {
        frameId = window.setTimeout(cb, 80);
      }
    };

    const tick = () => {
      if (disposed || contextLost) return;

      const now = performance.now();
      const delta = Math.min((now - lastTime) * 0.001, 0.05);
      lastTime = now;
      const elapsed = reducedMotion ? 0 : (now - startTime) * 0.001;
      const stage = stageRef.current;

      // Target choreography per visual stage
      const targetOrangeY = stage === 0 ? 0.05 : stage === 1 ? 0.08 : stage === 2 ? 1.38 : 3.9;
      const targetOrangeScale = stage === 0 ? 1.16 : stage === 1 ? 1.08 : stage === 2 ? 0.68 : 0.01;
      const targetVesselY = stage < 2 ? -4.2 : stage === 2 ? -0.25 : 0.1;
      const targetVesselScale = stage < 2 ? 0.68 : stage === 2 ? 0.96 : 1.05;
      const targetFill = stage < 2 ? 0.06 : stage === 2 ? 0.72 + Math.sin(elapsed * 1.4) * 0.08 : 0.94;
      const targetStream = stage === 2 ? 0.94 : 0;
      const targetWash = stage === 1 ? 0.72 : 0;
      const targetCapY = stage === 3 ? 0.74 : 2.9;

      const k = 5.5;
      orangeY = THREE.MathUtils.damp(orangeY, targetOrangeY, k, delta);
      orangeScale = THREE.MathUtils.damp(orangeScale, targetOrangeScale, k, delta);
      vesselY = THREE.MathUtils.damp(vesselY, targetVesselY, k, delta);
      vesselScale = THREE.MathUtils.damp(vesselScale, targetVesselScale, k, delta);
      liquidFill = THREE.MathUtils.damp(liquidFill, targetFill, 4.2, delta);
      streamOpacity = THREE.MathUtils.damp(streamOpacity, targetStream, 6.5, delta);
      washOpacity = THREE.MathUtils.damp(washOpacity, targetWash, 6.0, delta);
      capY = THREE.MathUtils.damp(capY, targetCapY, 5.2, delta);

      smoothPtrX = THREE.MathUtils.damp(smoothPtrX, pointerX, 5.0, delta);
      smoothPtrY = THREE.MathUtils.damp(smoothPtrY, pointerY, 5.0, delta);
      const baseAgitation = stage === 2 ? 1.45 : stage === 3 ? 0.42 : 0.75;
      agitation = THREE.MathUtils.damp(agitation, baseAgitation, 2.5, delta);

      // Update camera gently with interactive pointer parallax
      camera.position.x = smoothPtrX * 0.85;
      camera.position.y = 0.65 - smoothPtrY * 0.48;
      camera.lookAt(0, -0.05, 0);

      // Animate Composite Orange
      orangeGroup.position.set(0, orangeY + Math.sin(elapsed * 1.7) * 0.06, 0);
      orangeGroup.scale.setScalar(Math.max(0.001, orangeScale));
      orangeGroup.rotation.y = elapsed * (stage === 1 ? 1.15 : 0.45) + smoothPtrX * 0.5;
      orangeGroup.rotation.z = Math.sin(elapsed * 1.1) * 0.08;
      orangeGroup.visible = orangeScale > 0.02;

      // Animate Wash Rings (Stage 1)
      washRingMat.opacity = washOpacity;
      washGroup.visible = washOpacity > 0.01;
      washGroup.position.y = orangeGroup.position.y;
      washRing1.rotation.z = elapsed * 1.6;
      washRing2.rotation.y = -elapsed * 1.25;

      // Animate Crystal Vessel + Liquid Surface + Stream + Seal Cap
      vesselGroup.position.y = vesselY;
      vesselGroup.scale.setScalar(vesselScale);
      vesselGroup.rotation.y = elapsed * (stage === 3 ? 0.4 : 0.16) + smoothPtrX * 0.35;
      vesselGroup.visible = vesselY > -3.95;

      liquidBody.scale.y = Math.max(0.02, liquidFill);
      liquidCap.position.y = -1.41 + 1.82 * Math.max(0.02, liquidFill);
      liquidCapMat.uniforms.uTime.value = elapsed;
      liquidCapMat.uniforms.uAgitation.value = agitation;
      rippleUniform.set(smoothPtrX, smoothPtrY);

      streamMat.opacity = streamOpacity;
      streamMesh.visible = streamOpacity > 0.02;
      const streamPulse = 1 + Math.sin(elapsed * 9.0) * 0.08;
      streamMesh.scale.set(streamPulse, 1, streamPulse);

      capGroup.position.y = capY;
      capGroup.visible = capY < 2.5;

      // Update Instanced Droplets smoothly per stage
      const targetColor =
        stage === 0
          ? _goldDustColor
          : stage === 1
          ? _waterDropColor
          : stage === 2
          ? _citrusDropColor
          : _condensationColor;

      for (let i = 0; i < DROPLET_COUNT; i++) {
        const s = dropSeeds[i];
        const a = s.angle + elapsed * s.speed * (stage === 1 ? 1.55 : stage === 2 ? 1.2 : 0.45);
        let x = 0;
        let y = 0;
        let z = 0;
        let sc = s.scale;

        if (stage === 0) {
          x = Math.cos(a) * (s.radius + 0.35);
          z = Math.sin(a) * (s.radius + 0.35);
          y = s.heightOffset + Math.sin(elapsed * s.speed + i) * 0.25;
          sc *= 0.62;
        } else if (stage === 1) {
          // Swirl ozone water beads up around the orange
          const swirlY = ((s.heightOffset + elapsed * 1.15 + 1.5) % 2.9) - 1.45;
          const r = 1.18 + Math.sin(swirlY * 2.2) * 0.18;
          x = Math.cos(a * 1.2) * r;
          z = Math.sin(a * 1.2) * r;
          y = swirlY;
          sc *= 0.92;
        } else if (stage === 2) {
          // Liquid orange splash droplets arcing outward and cascading down
          const fall = ((elapsed * 1.65 * s.speed + i * 0.23) % 1.0);
          const arcR = 0.22 + fall * 1.35;
          x = Math.cos(a) * arcR;
          z = Math.sin(a) * arcR;
          y = 1.25 - fall * fall * 2.65 + Math.sin(fall * Math.PI) * 0.55;
          sc *= 1.1 * (1 - fall * 0.4);
        } else {
          // Calm chilled condensation beads hovering around the sealed vessel
          x = Math.cos(a * 0.6) * (0.94 + (i % 3) * 0.08);
          z = Math.sin(a * 0.6) * (0.94 + (i % 3) * 0.08);
          y = -1.15 + ((i * 17) % 100) * 0.017 + Math.sin(elapsed * 0.9 + i) * 0.03;
          sc *= 0.52;
        }

        _dummy.position.set(x, y, z);
        _dummy.scale.setScalar(sc);
        _dummy.updateMatrix();
        droplets.setMatrixAt(i, _dummy.matrix);

        _tmpColor.copy(targetColor).offsetHSL(0, 0, ((i % 5) - 2) * 0.025);
        droplets.setColorAt(i, _tmpColor);
      }
      droplets.instanceMatrix.needsUpdate = true;
      if (droplets.instanceColor) droplets.instanceColor.needsUpdate = true;

      renderer.render(scene, camera);

      if (reducedMotion) return;

      if (isSoftwareGl) {
        afterDraw(tick);
      } else {
        frameId = window.requestAnimationFrame(tick);
      }
    };

    tick();

    return () => {
      disposed = true;
      window.cancelAnimationFrame(frameId);
      window.clearTimeout(frameId);
      mount.removeEventListener('pointermove', onPointerMove);
      mount.removeEventListener('pointerleave', onPointerLeave);
      window.removeEventListener('resize', onResize);
      renderer.domElement.removeEventListener('webglcontextlost', onContextLost);
      renderer.domElement.removeEventListener('webglcontextrestored', onContextRestored);

      peelGeo.dispose();
      peelMat.dispose();
      albedo.dispose();
      bump.dispose();
      calyxGeo.dispose();
      calyxMat.dispose();
      stemGeo.dispose();
      stemMat.dispose();
      leafGeo.dispose();
      leafMat.dispose();
      ringGeo1.dispose();
      ringGeo2.dispose();
      washRingMat.dispose();
      glassGeo.dispose();
      glassMat.dispose();
      liquidBodyGeo.dispose();
      liquidBodyMat.dispose();
      liquidCapGeo.dispose();
      liquidCapMat.dispose();
      streamGeo.dispose();
      streamMat.dispose();
      capTopGeo.dispose();
      capMat.dispose();
      capRingGeo.dispose();
      capRingMat.dispose();
      dropGeo.dispose();
      dropMat.dispose();
      contactShadowGeo.dispose();
      contactShadowMat.dispose();
      shadowTex.dispose();
      envTex.dispose();
      renderer.dispose();

      if (renderer.domElement.parentNode === mount) {
        mount.removeChild(renderer.domElement);
      }
    };
  }, []);

  if (webglError) {
    return (
      <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-[#FFF6EB] via-[#F5F5F7] to-[#EDF7F0] p-8 text-center">
        <p className="text-sm font-medium text-[#66706A]">Interactive 3D Liquid Preview</p>
      </div>
    );
  }

  return (
    <div
      ref={mountRef}
      aria-label="Interactive 3D liquid orange extraction visualization"
      className="h-full w-full cursor-grab active:cursor-grabbing"
    />
  );
}
