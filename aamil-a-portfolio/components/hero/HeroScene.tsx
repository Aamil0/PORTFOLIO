'use client';

import { Canvas, useFrame } from '@react-three/fiber';
import { useEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import { useTheme, type Theme } from '@/components/theme/ThemeProvider';

const vertexShader = /* glsl */ `
  uniform float uTime;
  uniform float uAmp;
  varying vec3 vNormal;
  varying vec3 vViewDir;
  varying float vDisp;
  varying vec3 vLocal;

  float field(vec3 p, float t) {
    return sin(p.x * 2.3 + t * 0.85) * sin(p.y * 2.0 - t * 0.7) * 0.34
         + sin(p.z * 2.8 + t * 0.6) * 0.2
         + sin((p.x + p.y + p.z) * 1.7 + t * 0.55) * 0.16;
  }

  void main() {
    vec3 n = normalize(position);
    float d = field(n * 2.15, uTime);
    vec3 displaced = position + normal * d * uAmp;

    vLocal = displaced;
    vDisp = d;
    vNormal = normalize(normalMatrix * normal);
    vec4 mv = modelViewMatrix * vec4(displaced, 1.0);
    vViewDir = normalize(-mv.xyz);
    gl_Position = projectionMatrix * mv;
  }
`;

const fragmentShader = /* glsl */ `
  precision highp float;
  uniform vec3 uBase;
  uniform vec3 uRim;
  uniform vec3 uAccent;
  uniform float uTime;
  varying vec3 vNormal;
  varying vec3 vViewDir;
  varying float vDisp;
  varying vec3 vLocal;

  void main() {
    vec3 n = normalize(vNormal);
    float fresnel = pow(1.0 - clamp(dot(n, normalize(vViewDir)), 0.0, 1.0), 2.15);
    float diffuse = max(dot(n, normalize(vec3(0.45, 0.75, 0.5))), 0.0);
    float vein = smoothstep(0.55, 0.92, sin(vLocal.x * 3.2 + vLocal.y * 2.4 - uTime * 0.35 + vDisp * 4.0) * 0.5 + 0.5);

    vec3 col = uBase * (0.55 + diffuse * 0.85);
    col += uRim * fresnel * 0.72;
    col += uAccent * (vein * 0.26 + fresnel * 0.22);

    gl_FragColor = vec4(col, 1.0);
  }
`;

function InkSculpture({ theme, reduced }: { theme: Theme; reduced: boolean }) {
  const groupRef = useRef<THREE.Group>(null);
  const blobRef = useRef<THREE.Mesh>(null);
  const materialRef = useRef<THREE.ShaderMaterial>(null);
  const shellRef = useRef<THREE.Mesh>(null);
  const ringA = useRef<THREE.Mesh>(null);
  const ringB = useRef<THREE.Mesh>(null);
  const shardA = useRef<THREE.Mesh>(null);
  const shardB = useRef<THREE.Mesh>(null);
  const shardC = useRef<THREE.Mesh>(null);

  const isLight = theme === 'light';
  const ink = isLight ? '#161616' : '#f1efeb';
  const accent = isLight ? '#a30f25' : '#f04a60';

  const uniforms = useMemo(
    () => ({
      uTime: { value: reduced ? 2.4 : 0 },
      uAmp: { value: 0.16 },
      uBase: { value: new THREE.Color(isLight ? '#17171a' : '#0b0b0e') },
      uRim: { value: new THREE.Color(isLight ? '#d9d7d2' : '#f4f2ee') },
      uAccent: { value: new THREE.Color(isLight ? '#5c0713' : '#c3142d') },
    }),
    [isLight, reduced],
  );

  const particlePositions = useMemo(() => {
    const count = 190;
    const array = new Float32Array(count * 3);
    // Deterministic pseudo-random shell so the composition is stable.
    let seed = 1831;
    const rand = () => {
      seed = (seed * 16807) % 2147483647;
      return (seed - 1) / 2147483646;
    };
    for (let i = 0; i < count; i += 1) {
      const radius = 2.35 + rand() * 1.35;
      const theta = rand() * Math.PI * 2;
      const phi = Math.acos(2 * rand() - 1);
      array[i * 3] = radius * Math.sin(phi) * Math.cos(theta);
      array[i * 3 + 1] = radius * Math.sin(phi) * Math.sin(theta) * 0.82;
      array[i * 3 + 2] = radius * Math.cos(phi) * 0.7;
    }
    return array;
  }, []);

  useEffect(() => {
    const geometry = blobRef.current?.geometry;
    return () => {
      geometry?.dispose();
    };
  }, []);

  useFrame((state, delta) => {
    const material = materialRef.current;
    if (material && !reduced) {
      material.uniforms.uTime.value = state.clock.elapsedTime;
    }
    const group = groupRef.current;
    if (!group || reduced) return;

    const t = state.clock.elapsedTime;
    const px = state.pointer.x;
    const py = state.pointer.y;

    group.rotation.y += (px * 0.55 + Math.sin(t * 0.14) * 0.16 - group.rotation.y) * Math.min(1, delta * 2.1);
    group.rotation.x += (-py * 0.32 + Math.sin(t * 0.19) * 0.07 - group.rotation.x) * Math.min(1, delta * 2.1);
    group.position.y = Math.sin(t * 0.55) * 0.1 - 0.05;

    if (blobRef.current) blobRef.current.rotation.y += delta * 0.08;
    if (shellRef.current) {
      shellRef.current.rotation.y -= delta * 0.075;
      shellRef.current.rotation.x += delta * 0.022;
    }
    if (ringA.current) ringA.current.rotation.z += delta * 0.08;
    if (ringB.current) ringB.current.rotation.z -= delta * 0.055;
    if (shardA.current) {
      shardA.current.position.y = 1.78 + Math.sin(t * 0.7) * 0.16;
      shardA.current.rotation.x += delta * 0.2;
      shardA.current.rotation.y += delta * 0.16;
    }
    if (shardB.current) {
      shardB.current.position.y = -1.65 + Math.cos(t * 0.6) * 0.14;
      shardB.current.rotation.z += delta * 0.18;
    }
    if (shardC.current) {
      shardC.current.position.x = 1.95 + Math.sin(t * 0.46) * 0.14;
      shardC.current.rotation.y -= delta * 0.22;
    }
  });

  return (
    <group ref={groupRef} rotation={[0.08, 0.42, -0.1]} position={[0, -0.05, 0]}>
      {/* Ink core */}
      <mesh ref={blobRef}>
        <sphereGeometry args={[1.4, 96, 96]} />
        <shaderMaterial
          ref={materialRef}
          vertexShader={vertexShader}
          fragmentShader={fragmentShader}
          uniforms={uniforms}
        />
      </mesh>

      {/* Wire shell */}
      <mesh ref={shellRef} rotation={[0.4, 0.2, 0.1]}>
        <icosahedronGeometry args={[2.06, 1]} />
        <meshBasicMaterial color={ink} wireframe transparent opacity={isLight ? 0.22 : 0.15} />
      </mesh>

      {/* Orbit rings */}
      <mesh ref={ringA} rotation={[1.18, 0.15, 0.36]}>
        <torusGeometry args={[2.32, 0.007, 8, 160]} />
        <meshBasicMaterial color={ink} transparent opacity={isLight ? 0.35 : 0.25} />
      </mesh>
      <mesh ref={ringB} rotation={[1.38, 0.6, 0.12]}>
        <torusGeometry args={[2.62, 0.01, 8, 160, Math.PI * 0.74]} />
        <meshBasicMaterial color={accent} transparent opacity={0.78} />
      </mesh>

      {/* Floating shards */}
      <mesh ref={shardA} position={[1.5, 1.78, 0.5]} rotation={[0.4, 0.2, 0.3]}>
        <tetrahedronGeometry args={[0.2, 0]} />
        <meshStandardMaterial color={ink} metalness={0.7} roughness={0.25} transparent opacity={0.72} />
      </mesh>
      <mesh ref={shardB} position={[-1.85, -1.65, 0.9]} rotation={[0.2, 0.6, 0.1]}>
        <octahedronGeometry args={[0.18, 0]} />
        <meshStandardMaterial color={accent} metalness={0.4} roughness={0.3} />
      </mesh>
      <mesh ref={shardC} position={[1.95, -0.15, -0.8]} rotation={[0.5, 0.1, 0.4]}>
        <tetrahedronGeometry args={[0.15, 0]} />
        <meshBasicMaterial color={ink} wireframe transparent opacity={0.55} />
      </mesh>

      {/* Dust */}
      <points>
        <bufferGeometry>
          <bufferAttribute attach="attributes-position" args={[particlePositions, 3]} />
        </bufferGeometry>
        <pointsMaterial
          color={ink}
          size={0.022}
          sizeAttenuation
          transparent
          opacity={isLight ? 0.4 : 0.5}
          depthWrite={false}
        />
      </points>
    </group>
  );
}

export default function HeroScene({
  active = true,
  reduced = false,
}: {
  active?: boolean;
  reduced?: boolean;
}) {
  const { theme } = useTheme();
  return (
    <Canvas
      className="hero-scene"
      dpr={[1, 1.7]}
      gl={{ alpha: true, antialias: true, powerPreference: 'high-performance' }}
      camera={{ position: [0, 0, 7.2], fov: 40 }}
      frameloop={reduced ? 'demand' : active ? 'always' : 'never'}
      onCreated={({ gl }) => {
        gl.setClearColor(0x000000, 0);
      }}
      aria-label="Interactive three-dimensional ink sculpture"
      role="img"
    >
      <ambientLight intensity={theme === 'light' ? 1.1 : 0.7} />
      <directionalLight position={[3, 4, 5]} intensity={theme === 'light' ? 2.2 : 1.7} color="#ffffff" />
      <pointLight
        position={[-3, -1.5, 2.5]}
        intensity={theme === 'light' ? 5 : 11}
        color={theme === 'light' ? '#a30f25' : '#f04a60'}
      />
      <InkSculpture theme={theme} reduced={reduced} />
    </Canvas>
  );
}
