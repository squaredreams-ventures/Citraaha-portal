import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';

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

const VERTEX_SHADER = `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = vec4(position.xy, 0.0, 1.0);
  }
`;

const FRAGMENT_SHADER = `
  precision highp float;

  uniform float uTime;
  uniform float uScroll;
  uniform vec2 uPointer;
  uniform vec2 uPointerVel;
  uniform vec2 uResolution;

  varying vec2 vUv;

  vec3 mod289(vec3 x) { return x - floor(x * (1.0 / 289.0)) * 289.0; }
  vec2 mod289(vec2 x) { return x - floor(x * (1.0 / 289.0)) * 289.0; }
  vec3 permute(vec3 x) { return mod289(((x * 34.0) + 1.0) * x); }

  float snoise(vec2 v) {
    const vec4 C = vec4(0.211324865405187, 0.366025403784439,
                       -0.577350269189626, 0.024390243902439);
    vec2 i  = floor(v + dot(v, C.yy));
    vec2 x0 = v - i + dot(i, C.xx);
    vec2 i1 = (x0.x > x0.y) ? vec2(1.0, 0.0) : vec2(0.0, 1.0);
    vec4 x12 = x0.xyxy + C.xxzz;
    x12.xy -= i1;
    i = mod289(i);
    vec3 p = permute(permute(i.y + vec3(0.0, i1.y, 1.0)) + i.x + vec3(0.0, i1.x, 1.0));
    vec3 m = max(0.5 - vec3(dot(x0, x0), dot(x12.xy, x12.xy), dot(x12.zw, x12.zw)), 0.0);
    m = m * m;
    m = m * m;
    vec3 x = 2.0 * fract(p * C.www) - 1.0;
    vec3 h = abs(x) - 0.5;
    vec3 ox = floor(x + 0.5);
    vec3 a0 = x - ox;
    m *= 1.79284291400159 - 0.85373472095314 * (a0 * a0 + h * h);
    vec3 g;
    g.x = a0.x * x0.x + h.x * x0.y;
    g.yz = a0.yz * x12.xz + h.yz * x12.yw;
    return 130.0 * dot(m, g);
  }

  void main() {
    vec2 uv = vUv;
    float aspect = uResolution.x / max(uResolution.y, 1.0);
    vec2 p = vec2((uv.x - 0.5) * aspect, uv.y - 0.5);

    // Interactive pointer ripple distortion
    vec2 mouseP = vec2((uPointer.x - 0.5) * aspect, (1.0 - uPointer.y - 0.5));
    float dist = length(p - mouseP);
    float velMag = clamp(length(uPointerVel) * 14.0, 0.0, 1.0);
    float ripple = sin(dist * 18.0 - uTime * 4.2) * exp(-dist * 3.8) * (0.045 + velMag * 0.075);

    // Scroll-linked parallax liquid coordinates
    vec2 flowUv = p * 1.45;
    flowUv.y -= uScroll * 0.42;
    flowUv += (p - mouseP) * ripple;

    float t = uTime * 0.24;
    float n1 = snoise(flowUv + vec2(t * 0.6, -t * 0.4));
    float n2 = snoise(flowUv * 1.9 + vec2(n1 * 0.75 - t * 0.3, n1 * 0.65 + t * 0.35));
    float caustic = smoothstep(0.08, 0.82, n2 * 0.5 + 0.5);

    // Soft liquid orange-gold ribbons & delicate botanical mist on crisp Apple white
    vec3 whiteCanvas = vec3(1.0, 1.0, 1.0);
    vec3 citrusGlow = vec3(1.0, 0.90, 0.78);
    vec3 citrusDeep = vec3(0.98, 0.60, 0.20);
    vec3 leafWash = vec3(0.89, 0.96, 0.91);

    // Sculpted liquid blobs drifting gently with scroll & pointer
    vec2 blob1 = vec2(0.42 * aspect + sin(t * 0.8) * 0.12 - (uPointer.x - 0.5) * 0.16, 0.34 - mod(uScroll * 0.25, 1.2) + 0.12);
    vec2 blob2 = vec2(-0.44 * aspect + cos(t * 0.7) * 0.12 + (uPointer.x - 0.5) * 0.14, -0.22 + sin(uScroll * 1.4) * 0.18);
    vec2 blob3 = vec2(0.08 * aspect + sin(t * 0.5) * 0.16, -0.45 + cos(uScroll * 1.2) * 0.16);

    float m1 = smoothstep(0.75, 0.0, length(p - blob1) + n1 * 0.16);
    float m2 = smoothstep(0.82, 0.0, length(p - blob2) + n2 * 0.16);
    float m3 = smoothstep(0.68, 0.0, length(p - blob3) - n1 * 0.14);

    vec3 col = whiteCanvas;
    col = mix(col, citrusGlow, m1 * 0.65);
    col = mix(col, citrusDeep, m1 * caustic * 0.24);
    col = mix(col, leafWash, m2 * 0.62);
    col = mix(col, citrusGlow, m3 * 0.48);

    // Subtle specular liquid sheen near interactive cursor ripple
    float sheen = exp(-dist * 4.6) * (0.12 + velMag * 0.16) * (0.65 + 0.35 * sin(dist * 24.0 - uTime * 5.0));
    col = mix(col, vec3(1.0, 0.84, 0.62), clamp(sheen, 0.0, 0.26));

    // Delicate glossy refraction crest lines
    float crest = smoothstep(0.76, 0.92, abs(n1 + n2) * 0.5) * (m1 + m3 * 0.6);
    col = mix(col, vec3(1.0, 0.97, 0.92), clamp(crest * 0.35, 0.0, 0.35));

    gl_FragColor = vec4(col, 1.0);
  }
`;

