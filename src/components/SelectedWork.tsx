import { useEffect, useRef, useState, useCallback, PointerEvent } from 'react';
import { createPortal } from 'react-dom';
import * as THREE from 'three';
import { ArrowLeft, ArrowRight, ArrowUpRight, X } from 'lucide-react';
import { PROJECTS, ProjectItem } from '../data/portfolio';
import { cursorBus } from '../lib/scrollState';
import { microSound } from '../lib/sound';

/**
 * SIGNATURE ADAM PERLIS EFFECT #1 —
 * Real-time WebGL RGB Liquid-Smear Side-Swipe Squircle Carousel!
 *
 * Drag, trackpad-scroll, use keyboard arrows, or click ← / → buttons.
 * During horizontal motion, velocity drives a live directional chromatic-aberration
 * rainbow smear trail + subtle liquid barrel stretch across each squircle card —
 * snapping back razor-sharp the moment motion settles!
 */
const VERTEX_SHADER = /* glsl */ `
  varying vec2 vUv;
  uniform float uVelocity;
  uniform float uOffsetFromCenter;

  void main() {
    vUv = uv;
    vec3 pos = position;
    // Subtle liquid skew proportional to swipe velocity (matches Adam Perlis card inertia!)
    float skew = clamp(uVelocity * 0.14, -0.22, 0.22);
    pos.x += (uv.y - 0.5) * skew;
    // Gentle vertical wave squeeze during fast swipes
    pos.y *= 1.0 - min(abs(uVelocity) * 0.045, 0.08);
    // Slight receding scale off-center
    float focusScale = 1.0 - min(abs(uOffsetFromCenter) * 0.085, 0.18);
    pos.xy *= focusScale;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(pos, 1.0);
  }
`;

const FRAGMENT_SHADER = /* glsl */ `
  uniform sampler2D uTexture;
  uniform float uVelocity;
  uniform float uImageAspect;
  uniform float uCardAspect;
  uniform float uActive;
  uniform vec3 uAccent;
  varying vec2 vUv;

  // Rounded squircle Signed Distance Field
  float sdSquircle(vec2 p, vec2 b, float r) {
    vec2 q = abs(p) - b + vec2(r);
    return min(max(q.x, q.y), 0.0) + length(max(q, 0.0)) - r;
  }

  vec2 coverUv(vec2 uv, float imgA, float boxA) {
    vec2 s = vec2(1.0);
    if (boxA > imgA) {
      s.y = imgA / boxA;
    } else {
      s.x = boxA / imgA;
    }
    return (uv - 0.5) * s + 0.5;
  }

  void main() {
    vec2 p = vUv - 0.5;
    float d = sdSquircle(p, vec2(0.475, 0.475), 0.14);
    float mask = smoothstep(0.008, -0.004, d);
    if (mask <= 0.001) discard;

  // Velocity-driven liquid RGB smear! Zero smear when settled (razor sharp).
    float vel = clamp(uVelocity, -3.0, 3.0);
    float smear = abs(vel) * 0.095;
    vec2 baseUv = coverUv(vUv, uImageAspect, uCardAspect);

    vec3 col = vec3(0.0);
    if (smear < 0.002) {
      col = texture2D(uTexture, clamp(baseUv, 0.002, 0.998)).rgb;
    } else {
      // Multi-tap directional rainbow streak trail behind moving pixels!
      float dir = sign(vel);
      vec3 acc = vec3(0.0);
      float totalW = 0.0;
      const int TAPS = 18;
      for (int i = 0; i < TAPS; i++) {
        float t = float(i) / float(TAPS - 1);
        float w = pow(1.0 - t * 0.72, 1.25);
        float shift = t * smear * dir * 2.6;
        vec2 uvR = clamp(baseUv + vec2(shift * 1.65, 0.0), 0.002, 0.998);
        vec2 uvG = clamp(baseUv + vec2(shift * 0.95, 0.0), 0.002, 0.998);
        vec2 uvB = clamp(baseUv + vec2(shift * 0.25, 0.0), 0.002, 0.998);
        acc.r += texture2D(uTexture, uvR).r * w;
        acc.g += texture2D(uTexture, uvG).g * w;
        acc.b += texture2D(uTexture, uvB).b * w;
        totalW += w;
      }
      col = acc / totalW;
      // Vivid cyan/orange/violet prismatic flare streaking off the trailing squircle edge
      float edgeStreak = smoothstep(0.04, 0.49, abs(p.x)) * min(abs(vel) * 0.65, 0.95);
      vec3 prismCyan = vec3(0.08, 0.88, 1.0);
      vec3 prismMix = mix(prismCyan, uAccent, smoothstep(-0.25, 0.25, p.x * dir));
      col += prismMix * edgeStreak * 0.62;
    }

    // Edge chromatic rim ONLY lights up while swiping (clean pure native pixels at rest!)
    float velGlow = min(abs(vel) * 0.9, 1.0);
    float innerRim = smoothstep(-0.016, -0.001, d) * mask * velGlow;
    col = mix(col, mix(vec3(0.08, 0.88, 1.0), uAccent, 0.5), innerRim * 0.48);

    // Preserve true vibrant brightness across all cards (minimal calm focus separation)
    col *= mix(0.94, 1.0, uActive);

    gl_FragColor = vec4(col, mask);
  }
`;

