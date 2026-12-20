'use client';

import { Canvas, useFrame } from '@react-three/fiber';
import { useReducedMotion } from 'framer-motion';
import { useEffect, useMemo, useRef, useState, type RefObject } from 'react';
import * as THREE from 'three';
import { useTheme, type Theme } from '@/components/theme/ThemeProvider';

type PointerRef = RefObject<{ x: number; y: number }>;

/** Global pointer in -1..1 range. Keeps the background canvas click-through. */
function useGlobalPointer(): PointerRef {
  const pointerRef = useRef({ x: 0, y: 0 });
  useEffect(() => {
    const onMove = (event: PointerEvent) => {
      if (event.pointerType && event.pointerType !== 'mouse') return;
      pointerRef.current.x = (event.clientX / window.innerWidth) * 2 - 1;
      pointerRef.current.y = -((event.clientY / window.innerHeight) * 2 - 1);
    };
    const onLeave = () => {
      pointerRef.current.x = 0;
      pointerRef.current.y = 0;
    };
    window.addEventListener('pointermove', onMove, { passive: true });
    document.addEventListener('mouseleave', onLeave);
    return () => {
      window.removeEventListener('pointermove', onMove);
      document.removeEventListener('mouseleave', onLeave);
    };
  }, []);
  return pointerRef;
}

const vertexShader = /* glsl */ `
  uniform float uTime;
  uniform vec2 uPointer;
  varying vec2 vUv;
  varying float vElev;
  varying vec2 vFlow;

  void main() {
    vUv = uv;
    vec3 p = position;

    float t = uTime * 0.2;
    float wave =
      sin(p.x * 1.15 + p.y * 0.55 + t * 1.4) * 0.34 +
      sin(p.y * 1.9 - t * 0.9 + p.x * 0.35) * 0.2 +
      sin((p.x * 0.7 - p.y * 0.9) + t * 0.65) * 0.24;

    vec2 d = p.xy * 0.22 - uPointer;
    float pull = exp(-dot(d, d) * 1.5) * 0.48;
    p.z += wave + pull * sin(uTime * 1.2 + p.x);

    vElev = p.z;
    vFlow = vec2(p.x, p.y);
    gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0);
  }
`;

const fragmentShader = /* glsl */ `
  precision highp float;
  uniform float uTime;
  uniform vec3 uInk;
  uniform vec3 uAccent;
  uniform float uOpacity;
  varying vec2 vUv;
  varying float vElev;
  varying vec2 vFlow;

  void main() {
    float sweep = vFlow.y * 5.5 + sin(vFlow.x * 0.9 + uTime * 0.25) * 1.3 + vElev * 4.0;
    float lines = smoothstep(0.88, 0.995, sin(sweep * 4.0 + uTime * 0.4) * 0.5 + 0.5);
    float ridge = smoothstep(0.25, 0.62, vElev) * (1.0 - smoothstep(0.62, 0.95, vElev));
    float crimson = smoothstep(0.55, 0.95, sin(vFlow.x * 0.55 - uTime * 0.18 + vFlow.y * 0.4) * 0.5 + 0.5);

    vec3 col = mix(uInk, uAccent, crimson * 0.55);
    float edge =
      smoothstep(0.0, 0.16, vUv.x) *
      (1.0 - smoothstep(0.84, 1.0, vUv.x)) *
      smoothstep(0.0, 0.2, vUv.y) *
      (1.0 - smoothstep(0.8, 1.0, vUv.y));

    float alpha = (lines * 0.09 + ridge * 0.035) * uOpacity * edge;
    gl_FragColor = vec4(col, alpha);
  }
`;

