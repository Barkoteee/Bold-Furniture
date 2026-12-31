import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { RectAreaLightUniformsLib } from 'three/examples/jsm/lights/RectAreaLightUniformsLib.js';
import { buildCantileverChair } from '../lib/buildCantileverChair';
import { BRAND_ASSETS } from '../data/collection';

export interface HeroChairController {
  setProgress: (progress: number) => void;
}

interface HeroChair3DProps {
  controllerRef: React.MutableRefObject<HeroChairController | null>;
  ready: boolean;
}

const SOFTWARE_GL_RE = /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i;

function detectSoftwareGl(): boolean {
  try {
    const canvas = document.createElement('canvas');
    const gl =
      canvas.getContext('webgl2', { powerPreference: 'high-performance' }) ||
      canvas.getContext('webgl', { powerPreference: 'high-performance' });
    if (!gl) return true;
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const renderer = ext
      ? String(gl.getParameter(ext.UNMASKED_RENDERER_WEBGL) || '')
      : String(gl.getParameter(gl.RENDERER) || '');
    const lose = gl.getExtension('WEBGL_lose_context');
    if (lose) lose.loseContext();
    return SOFTWARE_GL_RE.test(renderer);
  } catch {
    return true;
  }
}

function clamp01(v: number): number {
  return Math.max(0, Math.min(1, v));
}

function smoothstep(t: number): number {
  return t * t * (3 - 2 * t);
}