export function WebGLLiquidBackdrop() {
  const mountRef = useRef<HTMLDivElement>(null);
  const [fallback, setFallback] = useState(false);

  useEffect(() => {
    const mount = mountRef.current;
    if (!mount) return;

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const isSoftwareGl = detectSoftwareGl();

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: false,
        alpha: false,
        powerPreference: 'high-performance',
      });
    } catch {
      setFallback(true);
      return;
    }

    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.setPixelRatio(isSoftwareGl ? 0.75 : Math.min(window.devicePixelRatio, 1.5));
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';
    renderer.domElement.style.display = 'block';
    mount.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);

    const pointerUniform = new THREE.Vector2(0.5, 0.5);
    const pointerVelUniform = new THREE.Vector2(0, 0);
    const resolutionUniform = new THREE.Vector2(window.innerWidth, window.innerHeight);

    const material = new THREE.ShaderMaterial({
      uniforms: {
        uTime: { value: 0 },
        uScroll: { value: 0 },
        uPointer: { value: pointerUniform },
        uPointerVel: { value: pointerVelUniform },
        uResolution: { value: resolutionUniform },
      },
      vertexShader: VERTEX_SHADER,
      fragmentShader: FRAGMENT_SHADER,
      depthWrite: false,
      depthTest: false,
    });

    const geometry = new THREE.PlaneGeometry(2, 2);
    const quad = new THREE.Mesh(geometry, material);
    scene.add(quad);

    if (!isSoftwareGl) {
      renderer.compile(scene, camera);
    }

    let targetPointerX = 0.5;
    let targetPointerY = 0.5;
    let prevPointerX = 0.5;
    let prevPointerY = 0.5;
    let targetScroll = 0;
    let currentScroll = 0;
    let disposed = false;
    let frameId = 0;
    let contextLost = false;
    const startTime = performance.now();

    const onPointerMove = (e: PointerEvent) => {
      targetPointerX = e.clientX / Math.max(window.innerWidth, 1);
      targetPointerY = e.clientY / Math.max(window.innerHeight, 1);
    };

    const onScroll = () => {
      const maxScroll = Math.max(document.documentElement.scrollHeight - window.innerHeight, 1);
      targetScroll = window.scrollY / maxScroll;
    };

    const onResize = () => {
      const w = window.innerWidth;
      const h = window.innerHeight;
      renderer.setSize(w, h);
      resolutionUniform.set(w, h);
    };

    const onContextLost = (e: Event) => {
      e.preventDefault();
      contextLost = true;
    };

    const onContextRestored = () => {
      contextLost = false;
    };

    renderer.domElement.addEventListener('webglcontextlost', onContextLost);
    renderer.domElement.addEventListener('webglcontextrestored', onContextRestored);
    window.addEventListener('pointermove', onPointerMove, { passive: true });
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onResize, { passive: true });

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

    const renderFrame = () => {
      if (disposed || contextLost) return;

      const elapsed = (performance.now() - startTime) * 0.001;
      material.uniforms.uTime.value = reducedMotion ? 0 : elapsed;

      currentScroll += (targetScroll - currentScroll) * 0.08;
      material.uniforms.uScroll.value = currentScroll;

      pointerUniform.x += (targetPointerX - pointerUniform.x) * 0.08;
      pointerUniform.y += (targetPointerY - pointerUniform.y) * 0.08;

      pointerVelUniform.x = pointerUniform.x - prevPointerX;
      pointerVelUniform.y = pointerUniform.y - prevPointerY;
      prevPointerX = pointerUniform.x;
      prevPointerY = pointerUniform.y;

      renderer.render(scene, camera);

      if (reducedMotion) return;

      if (isSoftwareGl) {
        afterDraw(renderFrame);
      } else {
        frameId = window.requestAnimationFrame(renderFrame);
      }
    };

    onScroll();
    renderFrame();

    return () => {
      disposed = true;
      window.cancelAnimationFrame(frameId);
      window.clearTimeout(frameId);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onResize);
      renderer.domElement.removeEventListener('webglcontextlost', onContextLost);
      renderer.domElement.removeEventListener('webglcontextrestored', onContextRestored);
      geometry.dispose();
      material.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === mount) {
        mount.removeChild(renderer.domElement);
      }
    };
  }, []);

  if (fallback) {
    return (
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 -z-10 bg-gradient-to-br from-white via-[#FFF9F2] to-[#F3FAF5]"
      />
    );
  }

  return (
    <div
      ref={mountRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 -z-10 overflow-hidden"
    />
  );
}
