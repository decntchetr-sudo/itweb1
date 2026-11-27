import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { buildScrollyScene } from '../three/proceduralAssets';

interface ThreeScrollyCanvasProps {
  scrollProgressRef: React.MutableRefObject<number>;
}

interface CameraKeyframe {
  t: number;
  pos: THREE.Vector3;
  look: THREE.Vector3;
  fov: number;
  fogColor: THREE.Color;
  accentLightColor: THREE.Color;
  accentLightPos: THREE.Vector3;
}

const KEYFRAMES: CameraKeyframe[] = [
  // Ch 1 (0% - 20%): Chaos Without IT
  {
    t: 0.0,
    pos: new THREE.Vector3(-2.6, 1.9, 8.6),
    look: new THREE.Vector3(-0.6, 0.1, 0),
    fov: 52,
    fogColor: new THREE.Color('#09050B'),
    accentLightColor: new THREE.Color('#EF4444'),
    accentLightPos: new THREE.Vector3(2, 4, 4),
  },
  {
    t: 0.18,
    pos: new THREE.Vector3(2.2, 2.5, 5.2),
    look: new THREE.Vector3(0.4, 0.2, -1.5),
    fov: 54,
    fogColor: new THREE.Color('#0B060D'),
    accentLightColor: new THREE.Color('#EF4444'),
    accentLightPos: new THREE.Vector3(5, 3, -4),
  },
  // Ch 2 (20% - 40%): Agency Overhead Trap
  {
    t: 0.3,
    pos: new THREE.Vector3(7.2, 3.6, -7.2),
    look: new THREE.Vector3(12.2, 2.6, -18),
    fov: 50,
    fogColor: new THREE.Color('#0A0710'),
    accentLightColor: new THREE.Color('#EF4444'),
    accentLightPos: new THREE.Vector3(10, 6, -12),
  },
  {
    t: 0.4,
    pos: new THREE.Vector3(3.5, 2.4, -22.5),
    look: new THREE.Vector3(1.5, 1.8, -33.5),
    fov: 54,
    fogColor: new THREE.Color('#050A14'),
    accentLightColor: new THREE.Color('#00F0FF'),
    accentLightPos: new THREE.Vector3(0, 4, -32),
  },
  // Ch 3 (40% - 60%): Portal Fly-Through into Virtual IT Core
  {
    t: 0.46,
    pos: new THREE.Vector3(0.0, 1.8, -31.0),
    look: new THREE.Vector3(0.4, 1.5, -45.0),
    fov: 62,
    fogColor: new THREE.Color('#040A18'),
    accentLightColor: new THREE.Color('#00F0FF'),
    accentLightPos: new THREE.Vector3(0, 5, -42),
  },
  {
    t: 0.54,
    pos: new THREE.Vector3(-4.2, 4.1, -38.8),
    look: new THREE.Vector3(-0.6, 1.1, -48.0),
    fov: 50,
    fogColor: new THREE.Color('#040B18'),
    accentLightColor: new THREE.Color('#00F0FF'),
    accentLightPos: new THREE.Vector3(2, 6, -46),
  },
  // Ch 4 (60% - 80%): 90% Cost Revolution — Emerald & Cyan Harmony Shields
  {
    t: 0.7,
    pos: new THREE.Vector3(-15.8, 2.5, -58.2),
    look: new THREE.Vector3(-12.2, 1.2, -68.0),
    fov: 48,
    fogColor: new THREE.Color('#040D14'),
    accentLightColor: new THREE.Color('#10B981'),
    accentLightPos: new THREE.Vector3(-10, 5, -64),
  },
  // Ch 5 (80% - 100%): Virtual IT Command Center Dome
  {
    t: 0.88,
    pos: new THREE.Vector3(-6.2, 5.4, -75.5),
    look: new THREE.Vector3(-0.8, 1.8, -90.0),
    fov: 52,
    fogColor: new THREE.Color('#040916'),
    accentLightColor: new THREE.Color('#00F0FF'),
    accentLightPos: new THREE.Vector3(2, 8, -86),
  },
  {
    t: 1.0,
    pos: new THREE.Vector3(-4.8, 4.6, -77.5),
    look: new THREE.Vector3(-0.6, 1.6, -90.0),
    fov: 50,
    fogColor: new THREE.Color('#040916'),
    accentLightColor: new THREE.Color('#10B981'),
    accentLightPos: new THREE.Vector3(2, 8, -86),
  },
];