function FabricPlane({
  theme,
  reduced,
  pointerRef,
}: {
  theme: Theme;
  reduced: boolean;
  pointerRef: PointerRef;
}) {
  const materialRef = useRef<THREE.ShaderMaterial>(null);
  const isLight = theme === 'light';

  const uniforms = useMemo(
    () => ({
      uTime: { value: reduced ? 3.2 : 0 },
      uPointer: { value: new THREE.Vector2(0, 0) },
      uInk: { value: new THREE.Color(isLight ? '#1b1b1b' : '#e8e8e8') },
      uAccent: { value: new THREE.Color(isLight ? '#a30f25' : '#f04a60') },
      uOpacity: { value: isLight ? 0.85 : 1 },
    }),
    [isLight, reduced],
  );

  useFrame((state, delta) => {
    const material = materialRef.current;
    if (!material || reduced) return;
    material.uniforms.uTime.value = state.clock.elapsedTime;
    const pointer = material.uniforms.uPointer.value as THREE.Vector2;
    pointer.x += (pointerRef.current.x - pointer.x) * Math.min(1, delta * 2.2);
    pointer.y += (pointerRef.current.y - pointer.y) * Math.min(1, delta * 2.2);
  });

  return (
    <mesh position={[0, -0.45, -1.9]} rotation={[-0.95, 0.1, 0.24]}>
      <planeGeometry args={[11.5, 6.8, 72, 44]} />
      <shaderMaterial
        ref={materialRef}
        vertexShader={vertexShader}
        fragmentShader={fragmentShader}
        uniforms={uniforms}
        transparent
        depthWrite={false}
        side={THREE.DoubleSide}
        blending={isLight ? THREE.NormalBlending : THREE.AdditiveBlending}
      />
    </mesh>
  );
}

function FloatingGeometry({
  theme,
  reduced,
  pointerRef,
}: {
  theme: Theme;
  reduced: boolean;
  pointerRef: PointerRef;
}) {
  const groupRef = useRef<THREE.Group>(null);
  const sphereRef = useRef<THREE.Mesh>(null);
  const ringRef = useRef<THREE.Mesh>(null);
  const accentRef = useRef<THREE.Mesh>(null);
  const bandRef = useRef<THREE.Mesh>(null);

  const isLight = theme === 'light';
  const ink = isLight ? '#1a1a1a' : '#e9e9e9';
  const accent = isLight ? '#a30f25' : '#f04a60';
  const glass = isLight ? '#ffffff' : '#1b1b1b';

  useFrame((state, delta) => {
    const group = groupRef.current;
    if (!group || reduced) return;
    const t = state.clock.elapsedTime;

    group.rotation.y += (pointerRef.current.x * 0.11 - group.rotation.y) * Math.min(1, delta * 1.6);
    group.rotation.x += (-pointerRef.current.y * 0.07 - group.rotation.x) * Math.min(1, delta * 1.6);

    if (sphereRef.current) {
      sphereRef.current.position.y = 1.02 + Math.sin(t * 0.42) * 0.2;
      sphereRef.current.rotation.y += delta * 0.06;
    }
    if (ringRef.current) {
      ringRef.current.rotation.z += delta * 0.07;
      ringRef.current.rotation.x = 1.08 + Math.sin(t * 0.25) * 0.12;
    }
    if (accentRef.current) {
      accentRef.current.position.y = 1.32 + Math.sin(t * 0.62 + 1.3) * 0.17;
    }
    if (bandRef.current) {
      bandRef.current.rotation.z -= delta * 0.045;
    }
  });

  return (
    <group ref={groupRef}>
      {/* Glass sphere + wire shell */}
      <mesh ref={sphereRef} position={[2.95, 1.02, -0.5]}>
        <sphereGeometry args={[0.62, 40, 40]} />
        <meshPhysicalMaterial
          color={glass}
          roughness={0.06}
          metalness={0.65}
          clearcoat={1}
          clearcoatRoughness={0.08}
          transparent
          opacity={isLight ? 0.45 : 0.38}
        />
      </mesh>
      <mesh position={[2.95, 1.02, -0.5]}>
        <sphereGeometry args={[0.86, 18, 14]} />
        <meshBasicMaterial color={ink} wireframe transparent opacity={isLight ? 0.16 : 0.13} />
      </mesh>

      {/* Accent bead */}
      <mesh ref={accentRef} position={[-2.35, 1.32, -0.8]}>
        <sphereGeometry args={[0.125, 24, 24]} />
        <meshBasicMaterial color={accent} transparent opacity={0.82} />
      </mesh>
      <mesh position={[-2.05, 0.98, -0.8]}>
        <sphereGeometry args={[0.04, 16, 16]} />
        <meshBasicMaterial color={ink} transparent opacity={0.5} />
      </mesh>

      {/* Angular sculpture */}
      <mesh position={[1.55, 1.72, -2.4]} rotation={[0.4, 0.6, 0.2]}>
        <tetrahedronGeometry args={[0.38, 0]} />
        <meshPhysicalMaterial
          color={ink}
          roughness={0.12}
          metalness={0.5}
          transparent
          opacity={isLight ? 0.2 : 0.16}
        />
      </mesh>
      <mesh position={[1.55, 1.72, -2.4]} rotation={[0.4, 0.6, 0.2]}>
        <tetrahedronGeometry args={[0.48, 0]} />
        <meshBasicMaterial color={ink} wireframe transparent opacity={0.16} />
      </mesh>

      {/* Large wireframe icosahedron */}
      <mesh position={[-3.15, -0.65, -2.2]} rotation={[0.2, 0.5, 0.1]}>
        <icosahedronGeometry args={[0.98, 1]} />
        <meshBasicMaterial color={ink} wireframe transparent opacity={isLight ? 0.17 : 0.12} />
      </mesh>

      {/* Orbit ring */}
      <mesh ref={ringRef} position={[0.1, -1.85, -1.4]} rotation={[1.08, 0.15, 0.1]}>
        <torusGeometry args={[3.9, 0.008, 8, 160]} />
        <meshBasicMaterial color={ink} transparent opacity={isLight ? 0.24 : 0.18} />
      </mesh>
      <mesh ref={bandRef} position={[0.1, -1.85, -1.4]} rotation={[1.35, 0.55, 0.3]}>
        <torusGeometry args={[3.25, 0.006, 8, 160, Math.PI * 0.72]} />
        <meshBasicMaterial color={accent} transparent opacity={0.34} />
      </mesh>

      {/* Low floating fragment */}
      <mesh position={[0.25, -1.15, -0.9]} rotation={[0.2, 0.3, 0.5]}>
        <octahedronGeometry args={[0.22, 0]} />
        <meshBasicMaterial color={ink} wireframe transparent opacity={0.2} />
      </mesh>
    </group>
  );
}

