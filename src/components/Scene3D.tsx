import { useMemo, useRef, Component, ReactNode } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { Environment, Lightformer } from '@react-three/drei';
import * as THREE from 'three';
import { scrollState } from '../lib/scrollState';

const lerp = THREE.MathUtils.lerp;

class WebGLErrorBoundary extends Component<
  { children: ReactNode },
  { hasError: boolean }
> {
  state = { hasError: false };
  static getDerivedStateFromError() {
    return { hasError: true };
  }
  render() {
    if (this.state.hasError) {
      return (
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(255,77,41,0.18),#050507_62%)]" />
      );
    }
    return this.props.children;
  }
}

/**
 * 12-blade sculptural mechanical camera iris framing the Hero title cleanly
 * (wide open dark-glass center for 100% headline clarity!).
 * Scrolling smoothly splits & opens all 12 brushed-titanium blades wide while
 * flying the camera forward through the glowing ring!
 */
function MechanicalIrisPortal() {
  const portalRef = useRef<THREE.Group>(null);
  const bladeRefs = useRef<(THREE.Group | null)[]>([]);
  const outerRingRef = useRef<THREE.Mesh>(null);
  const innerRingRef = useRef<THREE.Mesh>(null);
  const arcRef = useRef<THREE.Mesh>(null);
  const { camera } = useThree();

  const bladeCount = 12;
  const blades = useMemo(() => Array.from({ length: bladeCount }, (_, i) => i), []);

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05);
    const t = state.clock.elapsedTime;
    const hp = THREE.MathUtils.clamp(scrollState.heroProgress ?? 0, 0, 1);
    const open = THREE.MathUtils.smoothstep(hp, 0.0, 0.85);

    if (portalRef.current) {
      portalRef.current.rotation.z = t * 0.045 + open * 1.1;
      portalRef.current.rotation.y = lerp(
        portalRef.current.rotation.y,
        scrollState.pointerX * 0.14,
        dt * 3
      );
      portalRef.current.rotation.x = lerp(
        portalRef.current.rotation.x,
        -scrollState.pointerY * 0.12,
        dt * 3
      );
    }

    // Wide framing radius keeps the central headline 100% crisp & unobstructed at rest!
    bladeRefs.current.forEach((grp, i) => {
      if (!grp) return;
      const baseAngle = (i / bladeCount) * Math.PI * 2;
      const radius = lerp(3.45, 6.2, open);
      const tilt = lerp(0.18, 0.82, open);
      const zPush = lerp(0, 1.4, open);
      grp.position.set(Math.cos(baseAngle) * radius, Math.sin(baseAngle) * radius, zPush);
      grp.rotation.set(0.0, tilt * 0.5, baseAngle + open * 0.45);
    });

    if (outerRingRef.current) {
      outerRingRef.current.rotation.z = -t * 0.08 - open * 1.2;
      outerRingRef.current.scale.setScalar(lerp(1.0, 1.75, open));
    }

    if (innerRingRef.current) {
      innerRingRef.current.rotation.z = t * 0.14 + open * 1.8;
      innerRingRef.current.scale.setScalar(lerp(1.0, 2.2, open));
    }

    if (arcRef.current) {
      arcRef.current.rotation.z = -t * 0.3 + open * 2.8;
      arcRef.current.scale.setScalar(lerp(1.0, 2.1, open));
    }

    camera.position.z = lerp(6.8, 2.5, open);
    camera.position.x = lerp(camera.position.x, scrollState.pointerX * 0.25, dt * 3);
    camera.position.y = lerp(camera.position.y, scrollState.pointerY * 0.18, dt * 3);
    camera.lookAt(0, 0, -2);
  });

  return (
    <>
      <color attach="background" args={['#050507']} />

      <Environment resolution={512} frames={1}>
        <Lightformer
          form="rect"
          intensity={6.0}
          color="#FFFFFF"
          scale={[18, 3, 1]}
          position={[0, 7, 5]}
          rotation={[Math.PI / 2.6, 0, 0]}
        />
        <Lightformer
          form="rect"
          intensity={7.2}
          color="#FF4D29"
          scale={[3.5, 16, 1]}
          position={[8, -0.5, 3]}
          rotation={[0, -Math.PI / 2, 0]}
        />
        <Lightformer
          form="rect"
          intensity={4.5}
          color="#5B9BFF"
          scale={[3.5, 14, 1]}
          position={[-8, 1.5, 3]}
          rotation={[0, Math.PI / 2, 0]}
        />
      </Environment>

      <ambientLight intensity={0.42} />
      <directionalLight position={[-4, 5, 6]} intensity={2.8} color="#FFFFFF" />
      <directionalLight position={[6, -1, 4]} intensity={3.6} color="#FF4D29" />
      <directionalLight position={[-6, 0, 3]} intensity={1.8} color="#5B9BFF" />

      <group ref={portalRef} position={[0, 0, -0.6]}>
        {/* Sculpted brushed-titanium mechanical iris shutter petals around the frame */}
        {blades.map((i) => (
          <group
            key={i}
            ref={(el) => {
              bladeRefs.current[i] = el;
            }}
          >
            <mesh>
              <boxGeometry args={[1.6, 0.72, 0.14]} />
              <meshPhysicalMaterial
                color={i % 2 === 0 ? '#1C1D26' : '#262835'}
                metalness={0.94}
                roughness={0.18}
                clearcoat={1.0}
                clearcoatRoughness={0.1}
                envMapIntensity={2.6}
              />
            </mesh>
            {/* Subtle glowing outer-tip marker (clear of center text!) */}
            <mesh position={[0.82, 0, 0.06]}>
              <boxGeometry args={[0.04, 0.56, 0.03]} />
              <meshBasicMaterial
                color={i % 3 === 0 ? '#FF4D29' : i % 3 === 1 ? '#5B9BFF' : '#FAF8F4'}
                toneMapped={false}
              />
            </mesh>
          </group>
        ))}

        {/* Clean wide outer machined aperture ring framing the whole headline */}
        <mesh ref={outerRingRef} position={[0, 0, -0.15]}>
          <torusGeometry args={[2.56, 0.024, 24, 180]} />
          <meshPhysicalMaterial
            color="#3A3C4A"
            metalness={1.0}
            roughness={0.12}
            iridescence={0.85}
            clearcoat={1.0}
            envMapIntensity={2.5}
          />
        </mesh>

        {/* Sweeping vermilion telemetry arc along the upper bezel */}
        <mesh ref={arcRef} position={[0, 0, -0.05]}>
          <torusGeometry args={[2.56, 0.02, 16, 128, Math.PI * 0.45]} />
          <meshBasicMaterial color="#FF4D29" toneMapped={false} />
        </mesh>

        {/* Fine sapphire secondary framing circle */}
        <mesh ref={innerRingRef} position={[0, 0, -0.4]}>
          <torusGeometry args={[2.95, 0.008, 12, 180]} />
          <meshBasicMaterial color="#5B9BFF" transparent opacity={0.48} />
        </mesh>
      </group>
    </>
  );
}

export function Scene3D() {
  return (
    <WebGLErrorBoundary>
      <div className="absolute inset-0 z-0 pointer-events-none" aria-hidden="true">
        <Canvas
          dpr={[1, 2]}
          camera={{ position: [0, 0, 6.8], fov: 44, near: 0.1, far: 30 }}
          gl={{
            antialias: true,
            alpha: false,
            powerPreference: 'high-performance',
            toneMapping: THREE.ACESFilmicToneMapping,
            toneMappingExposure: 1.18,
          }}
        >
          <MechanicalIrisPortal />
        </Canvas>
        {/* Crisp pure-black ambient framing gradient */}
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(5,5,7,0.32)_0%,transparent_48%,rgba(5,5,7,0.72)_100%)]" />
        <div className="absolute inset-x-0 bottom-0 h-32 bg-gradient-to-t from-[#050507] to-transparent" />
      </div>
    </WebGLErrorBoundary>
  );
}