// Pre-allocated math helpers (Zero GC in render loop)
const _camPosTarget = new THREE.Vector3();
const _lookTarget = new THREE.Vector3();
const _smoothedLook = new THREE.Vector3(-0.6, 0.1, 0);
const _fogTarget = new THREE.Color('#050811');
const _lightColorTarget = new THREE.Color('#EF4444');
const _lightPosTarget = new THREE.Vector3(2, 4, 4);
const _dummy = new THREE.Object3D();
const _packetPos = new THREE.Vector3();

function sampleKeyframes(progress: number) {
  const t = THREE.MathUtils.clamp(progress, 0, 1);
  let i = 0;
  while (i < KEYFRAMES.length - 2 && t > KEYFRAMES[i + 1].t) {
    i++;
  }
  const a = KEYFRAMES[i];
  const b = KEYFRAMES[i + 1];
  const span = Math.max(0.0001, b.t - a.t);
  const alpha = THREE.MathUtils.smoothstep((t - a.t) / span, 0, 1);

  _camPosTarget.lerpVectors(a.pos, b.pos, alpha);
  _lookTarget.lerpVectors(a.look, b.look, alpha);
  _fogTarget.copy(a.fogColor).lerp(b.fogColor, alpha);
  _lightColorTarget.copy(a.accentLightColor).lerp(b.accentLightColor, alpha);
  _lightPosTarget.lerpVectors(a.accentLightPos, b.accentLightPos, alpha);
  const fov = THREE.MathUtils.lerp(a.fov, b.fov, alpha);

  return fov;
}