function Scene({
  theme,
  reduced,
  lowPower,
}: {
  theme: Theme;
  reduced: boolean;
  lowPower: boolean;
}) {
  const isLight = theme === 'light';
  const accent = isLight ? '#a30f25' : '#f04a60';
  const pointerRef = useGlobalPointer();

  return (
    <>
      <ambientLight intensity={isLight ? 1.15 : 0.85} />
      <directionalLight position={[4, 4, 6]} intensity={isLight ? 2.4 : 1.8} color="#ffffff" />
      <pointLight position={[-3.4, 1.2, 2]} intensity={isLight ? 6 : 11} color={accent} />
      <pointLight position={[2.4, -2, 1]} intensity={isLight ? 3 : 7} color="#ffffff" />

      <FabricPlane theme={theme} reduced={reduced} pointerRef={pointerRef} />
      <FloatingGeometry theme={theme} reduced={reduced} pointerRef={pointerRef} />
      {!lowPower ? (
        <mesh position={[-0.85, 1.62, -3.1]}>
          <dodecahedronGeometry args={[0.3, 0]} />
          <meshBasicMaterial color={isLight ? '#1a1a1a' : '#ffffff'} wireframe transparent opacity={0.14} />
        </mesh>
      ) : null}
    </>
  );
}

/**
 * C. Shader-based flowing fabric and D. floating geometric objects.
 * Loaded dynamically; WebGL availability is checked by the parent.
 */
export default function FabricScene({ lowPower = false }: { lowPower?: boolean }) {
  const { theme } = useTheme();
  const prefersReduced = useReducedMotion();
  const reduced = Boolean(prefersReduced);
  const [visible, setVisible] = useState(true);

  useEffect(() => {
    const update = () => setVisible(!document.hidden);
    update();
    document.addEventListener('visibilitychange', update);
    return () => document.removeEventListener('visibilitychange', update);
  }, []);

  return (
    <Canvas
      className="ambient__three"
      dpr={[1, lowPower ? 1 : 1.35]}
      gl={{ alpha: true, antialias: !lowPower, powerPreference: 'high-performance' }}
      camera={{ position: [0, 0, 6.4], fov: 42 }}
      frameloop={reduced ? 'demand' : visible ? 'always' : 'never'}
      onCreated={({ gl }) => {
        gl.setClearColor(0x000000, 0);
      }}
      style={{ pointerEvents: 'none' }}
      aria-hidden="true"
    >
      <Scene theme={theme} reduced={reduced} lowPower={lowPower} />
    </Canvas>
  );
}