export function HeroChair3D({ controllerRef, ready }: HeroChair3DProps) {
  const mountRef = useRef<HTMLDivElement>(null);
  const [webglFailed, setWebglFailed] = useState(false);

  // Latest target progress & pointer parallax live outside React state
  const targetProgressRef = useRef(0);
  const pointerRef = useRef({ x: 0, y: 0 });
  const readyRef = useRef(ready);
  readyRef.current = ready;

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const isSoftwareGl = detectSoftwareGl();

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: !isSoftwareGl,
        alpha: true,
        powerPreference: 'high-performance',
      });
    } catch {
      setWebglFailed(true);
      return;
    }

    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.04;
    renderer.setClearColor(0x000000, 0);
    renderer.shadowMap.enabled = !isSoftwareGl;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio || 1, 2));

    renderer.domElement.style.display = 'block';
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();

    // Architectural studio camera tuned for grand cantilevered chair proportion
    const camera = new THREE.PerspectiveCamera(30, 1, 0.1, 40);
    camera.position.set(0, 1.02, 4.9);
    const lookTarget = new THREE.Vector3(0, 0.52, 0);
    camera.lookAt(lookTarget);

    // Subtle procedural studio IBL reflections (lower intensity preserves dramatic shadow depth)
    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    pmremGenerator.compileEquirectangularShader();
    const roomEnv = new RoomEnvironment();
    const envTarget = pmremGenerator.fromScene(roomEnv, 0.045);
    scene.environment = envTarget.texture;
    scene.environmentIntensity = 0.44;
    roomEnv.dispose();
    pmremGenerator.dispose();

    // Moody gallery chiaroscuro lighting: deep shadow side, warm raking sunlight, burnt-orange rim
    const hemiLight = new THREE.HemisphereLight('#C6CEDD', '#240E05', 0.42);
    scene.add(hemiLight);

    const keyLight = new THREE.DirectionalLight('#FFDEC0', 3.15);
    keyLight.position.set(4.1, 4.2, 2.8);
    keyLight.castShadow = !isSoftwareGl;
    if (!isSoftwareGl) {
      keyLight.shadow.mapSize.set(1024, 1024);
      keyLight.shadow.camera.near = 1;
      keyLight.shadow.camera.far = 14;
      keyLight.shadow.camera.left = -2.8;
      keyLight.shadow.camera.right = 2.8;
      keyLight.shadow.camera.top = 2.4;
      keyLight.shadow.camera.bottom = -1.4;
      keyLight.shadow.bias = -0.0005;
    }
    scene.add(keyLight);

    // Crisp burnt-orange architectural rim light grazing the curved walnut & saddle leather contour
    const orangeRim = new THREE.DirectionalLight('#EA5B0C', 3.1);
    orangeRim.position.set(-4.6, 2.4, -2.6);
    scene.add(orangeRim);

    const warmBackFill = new THREE.DirectionalLight('#FFB278', 0.95);
    warmBackFill.position.set(2.2, 1.5, -4.4);
    scene.add(warmBackFill);

    if (!isSoftwareGl) {
      RectAreaLightUniformsLib.init();
      const softboxKey = new THREE.RectAreaLight('#FFF0DC', 1.65, 2.8, 1.3);
      softboxKey.position.set(-2.4, 2.4, 3.0);
      softboxKey.lookAt(0, 0.52, 0);
      scene.add(softboxKey);
    }

    // Build the composite procedural cantilevered walnut & cognac leather lounge chair
    const maxAniso = renderer.capabilities.getMaxAnisotropy();
    const builtChair = buildCantileverChair(maxAniso);
    const chairGroup = builtChair.group;
    scene.add(chairGroup);

    // Subtle entrance state so chair settles gracefully on first paint
    let currentProgress = targetProgressRef.current;
    let currentPtrX = 0;
    let currentPtrY = 0;
    let currentReveal = readyRef.current ? 1 : 0;

    let rafId = 0;
    let disposed = false;
    let fencePending = false;
    let layoutDirty = true;
    let viewW = 1;
    let viewH = 1;
    let viewAspect = 1.6;

    const resize = () => {
      if (!container || disposed) return;
      const rect = container.getBoundingClientRect();
      viewW = Math.max(1, Math.round(rect.width));
      viewH = Math.max(1, Math.round(rect.height));
      viewAspect = viewW / viewH;

      camera.aspect = viewAspect;
      // Recalibrate FOV and camera distance on narrow portrait phones so the chair sits cleanly above lower copy
      const isPortrait = viewAspect < 1.0;
      camera.fov = isPortrait ? 34 : 30;
      const mobileZoomOut = isPortrait ? 1.08 / Math.max(0.42, viewAspect) : 1.0;
      const baseZ = isPortrait ? 4.25 * Math.min(mobileZoomOut, 1.95) : 4.55;
      camera.position.z = baseZ;
      camera.position.y = isPortrait ? 1.18 : 1.05;
      camera.updateProjectionMatrix();

      renderer.setSize(viewW, viewH, false);
      layoutDirty = true;
      requestRender();
    };

    // Apply pose matching the video choreography:
    //   p = 0.00 -> RIGHT (+x), angled 3/4 facing LEFT toward Beat 1 headline
    //   p = 0.50 -> CENTER (0), rotated smoothly to show sculpted curved walnut back
    //   p = 1.00 -> LEFT (-x), angled mirrored 3/4 facing RIGHT toward Beat 3 headline
    const applyPose = () => {
      const p = clamp01(currentProgress);
      const isDesktop = viewAspect >= 1.08;

      // Compute viewport-proportional horizontal span so chair occupies crisp empty right/left space
      const fovRad = THREE.MathUtils.degToRad(camera.fov);
      const visibleHeight = 2 * Math.tan(fovRad * 0.5) * camera.position.z;
      const visibleWidth = visibleHeight * viewAspect;
      const maxX = isDesktop
        ? Math.min(1.52, visibleWidth * 0.235)
        : Math.min(0.32, visibleWidth * 0.085);

      // Smooth two-leg horizontal glide (Right -> Center -> Left) with gentle linger at center
      let x = 0;
      let z = 0;
      if (p <= 0.5) {
        const leg1 = smoothstep(p * 2);
        x = THREE.MathUtils.lerp(maxX, 0, leg1);
        z = THREE.MathUtils.lerp(0, isDesktop ? 0.34 : 0.1, leg1);
      } else {
        const leg2 = smoothstep((p - 0.5) * 2);
        x = THREE.MathUtils.lerp(0, -maxX, leg2);
        z = THREE.MathUtils.lerp(isDesktop ? 0.34 : 0.1, 0, leg2);
      }

      // Smooth continuous rotation across all 3 beats (uniform silky angular velocity)
      // -0.58 rad (front 3/4 facing left) -> +Math.PI * 1.04 (sculpted walnut back) -> +2*Math.PI + 0.58 (front 3/4 facing right)
      const rotY =
        p <= 0.5
          ? THREE.MathUtils.lerp(-0.58, Math.PI * 1.04, smoothstep(p * 2) * 0.3 + p * 2 * 0.7)
          : THREE.MathUtils.lerp(
              Math.PI * 1.04,
              Math.PI * 2 + 0.58,
              smoothstep((p - 0.5) * 2) * 0.3 + (p - 0.5) * 2 * 0.7
            );

      // Gentle architectural pitch accentuating the curved shell profile at center
      const archBell = Math.sin(p * Math.PI);
      const rotX = archBell * 0.065 + currentPtrY * 0.045;
      const rotZ = -Math.sin(p * Math.PI * 2) * 0.028;

      // Lift chair into upper-middle gallery band on mobile so lower-third copy stays completely clear
      const isNarrowPhone = viewAspect < 0.62;
      const isTallPhone = viewAspect < 0.52;
      const baseY = isDesktop ? -0.08 : isTallPhone ? 0.8 : isNarrowPhone ? 0.68 : 0.52;
      const entranceY = (1 - currentReveal) * -0.16;
      const mobileScale = isDesktop ? 1.18 : isNarrowPhone ? 0.92 : 0.98;
      const centerScale = 1 + archBell * (isDesktop ? 0.08 : 0.05);
      const finalScale = mobileScale * centerScale * (0.94 + currentReveal * 0.06);

      chairGroup.position.set(x, baseY + entranceY, z);
      chairGroup.rotation.set(rotX, rotY + currentPtrX * 0.095, rotZ);
      chairGroup.scale.setScalar(finalScale);

      // Subtle camera gaze breathing on desktop
      lookTarget.set(
        isDesktop ? currentPtrX * 0.08 : 0,
        isDesktop ? 0.5 : isNarrowPhone ? 0.24 : 0.34,
        0
      );
      camera.lookAt(lookTarget);
    };

    const drawFrame = () => {
      if (disposed) return;

      const targetP = clamp01(targetProgressRef.current);
      const targetReveal = readyRef.current ? 1 : 0;

      // Gentle exponential damping for silky motion
      currentProgress += (targetP - currentProgress) * 0.14;
      currentPtrX += (pointerRef.current.x - currentPtrX) * 0.08;
      currentPtrY += (pointerRef.current.y - currentPtrY) * 0.08;
      currentReveal += (targetReveal - currentReveal) * 0.09;

      if (Math.abs(targetP - currentProgress) < 0.0005) currentProgress = targetP;
      if (Math.abs(targetReveal - currentReveal) < 0.002) currentReveal = targetReveal;

      applyPose();
      renderer.render(scene, camera);

      const stillMoving =
        layoutDirty ||
        Math.abs(targetP - currentProgress) >= 0.0005 ||
        Math.abs(pointerRef.current.x - currentPtrX) >= 0.002 ||
        Math.abs(pointerRef.current.y - currentPtrY) >= 0.002 ||
        Math.abs(targetReveal - currentReveal) >= 0.002;
      layoutDirty = false;

      if (stillMoving) {
        scheduleNextFrame();
      }
    };

    const scheduleNextFrame = () => {
      if (disposed || rafId || fencePending) return;
      if (isSoftwareGl) {
        const gl = renderer.getContext() as WebGL2RenderingContext;
        if (typeof gl.fenceSync === 'function') {
          const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
          gl.flush();
          if (sync) {
            fencePending = true;
            const poll = () => {
              if (disposed) {
                gl.deleteSync(sync);
                fencePending = false;
                return;
              }
              const status = gl.clientWaitSync(sync, 0, 0);
              if (status === gl.ALREADY_SIGNALED || status === gl.CONDITION_SATISFIED) {
                gl.deleteSync(sync);
                fencePending = false;
                rafId = requestAnimationFrame(() => {
                  rafId = 0;
                  drawFrame();
                });
              } else {
                setTimeout(poll, 8);
              }
            };
            setTimeout(poll, 8);
            return;
          }
        }
      }
      rafId = requestAnimationFrame(() => {
        rafId = 0;
        drawFrame();
      });
    };

    const requestRender = () => {
      scheduleNextFrame();
    };

    // Register imperative scroll progress setter
    controllerRef.current = {
      setProgress: (p: number) => {
        targetProgressRef.current = clamp01(p);
        requestRender();
      },
    };

    const onPointerMove = (e: PointerEvent) => {
      if (viewAspect < 1.08 || e.pointerType === 'touch') return;
      pointerRef.current.x = (e.clientX / Math.max(1, window.innerWidth)) * 2 - 1;
      pointerRef.current.y = (e.clientY / Math.max(1, window.innerHeight)) * 2 - 1;
      requestRender();
    };

    const onPointerLeave = () => {
      pointerRef.current.x = 0;
      pointerRef.current.y = 0;
      requestRender();
    };

    const resizeObserver = new ResizeObserver(resize);
    resizeObserver.observe(container);
    window.addEventListener('pointermove', onPointerMove, { passive: true });
    document.addEventListener('pointerleave', onPointerLeave, { passive: true });

    // Initial render
    resize();

    return () => {
      disposed = true;
      controllerRef.current = null;
      if (rafId) cancelAnimationFrame(rafId);
      resizeObserver.disconnect();
      window.removeEventListener('pointermove', onPointerMove);
      document.removeEventListener('pointerleave', onPointerLeave);
      builtChair.dispose();
      envTarget.dispose();
      scene.environment = null;
      renderer.dispose();
      if (renderer.domElement.parentElement === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, [controllerRef]);

  // Nudge entrance reveal once loader finishes
  useEffect(() => {
    if (ready && controllerRef.current) {
      controllerRef.current.setProgress(targetProgressRef.current);
    }
  }, [ready, controllerRef]);

  if (webglFailed) {
    return (
      <div className="pointer-events-none absolute inset-y-0 right-0 w-full lg:w-[62%] flex items-end lg:items-center justify-end">
        <img
          src={BRAND_ASSETS.heroSculpturalChair}
          alt=""
          decoding="async"
          fetchPriority="high"
          className="w-full h-[64%] sm:h-[74%] lg:h-full object-cover object-center lg:object-[58%_54%] opacity-85 mix-blend-lighten"
          style={{
            maskImage:
              'linear-gradient(90deg, transparent 0%, rgba(0,0,0,0.45) 18%, black 42%, black 92%, rgba(0,0,0,0.6) 100%)',
            WebkitMaskImage:
              'linear-gradient(90deg, transparent 0%, rgba(0,0,0,0.45) 18%, black 42%, black 92%, rgba(0,0,0,0.6) 100%)',
          }}
        />
      </div>
    );
  }

  return (
    <div
      ref={mountRef}
      className="w-full h-full pointer-events-none"
      aria-hidden="true"
    />
  );
}