export const ThreeScrollyCanvas: React.FC<ThreeScrollyCanvasProps> = ({
  scrollProgressRef,
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const [webglUnavailable, setWebglUnavailable] = useState(false);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const prefersReducedMotion = window.matchMedia(
      '(prefers-reduced-motion: reduce)'
    ).matches;

    // Software WebGL guard
    let isSoftwareGl = false;
    try {
      const probeCanvas = document.createElement('canvas');
      const gl = probeCanvas.getContext('webgl2');
      if (!gl) {
        isSoftwareGl = true;
      } else {
        const ext = gl.getExtension('WEBGL_debug_renderer_info');
        const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
        const gpu = String(gl.getParameter(param));
        gl.getExtension('WEBGL_lose_context')?.loseContext();
        isSoftwareGl = /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
      }
    } catch {
      isSoftwareGl = true;
    }

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: !isSoftwareGl,
        powerPreference: 'high-performance',
      });
    } catch {
      setWebglUnavailable(true);
      return;
    }

    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.15;
    renderer.setPixelRatio(
      isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2)
    );
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.shadowMap.enabled = !isSoftwareGl;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    scene.background = new THREE.Color('#050811');
    scene.fog = new THREE.FogExp2('#050811', 0.024);

    // Mandatory Studio Environment Reflection
    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    const roomEnv = new RoomEnvironment();
    const envTarget = pmremGenerator.fromScene(roomEnv, 0.04);
    scene.environment = envTarget.texture;
    roomEnv.dispose();
    pmremGenerator.dispose();

    const camera = new THREE.PerspectiveCamera(
      52,
      window.innerWidth / window.innerHeight,
      0.1,
      180
    );
    camera.position.copy(KEYFRAMES[0].pos);
    camera.lookAt(_smoothedLook);

    // Balanced 3-point lighting + dynamic chapter accent light
    const hemiLight = new THREE.HemisphereLight(0x38bdf8, 0x050811, 0.75);
    scene.add(hemiLight);

    const keyLight = new THREE.DirectionalLight(0xe2e8f0, 1.35);
    keyLight.position.set(12, 18, 14);
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(0x00f0ff, 0.9);
    rimLight.position.set(-14, 10, -20);
    scene.add(rimLight);

    const accentPoint = new THREE.PointLight(0xef4444, 18, 42, 1.4);
    accentPoint.position.set(2, 4, 4);
    scene.add(accentPoint);

    const maxAniso = renderer.capabilities.getMaxAnisotropy();
    const zones = buildScrollyScene(isSoftwareGl, maxAniso);
    scene.add(zones.root);

    if (!isSoftwareGl) {
      renderer.compile(scene, camera);
    }

    // Subtle pointer parallax
    const pointer = { x: 0, y: 0, targetX: 0, targetY: 0 };
    const onPointerMove = (e: PointerEvent) => {
      pointer.targetX = (e.clientX / window.innerWidth - 0.5) * 2;
      pointer.targetY = (e.clientY / window.innerHeight - 0.5) * 2;
    };
    window.addEventListener('pointermove', onPointerMove, { passive: true });

    const onResize = () => {
      const w = window.innerWidth;
      const h = window.innerHeight;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
      renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
    };
    window.addEventListener('resize', onResize);

    const onContextLost = (e: Event) => {
      e.preventDefault();
      setWebglUnavailable(true);
    };
    const onContextRestored = () => {
      setWebglUnavailable(false);
    };
    renderer.domElement.addEventListener('webglcontextlost', onContextLost);
    renderer.domElement.addEventListener('webglcontextrestored', onContextRestored);

    let frameId = 0;
    let disposed = false;
    let lastTime = performance.now();
    let elapsed = 0;

    function afterDraw(cb: () => void) {
      const gl = renderer.getContext() as WebGL2RenderingContext;
      const sync = gl.fenceSync ? gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0) : null;
      gl.flush();
      if (!sync) {
        frameId = window.setTimeout(cb, 80);
        return;
      }
      const poll = () => {
        if (disposed) return;
        const state = gl.getSyncParameter(sync, gl.SYNC_STATUS);
        if (state === gl.UNSIGNALED) {
          frameId = window.setTimeout(poll, 5);
        } else {
          gl.deleteSync(sync);
          frameId = window.setTimeout(cb, 80);
        }
      };
      frameId = window.setTimeout(poll, 5);
    }

    const tick = () => {
      if (disposed) return;
      const now = performance.now();
      const delta = Math.min((now - lastTime) / 1000, 0.08);
      lastTime = now;
      if (!prefersReducedMotion) {
        elapsed += delta;
      }

      const progress = scrollProgressRef.current;
      const targetFov = sampleKeyframes(progress);
      const isDesktop = window.innerWidth >= 1024;

      // Pointer parallax damping
      pointer.x = THREE.MathUtils.damp(pointer.x, pointer.targetX, 4.5, delta);
      pointer.y = THREE.MathUtils.damp(pointer.y, pointer.targetY, 4.5, delta);
      const parallaxScale = prefersReducedMotion ? 0 : 0.45;

      // Desktop framing shifts camera lookAt slightly left so the 3D subject stays clear on the right
      const desktopOffsetX = isDesktop ? -1.15 : 0.0;
      const mobileOffsetY = isDesktop ? 0.0 : -0.65;

      _camPosTarget.x += pointer.x * parallaxScale;
      _camPosTarget.y -= pointer.y * parallaxScale * 0.6;
      _lookTarget.x += desktopOffsetX;
      _lookTarget.y += mobileOffsetY;

      // Smooth exponential camera damping
      camera.position.x = THREE.MathUtils.damp(camera.position.x, _camPosTarget.x, 5.5, delta);
      camera.position.y = THREE.MathUtils.damp(camera.position.y, _camPosTarget.y, 5.5, delta);
      camera.position.z = THREE.MathUtils.damp(camera.position.z, _camPosTarget.z, 5.5, delta);

      _smoothedLook.x = THREE.MathUtils.damp(_smoothedLook.x, _lookTarget.x, 5.5, delta);
      _smoothedLook.y = THREE.MathUtils.damp(_smoothedLook.y, _lookTarget.y, 5.5, delta);
      _smoothedLook.z = THREE.MathUtils.damp(_smoothedLook.z, _lookTarget.z, 5.5, delta);
      camera.lookAt(_smoothedLook);

      if (Math.abs(camera.fov - targetFov) > 0.05) {
        camera.fov = THREE.MathUtils.damp(camera.fov, targetFov, 5.5, delta);
        camera.updateProjectionMatrix();
      }

      // Fog & accent light transitions
      if (scene.fog instanceof THREE.FogExp2) {
        scene.fog.color.lerp(_fogTarget, 1 - Math.exp(-5 * delta));
        if (scene.background instanceof THREE.Color) {
          scene.background.copy(scene.fog.color);
        }
      }
      accentPoint.color.lerp(_lightColorTarget, 1 - Math.exp(-5 * delta));
      accentPoint.position.lerp(_lightPosTarget, 1 - Math.exp(-5 * delta));

      // --- Animate Chapter 1: Chaos Without IT ---
      zones.chaosNodes.forEach((node, idx) => {
        const wobble = Math.sin(elapsed * (1.8 + idx * 0.5) + idx * 2.1);
        node.position.y += wobble * 0.0018;
        node.rotation.z += Math.sin(elapsed * 2.3 + idx) * 0.0025;
      });
      zones.chaosAlertStrips.forEach((mat, idx) => {
        const flicker = Math.sin(elapsed * 11 + idx * 3.7) * Math.cos(elapsed * 5.2 + idx);
        mat.emissiveIntensity = flicker > 0.25 ? 2.8 : 0.45;
      });
      const shardCount = zones.chaosShards.count;
      for (let i = 0; i < shardCount; i++) {
        const baseAngle = zones.chaosShardSeeds[i * 4];
        const radius = zones.chaosShardSeeds[i * 4 + 1];
        const baseY = zones.chaosShardSeeds[i * 4 + 2];
        const s = zones.chaosShardSeeds[i * 4 + 3];
        const a = baseAngle + elapsed * (0.22 + (i % 4) * 0.07);
        _dummy.position.set(
          Math.cos(a) * radius,
          baseY + Math.sin(elapsed * 1.4 + i) * 0.28,
          Math.sin(a) * radius
        );
        _dummy.rotation.set(elapsed * 0.9 + i, elapsed * 0.6 + i, 0);
        _dummy.scale.setScalar(s);
        _dummy.updateMatrix();
        zones.chaosShards.setMatrixAt(i, _dummy.matrix);
      }
      zones.chaosShards.instanceMatrix.needsUpdate = true;
      zones.chaosParticles.rotation.y = elapsed * 0.14;

      // --- Animate Chapter 2: Overhead Tower & Cost Rings ---
      zones.costRingSatellites.forEach((pivot, idx) => {
        pivot.rotation.y = elapsed * (idx % 2 === 0 ? 0.55 : -0.42);
      });

      // --- Animate Chapter 3: Portal & Virtual IT Core ---
      zones.portalChevronRing.rotation.z = elapsed * 0.65;
      zones.portalInnerRing.rotation.z = -elapsed * 0.35;
      zones.coreCrystal.rotation.y = elapsed * 0.7;
      zones.coreCrystal.position.y = 1.9 + Math.sin(elapsed * 2.2) * 0.12;
      zones.coreGimbals[0].rotation.x = elapsed * 0.85;
      zones.coreGimbals[0].rotation.y = elapsed * 0.45;
      zones.coreGimbals[1].rotation.y = -elapsed * 0.65;
      zones.coreGimbals[1].rotation.z = elapsed * 0.35;

      zones.pulsePackets.forEach((packet, idx) => {
        const u = (elapsed * 0.45 + idx * 0.17) % 1;
        zones.packetCurves[idx].getPointAt(u, _packetPos);
        packet.position.copy(_packetPos);
      });

      // --- Animate Chapter 4: 90% Cost Revolution Harmony Shields ---
      zones.shieldsGroup.rotation.y = elapsed * 0.28;
      zones.shieldPlates.forEach((plate, idx) => {
        plate.position.y = Math.sin(elapsed * 1.6 + idx * 1.5) * 0.32;
        plate.lookAt(0, 0, 0);
      });
      zones.shieldRings[0].rotation.z = elapsed * 0.5;
      zones.shieldRings[1].rotation.z = -elapsed * 0.38;

      const orbCount = zones.harmonyOrbs.count;
      for (let i = 0; i < orbCount; i++) {
        const a = (i / orbCount) * Math.PI * 2 + elapsed * 0.45;
        const r = 3.55 + Math.sin(elapsed * 1.8 + i * 0.6) * 0.25;
        _dummy.position.set(
          Math.cos(a) * r,
          Math.sin(elapsed * 1.5 + i * 0.8) * 1.15,
          Math.sin(a) * r
        );
        _dummy.rotation.set(0, 0, 0);
        _dummy.scale.setScalar(0.85 + Math.sin(elapsed * 2 + i) * 0.2);
        _dummy.updateMatrix();
        zones.harmonyOrbs.setMatrixAt(i, _dummy.matrix);
      }
      zones.harmonyOrbs.instanceMatrix.needsUpdate = true;

      // --- Animate Chapter 5: Command Center Dome ---
      zones.domeWireframe.rotation.y = elapsed * 0.08;
      zones.domeShell.rotation.y = elapsed * 0.08;
      zones.hubRings.forEach((ring, idx) => {
        ring.rotation.z = elapsed * (idx % 2 === 0 ? 0.5 : -0.4);
      });
      zones.defenseSatellites.forEach((sat, idx) => {
        sat.rotation.y = elapsed * (0.45 + idx * 0.12);
      });

      zones.ambientStars.rotation.z = elapsed * 0.012;

      renderer.render(scene, camera);

      if (isSoftwareGl) afterDraw(tick);
      else frameId = requestAnimationFrame(tick);
    };

    tick();

    return () => {
      disposed = true;
      cancelAnimationFrame(frameId);
      clearTimeout(frameId);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('resize', onResize);
      renderer.domElement.removeEventListener('webglcontextlost', onContextLost);
      renderer.domElement.removeEventListener('webglcontextrestored', onContextRestored);

      zones.disposables.geometries.forEach((g) => g.dispose());
      zones.disposables.materials.forEach((m) => m.dispose());
      zones.disposables.textures.forEach((t) => t.dispose());
      envTarget.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, [scrollProgressRef]);

  return (
    <div className="fixed inset-0 z-0 overflow-hidden bg-[#050811]">
      <div ref={containerRef} className="w-full h-full" aria-hidden="true" />
      {webglUnavailable && (
        <div
          className="absolute inset-0 pointer-events-none"
          style={{
            background:
              'radial-gradient(circle at 72% 42%, rgba(0,240,255,0.16), transparent 45%), radial-gradient(circle at 25% 75%, rgba(16,185,129,0.12), transparent 50%), #050811',
          }}
        />
      )}
      {/* Subtle directional vignette scrim for foreground legibility */}
      <div
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            'linear-gradient(90deg, rgba(5,8,17,0.72) 0%, rgba(5,8,17,0.28) 48%, rgba(5,8,17,0.12) 100%)',
        }}
      />
    </div>
  );
};