const CARD_ACCENTS = [
  new THREE.Color('#FF4D29'),
  new THREE.Color('#4D6BFE'),
  new THREE.Color('#E5C07B'),
  new THREE.Color('#FF5E5E'),
  new THREE.Color('#3ECF8E'),
];

export function SelectedWork() {
  const mountRef = useRef<HTMLDivElement>(null);
  const [activeIndex, setActiveIndex] = useState(1); // Start with Veloce Ops flanked cleanly on both sides!
  const [drawerProject, setDrawerProject] = useState<ProjectItem | null>(null);
  const [webglReady, setWebglReady] = useState(true);
  const [liftUp, setLiftUp] = useState(0);

  // Shared mutable physics state (zero React re-renders per frame!)
  const physicsRef = useRef({
    target: 1,
    current: 1,
    velocity: 0,
    isDragging: false,
    dragStartX: 0,
    dragStartY: 0,
    dragStartTarget: 1,
    dragMoved: 0,
    idleTimer: 0 as number,
  });

  const stepTo = useCallback((nextIdx: number) => {
    microSound.playTick(440);
    const total = PROJECTS.length;
    const wrapped = ((nextIdx % total) + total) % total;
    physicsRef.current.target += nextIdx - (Math.round(physicsRef.current.target));
    setActiveIndex(wrapped);
  }, []);

  const nextCard = useCallback(() => {
    microSound.playSwoosh(1);
    physicsRef.current.target += 1;
    const total = PROJECTS.length;
    setActiveIndex(((Math.round(physicsRef.current.target) % total) + total) % total);
  }, []);

  const prevCard = useCallback(() => {
    microSound.playSwoosh(-1);
    physicsRef.current.target -= 1;
    const total = PROJECTS.length;
    setActiveIndex(((Math.round(physicsRef.current.target) % total) + total) % total);
  }, []);

  // Build WebGL RGB Liquid-Smear Carousel Renderer
  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: true,
        alpha: true,
        powerPreference: 'high-performance',
      });
    } catch {
      setWebglReady(false);
      return;
    }

    const width = container.clientWidth;
    const height = container.clientHeight;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setSize(width, height);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    container.innerHTML = '';
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const aspect = width / Math.max(1, height);
    const frustumH = 5.4;
    const camera = new THREE.OrthographicCamera(
      (-frustumH * aspect) / 2,
      (frustumH * aspect) / 2,
      frustumH / 2,
      -frustumH / 2,
      0.1,
      10
    );
    camera.position.z = 5;

    const loader = new THREE.TextureLoader();
    const geo = new THREE.PlaneGeometry(1, 1, 24, 12);

    const meshes: { mesh: THREE.Mesh; mat: THREE.ShaderMaterial; index: number }[] =
      PROJECTS.map((project, idx) => {
        const mat = new THREE.ShaderMaterial({
          vertexShader: VERTEX_SHADER,
          fragmentShader: FRAGMENT_SHADER,
          transparent: true,
          uniforms: {
            uTexture: { value: new THREE.Texture() },
            uVelocity: { value: 0 },
            uOffsetFromCenter: { value: 0 },
            uImageAspect: { value: 16 / 9 },
            uCardAspect: { value: 1.0 },
            uActive: { value: idx === 1 ? 1 : 0 },
            uAccent: { value: CARD_ACCENTS[idx % CARD_ACCENTS.length] },
          },
        });

        loader.load(project.image, (tex) => {
          // Keep native sRGB pixels directly inside custom ShaderMaterial (prevents dark linear crush!)
          tex.colorSpace = THREE.NoColorSpace;
          tex.minFilter = THREE.LinearFilter;
          tex.magFilter = THREE.LinearFilter;
          tex.needsUpdate = true;
          mat.uniforms.uTexture.value = tex;
          if (tex.image?.width && tex.image?.height) {
            mat.uniforms.uImageAspect.value = tex.image.width / tex.image.height;
          }
        });

        const mesh = new THREE.Mesh(geo, mat);
        scene.add(mesh);
        return { mesh, mat, index: idx };
      });

    const onResize = () => {
      if (!container) return;
      const w = container.clientWidth;
      const h = Math.max(1, container.clientHeight);
      renderer.setSize(w, h);
      const a = w / h;
      camera.left = (-frustumH * a) / 2;
      camera.right = (frustumH * a) / 2;
      camera.updateProjectionMatrix();
    };
    window.addEventListener('resize', onResize);

    let raf = 0;
    let lastTime = performance.now();
    const total = PROJECTS.length;

    const animate = (now: number) => {
      const dt = Math.min((now - lastTime) / 1000, 0.05);
      lastTime = now;

      const ph = physicsRef.current;
      const prev = ph.current;
      const stiffness = ph.isDragging ? 14 : 5.4;
      ph.current += (ph.target - ph.current) * (1 - Math.exp(-stiffness * dt));
      const instVel = (ph.current - prev) / Math.max(dt, 0.008);
      ph.velocity += (instVel - ph.velocity) * 0.28;

      const isFast = Math.abs(ph.velocity) > 0.16;
      container.dataset.swiping = isFast ? '1' : '0';

      const w = container.clientWidth;
      const cardSize = w < 640 ? 3.05 : w < 1024 ? 3.55 : 4.05;
      const spacing = w < 640 ? 3.25 : w < 1024 ? 4.05 : 4.7;

      meshes.forEach(({ mesh, mat, index }) => {
        // Infinite modular wrap around center card
        let rel = index - ph.current;
        while (rel > total / 2) rel -= total;
        while (rel < -total / 2) rel += total;

        mesh.position.x = rel * spacing;
        mesh.position.z = -Math.abs(rel) * 0.25;
        mesh.scale.set(cardSize, cardSize, 1);

        mat.uniforms.uVelocity.value = ph.velocity;
        mat.uniforms.uOffsetFromCenter.value = rel;
        mat.uniforms.uCardAspect.value = 1.0;
        mat.uniforms.uActive.value = THREE.MathUtils.clamp(1.0 - Math.abs(rel) * 0.85, 0, 1);
      });

      renderer.render(scene, camera);
      raf = requestAnimationFrame(animate);
    };

    raf = requestAnimationFrame(animate);

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('resize', onResize);
      geo.dispose();
      meshes.forEach(({ mat }) => mat.dispose());
      renderer.dispose();
    };
  }, []);

  // Pointer drag handlers for tactile side-swipe + iOS swipe-up-to-open!
  const onPointerDown = (e: PointerEvent<HTMLDivElement>) => {
    physicsRef.current.isDragging = true;
    physicsRef.current.dragStartX = e.clientX;
    physicsRef.current.dragStartY = e.clientY;
    physicsRef.current.dragStartTarget = physicsRef.current.target;
    physicsRef.current.dragMoved = 0;
    setLiftUp(0);
    e.currentTarget.setPointerCapture(e.pointerId);
  };

  const onPointerMove = (e: PointerEvent<HTMLDivElement>) => {
    if (!physicsRef.current.isDragging) return;
    const dx = e.clientX - physicsRef.current.dragStartX;
    const dy = e.clientY - physicsRef.current.dragStartY;
    physicsRef.current.dragMoved = Math.max(Math.abs(dx), Math.abs(dy));

    // Dominant upward gesture -> gently lift stage like pulling up an iOS app card!
    if (dy < -12 && Math.abs(dy) > Math.abs(dx) * 1.15) {
      setLiftUp(Math.min(72, -dy * 0.65));
      return;
    }

    setLiftUp(0);
    const divisor = Math.max(220, window.innerWidth * 0.28);
    physicsRef.current.target = physicsRef.current.dragStartTarget - dx / divisor;
  };

  const onPointerUp = (e: PointerEvent<HTMLDivElement>) => {
    if (!physicsRef.current.isDragging) return;
    const dx = e.clientX - physicsRef.current.dragStartX;
    const dy = e.clientY - physicsRef.current.dragStartY;
    physicsRef.current.isDragging = false;
    setLiftUp(0);
    if (e.currentTarget.hasPointerCapture(e.pointerId)) {
      e.currentTarget.releasePointerCapture(e.pointerId);
    }

    // Swiped UP cleanly -> open active Case Study drawer like launching an app!
    if (dy < -60 && Math.abs(dy) > Math.abs(dx) * 1.15) {
      microSound.playSwoosh(1);
      setDrawerProject(PROJECTS[activeIndex]);
      return;
    }

    // If barely dragged (clean click), open center case study drawer!
    if (physicsRef.current.dragMoved < 10) {
      const rect = e.currentTarget.getBoundingClientRect();
      const relX = (e.clientX - rect.left) / rect.width;
      if (relX < 0.26) {
        prevCard();
      } else if (relX > 0.74) {
        nextCard();
      } else {
        setDrawerProject(PROJECTS[activeIndex]);
      }
      return;
    }

    const snapped = Math.round(physicsRef.current.target);
    physicsRef.current.target = snapped;
    const total = PROJECTS.length;
    setActiveIndex(((snapped % total) + total) % total);
  };

  // Keyboard navigation when drawer closed
  useEffect(() => {
    if (!drawerProject) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setDrawerProject(null);
    };
    window.addEventListener('keydown', onKey);
    document.body.style.overflow = 'hidden';
    return () => {
      window.removeEventListener('keydown', onKey);
      document.body.style.overflow = '';
    };
  }, [drawerProject]);

  const activeProject = PROJECTS[activeIndex];

  return (
    <>
      <section
        id="work"
        data-theme="light"
        className="relative z-20 bg-[#FFFFFF] text-[#0A0A0D] py-24 md:py-32 overflow-hidden"
      >
        <div className="max-w-[1680px] mx-auto px-5 md:px-10 mb-8 md:mb-10 flex flex-wrap items-end justify-between gap-4">
          <div>
            <span className="inline-flex items-center gap-2 font-mono text-[10.5px] uppercase tracking-[0.2em] text-black/55 mb-2">
              <span className="h-1.5 w-1.5 rounded-full bg-[#FF4D29]" />
              01 / Launched &amp; Building · RGB Liquid Swipe
            </span>
            <h2
              data-reveal-headline
              data-velocity-skew
              className="font-display font-medium text-[clamp(2.2rem,5vw,4.6rem)] leading-[0.95] tracking-[-0.04em] text-[#0A0A0D]"
            >
              Swipe the{' '}
              <span className="font-serif italic font-normal text-[#FF4D29]">
                builds.
              </span>
            </h2>
          </div>

          <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-black/45">
            Drag ← → to switch · Flick ↑ to open case study
          </p>
        </div>

        {/* Interactive Full-Bleed WebGL RGB-Smear Squircle Stage */}
        {webglReady ? (
          <div className="relative">
            <div
              ref={mountRef}
              onPointerDown={onPointerDown}
              onPointerMove={onPointerMove}
              onPointerUp={onPointerUp}
              onPointerCancel={onPointerUp}
              onMouseEnter={() => cursorBus.set({ label: 'DRAG', mode: 'label' })}
              onMouseLeave={() => cursorBus.reset()}
              style={{
                transform: liftUp > 0 ? `translate3d(0, ${-liftUp * 0.45}px, 0) scale(${1 + liftUp * 0.0008})` : '',
                transition: liftUp > 0 ? 'none' : 'transform 0.42s cubic-bezier(0.34, 1.56, 0.64, 1)',
              }}
              className="no-invert relative w-full h-[360px] sm:h-[420px] lg:h-[470px] cursor-grab active:cursor-grabbing select-none touch-pan-y will-change-transform"
            />
            {liftUp > 14 && (
              <div className="pointer-events-none absolute inset-x-0 bottom-4 flex justify-center z-20">
                <span className="rounded-full bg-[#FF4D29] text-[#050507] px-5 py-2 font-mono text-[10.5px] font-semibold uppercase tracking-[0.18em] shadow-xl">
                  {liftUp > 38 ? '↑ Release to Open Case Study' : '↑ Pull up to expand'}
                </span>
              </div>
            )}
          </div>
        ) : (
          <div className="max-w-[1440px] mx-auto px-6 flex justify-center">
            <button
              type="button"
              onClick={() => setDrawerProject(activeProject)}
              className="w-[320px] h-[320px] squircle overflow-hidden shadow-2xl"
            >
              <img
                src={activeProject.image}
                alt={activeProject.title}
                className="w-full h-full object-cover"
              />
            </button>
          </div>
        )}

        {/* Adam Perlis centered circular ← ● → controls */}
        <div className="mt-8 flex items-center justify-center gap-3.5">
          <button
            type="button"
            onClick={prevCard}
            aria-label="Previous project"
            onMouseEnter={() => cursorBus.set({ label: '', mode: 'pointer' })}
            onMouseLeave={() => cursorBus.reset()}
            className="flex h-11 w-11 items-center justify-center rounded-full bg-[#F1F1EE] text-[#0A0A0D] hover:bg-[#0A0A0D] hover:text-white transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
          </button>

          <button
            type="button"
            onClick={() => setDrawerProject(activeProject)}
            aria-label="Open active case study"
            onMouseEnter={() => cursorBus.set({ label: 'OPEN', mode: 'label' })}
            onMouseLeave={() => cursorBus.reset()}
            className="flex h-11 w-11 items-center justify-center rounded-full border border-black/15 bg-white hover:border-[#FF4D29] transition-colors"
          >
            <span className="h-2.5 w-2.5 rounded-full bg-[#0A0A0D]" />
          </button>

          <button
            type="button"
            onClick={nextCard}
            aria-label="Next project"
            onMouseEnter={() => cursorBus.set({ label: '', mode: 'pointer' })}
            onMouseLeave={() => cursorBus.reset()}
            className="flex h-11 w-11 items-center justify-center rounded-full bg-[#F1F1EE] text-[#0A0A0D] hover:bg-[#0A0A0D] hover:text-white transition-colors"
          >
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>

        {/* Crisp centered active project caption + pill indicators */}
        <div className="mt-7 max-w-xl mx-auto px-5 text-center space-y-2.5">
          <div className="inline-flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.18em] text-[#FF4D29]">
            <span>{activeProject.index}</span>
            <span>·</span>
            <span>{activeProject.category}</span>
            <span>·</span>
            <span className="text-black/45">Featured</span>
          </div>

          <h3 className="font-display text-2xl md:text-3xl font-semibold tracking-[-0.03em] text-[#0A0A0D]">
            {activeProject.title}
          </h3>

          <p className="text-[14.5px] leading-[1.6] text-black/60">
            {activeProject.summary}
          </p>

          <div className="pt-2 flex items-center justify-center gap-2">
            <button
              type="button"
              onClick={() => setDrawerProject(activeProject)}
              className="inline-flex items-center gap-2 rounded-full bg-[#0A0A0D] px-5 py-2.5 font-mono text-[10px] font-medium uppercase tracking-[0.16em] text-white hover:bg-[#FF4D29] transition-colors"
            >
              <span>Inspect Case Study</span>
              <ArrowUpRight className="w-3.5 h-3.5" />
            </button>
          </div>

          {/* Mini pill switcher */}
          <div className="pt-3 flex items-center justify-center gap-1.5">
            {PROJECTS.map((p, idx) => (
              <button
                key={p.id}
                type="button"
                aria-label={`Show ${p.title}`}
                onClick={() => stepTo(idx)}
                className={`h-1.5 rounded-full transition-all duration-300 ${
                  idx === activeIndex ? 'w-7 bg-[#FF4D29]' : 'w-1.5 bg-black/20 hover:bg-black/45'
                }`}
              />
            ))}
          </div>
        </div>
      </section>

      {/* Case Study Slide-Over Drawer */}
      {drawerProject &&
        createPortal(
          <div
            className="fixed inset-0 z-[160] flex justify-end"
            role="dialog"
            aria-modal="true"
            aria-label={drawerProject.title}
          >
            <div
              className="absolute inset-0 bg-black/75 backdrop-blur-sm"
              onClick={() => setDrawerProject(null)}
            />
            <div
              data-lenis-prevent
              className="relative z-10 h-full w-full max-w-[780px] overflow-y-auto bg-[#0D0D11] text-[#FAF8F4] border-l border-white/10 px-6 md:px-10 py-8 flex flex-col"
            >
              <div className="flex items-center justify-between border-b border-white/10 pb-5">
                <div className="font-mono text-[10px] uppercase tracking-[0.2em] text-[#ABA69E]">
                  <span>Case Study {drawerProject.index}</span>
                  <span className="ml-3 text-[#FF4D29]">· Concept Study</span>
                </div>
                <button
                  type="button"
                  onClick={() => setDrawerProject(null)}
                  aria-label="Close case study"
                  className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-white/20 hover:bg-[#FF4D29] hover:border-[#FF4D29] hover:text-[#050507] transition-colors"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="pt-8 space-y-6">
                <div>
                  <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-[#FF4D29] mb-2">
                    {drawerProject.client} · {drawerProject.year}
                  </p>
                  <h3 className="font-display font-semibold text-4xl md:text-6xl leading-[0.95] tracking-[-0.04em]">
                    {drawerProject.title}
                  </h3>
                </div>

                <div className="aspect-[16/10] w-full overflow-hidden rounded-2xl border border-white/10">
                  <img
                    src={drawerProject.image}
                    alt={drawerProject.title}
                    className="w-full h-full object-cover"
                  />
                </div>

                <div className="grid grid-cols-3 gap-4 border-y border-white/10 py-5">
                  {drawerProject.metrics.map((m) => (
                    <div key={m.label}>
                      <div className="font-display text-2xl md:text-3xl font-medium tabular-nums">
                        {m.value}
                      </div>
                      <div className="mt-1 font-mono text-[10px] uppercase tracking-[0.14em] text-[#8E8981]">
                        {m.label}
                      </div>
                    </div>
                  ))}
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-8 pt-2">
                  <div>
                    <h4 className="font-mono text-[10px] uppercase tracking-[0.2em] text-[#ABA69E] mb-3">
                      01 / The Brief
                    </h4>
                    <p className="text-[14px] leading-[1.68] text-white/80">
                      {drawerProject.challenge}
                    </p>
                  </div>
                  <div>
                    <h4 className="font-mono text-[10px] uppercase tracking-[0.2em] text-[#ABA69E] mb-3">
                      02 / Execution
                    </h4>
                    <p className="text-[14px] leading-[1.68] text-white/80">
                      {drawerProject.solution}
                    </p>
                  </div>
                </div>

                <div className="pt-4">
                  <h4 className="font-mono text-[10px] uppercase tracking-[0.2em] text-[#ABA69E] mb-3">
                    Tools &amp; Stack
                  </h4>
                  <div className="flex flex-wrap gap-2">
                    {drawerProject.stack.map((tech) => (
                      <span
                        key={tech}
                        className="border border-white/15 rounded-full px-3.5 py-1.5 font-mono text-[10px] uppercase tracking-[0.14em]"
                      >
                        {tech}
                      </span>
                    ))}
                  </div>
                </div>
              </div>

              <div className="mt-auto pt-10">
                <div className="border-t border-white/10 pt-6 flex items-center justify-between">
                  <button
                    type="button"
                    onClick={() => {
                      const i = PROJECTS.findIndex((p) => p.id === drawerProject.id);
                      const next = PROJECTS[(i + 1) % PROJECTS.length];
                      setDrawerProject(next);
                      stepTo((i + 1) % PROJECTS.length);
                    }}
                    className="inline-flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.18em] hover:text-[#FF4D29] transition-colors"
                  >
                    <span>Next Case Study</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setDrawerProject(null)}
                    className="rounded-full bg-[#FAF8F4] px-5 py-2.5 font-mono text-[10px] font-medium uppercase tracking-[0.16em] text-[#050507] hover:bg-[#FF4D29] transition-colors"
                  >
                    Done
                  </button>
                </div>
              </div>
            </div>
          </div>,
          document.body
        )}
    </>
  );
}
