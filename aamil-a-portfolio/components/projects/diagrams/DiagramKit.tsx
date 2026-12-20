'use client';

import { Canvas, useFrame } from '@react-three/fiber';
import { useReducedMotion } from 'framer-motion';
import {
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from 'react';
import * as THREE from 'three';
import type { Theme } from '@/components/theme/ThemeProvider';
import { useInView } from '@/lib/hooks/useInView';
import { hasWebGL } from '@/lib/webgl';
import { WebGLBoundary } from '@/components/ui/WebGLBoundary';

export type Vec3 = [number, number, number];

export type DiagramPalette = {
  ink: string;
  dim: string;
  accent: string;
  accentSoft: string;
  surface: string;
  glass: string;
  grid: string;
};

export function getDiagramPalette(theme: Theme): DiagramPalette {
  if (theme === 'light') {
    return {
      ink: '#141414',
      dim: '#8b8b8b',
      accent: '#a30f25',
      accentSoft: '#c96a76',
      surface: '#e9e5df',
      glass: '#ffffff',
      grid: '#9a9a9a',
    };
  }
  return {
    ink: '#f4f2ee',
    dim: '#7a7a7a',
    accent: '#f04a60',
    accentSoft: '#a30f25',
    surface: '#181818',
    glass: '#0d0d0d',
    grid: '#4a4a4a',
  };
}

/* -------------------------------------------------------------------------- */
/* Canvas wrapper with WebGL detection, viewport pausing and fallback          */
/* -------------------------------------------------------------------------- */

type DiagramCanvasProps = {
  children: ReactNode;
  fallback: ReactNode;
  camera?: Vec3;
  fov?: number;
};

export function DiagramCanvas({ children, fallback, camera = [0, 0.15, 6.5], fov = 40 }: DiagramCanvasProps) {
  const wrapRef = useRef<HTMLDivElement>(null);
  const inView = useInView(wrapRef, { rootMargin: '120px' });
  const prefersReduced = useReducedMotion();
  const reduced = Boolean(prefersReduced);
  const [webgl, setWebgl] = useState<boolean | null>(null);

  useEffect(() => {
    setWebgl(hasWebGL());
  }, []);

  if (webgl === null) {
    return <div ref={wrapRef} className="diagram-canvas diagram-canvas--pending" aria-hidden="true" />;
  }

  if (!webgl) {
    return (
      <div ref={wrapRef} className="diagram-canvas">
        {fallback}
      </div>
    );
  }

  return (
    <div ref={wrapRef} className="diagram-canvas">
      <WebGLBoundary fallback={fallback}>
        <Canvas
          dpr={[1, 1.6]}
          gl={{ alpha: true, antialias: true, powerPreference: 'high-performance' }}
          camera={{ position: camera, fov }}
          frameloop={reduced ? 'demand' : inView ? 'always' : 'never'}
          onCreated={({ gl }) => {
            gl.setClearColor(0x000000, 0);
          }}
          aria-hidden="true"
        >
          {children}
        </Canvas>
      </WebGLBoundary>
    </div>
  );
}

export function DiagramFallback({
  label,
  nodes,
  activeStep,
}: {
  label: string;
  nodes: string[];
  activeStep: number;
}) {
  return (
    <div className="diagram-fallback" role="img" aria-label={`${label} static system map`}>
      <p className="diagram-fallback__label">STATIC SYSTEM MAP · 3D VIEW UNAVAILABLE</p>
      <ol className="diagram-fallback__flow">
        {nodes.map((node, index) => (
          <li key={node} className={index === activeStep ? 'is-active' : ''}>
            <span>{String(index + 1).padStart(2, '0')}</span>
            {node}
          </li>
        ))}
      </ol>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* Geometry helpers                                                            */
/* -------------------------------------------------------------------------- */

export function Line3D({
  a,
  b,
  color = '#ffffff',
  opacity = 0.3,
  dashed = false,
}: {
  a: Vec3;
  b: Vec3;
  color?: string;
  opacity?: number;
  dashed?: boolean;
}) {
  const line = useMemo(() => {
    const geometry = new THREE.BufferGeometry().setFromPoints([
      new THREE.Vector3(a[0], a[1], a[2]),
      new THREE.Vector3(b[0], b[1], b[2]),
    ]);
    const material = dashed
      ? new THREE.LineDashedMaterial({
          color,
          transparent: true,
          opacity,
          dashSize: 0.12,
          gapSize: 0.08,
          depthWrite: false,
        })
      : new THREE.LineBasicMaterial({ color, transparent: true, opacity, depthWrite: false });
    const object = new THREE.Line(geometry, material);
    if (dashed) object.computeLineDistances();
    return object;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [a[0], a[1], a[2], b[0], b[1], b[2], color, opacity, dashed]);

  useEffect(
    () => () => {
      line.geometry.dispose();
      (line.material as THREE.Material).dispose();
    },
    [line],
  );

  return <primitive object={line} />;
}

export function Curve3D({
  points,
  color = '#ffffff',
  opacity = 0.4,
  dashed = false,
}: {
  points: Vec3[];
  color?: string;
  opacity?: number;
  dashed?: boolean;
}) {
  const key = points.map((point) => point.join(',')).join('|');
  const line = useMemo(() => {
    const curve = new THREE.CatmullRomCurve3(
      points.map((point) => new THREE.Vector3(point[0], point[1], point[2])),
      false,
      'catmullrom',
      0.4,
    );
    const geometry = new THREE.BufferGeometry().setFromPoints(curve.getPoints(72));
    const material = dashed
      ? new THREE.LineDashedMaterial({
          color,
          transparent: true,
          opacity,
          dashSize: 0.1,
          gapSize: 0.08,
          depthWrite: false,
        })
      : new THREE.LineBasicMaterial({ color, transparent: true, opacity, depthWrite: false });
    const object = new THREE.Line(geometry, material);
    if (dashed) object.computeLineDistances();
    return object;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key, color, opacity, dashed]);

  useEffect(
    () => () => {
      line.geometry.dispose();
      (line.material as THREE.Material).dispose();
    },
    [line],
  );

  return <primitive object={line} />;
}

export function Bone3D({
  a,
  b,
  color = '#ffffff',
  opacity = 0.8,
  radius = 0.018,
}: {
  a: Vec3;
  b: Vec3;
  color?: string;
  opacity?: number;
  radius?: number;
}) {
  const { mid, quat, length } = useMemo(() => {
    const start = new THREE.Vector3(a[0], a[1], a[2]);
    const end = new THREE.Vector3(b[0], b[1], b[2]);
    const direction = new THREE.Vector3().subVectors(end, start);
    const len = Math.max(0.001, direction.length());
    const middle = new THREE.Vector3().addVectors(start, end).multiplyScalar(0.5);
    const quaternion = new THREE.Quaternion().setFromUnitVectors(
      new THREE.Vector3(0, 1, 0),
      direction.clone().normalize(),
    );
    return {
      mid: [middle.x, middle.y, middle.z] as Vec3,
      quat: quaternion,
      length: len,
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [a[0], a[1], a[2], b[0], b[1], b[2]]);

  return (
    <group position={mid} quaternion={quat}>
      <mesh>
        <cylinderGeometry args={[radius, radius, length, 8, 1]} />
        <meshBasicMaterial color={color} transparent opacity={opacity} depthWrite={false} />
      </mesh>
    </group>
  );
}

export function EdgesBox({
  args,
  position = [0, 0, 0],
  rotation = [0, 0, 0],
  color = '#ffffff',
  opacity = 0.4,
}: {
  args: Vec3;
  position?: Vec3;
  rotation?: Vec3;
  color?: string;
  opacity?: number;
}) {
  const edges = useMemo(() => {
    const geometry = new THREE.BoxGeometry(args[0], args[1], args[2]);
    const edgeGeometry = new THREE.EdgesGeometry(geometry);
    geometry.dispose();
    const material = new THREE.LineBasicMaterial({ color, transparent: true, opacity, depthWrite: false });
    return new THREE.LineSegments(edgeGeometry, material);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [args[0], args[1], args[2], color, opacity]);

  useEffect(
    () => () => {
      edges.geometry.dispose();
      (edges.material as THREE.Material).dispose();
    },
    [edges],
  );

  return (
    <group position={position} rotation={rotation}>
      <primitive object={edges} />
    </group>
  );
}

export function GridFloor({
  y = -1.7,
  width = 8,
  depth = 6,
  divisions = 8,
  color = '#777777',
  opacity = 0.12,
}: {
  y?: number;
  width?: number;
  depth?: number;
  divisions?: number;
  color?: string;
  opacity?: number;
}) {
  const grid = useMemo(() => {
    const positions: number[] = [];
    for (let i = 0; i <= divisions; i += 1) {
      const x = -width / 2 + (width * i) / divisions;
      positions.push(x, 0, -depth / 2, x, 0, depth / 2);
      const z = -depth / 2 + (depth * i) / divisions;
      positions.push(-width / 2, 0, z, width / 2, 0, z);
    }
    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
    const material = new THREE.LineBasicMaterial({ color, transparent: true, opacity, depthWrite: false });
    return new THREE.LineSegments(geometry, material);
  }, [width, depth, divisions, color, opacity]);

  useEffect(
    () => () => {
      grid.geometry.dispose();
      (grid.material as THREE.Material).dispose();
    },
    [grid],
  );

  return (
    <group position={[0, y, 0]}>
      <primitive object={grid} />
    </group>
  );
}

export function Ring3D({
  position = [0, 0, 0],
  rotation = [0, 0, 0],
  radius = 0.4,
  tube = 0.01,
  color = '#ffffff',
  opacity = 0.4,
  arc = Math.PI * 2,
}: {
  position?: Vec3;
  rotation?: Vec3;
  radius?: number;
  tube?: number;
  color?: string;
  opacity?: number;
  arc?: number;
}) {
  return (
    <mesh position={position} rotation={rotation}>
      <torusGeometry args={[radius, tube, 8, 96, arc]} />
      <meshBasicMaterial color={color} transparent opacity={opacity} depthWrite={false} />
    </mesh>
  );
}

/** Point-light halo plus a filled core dot. */
export function GlowDot({
  position,
  color,
  size = 0.09,
  opacity = 1,
}: {
  position: Vec3;
  color: string;
  size?: number;
  opacity?: number;
}) {
  return (
    <group position={position}>
      <mesh>
        <sphereGeometry args={[size, 20, 20]} />
        <meshBasicMaterial color={color} transparent opacity={opacity} />
      </mesh>
      <mesh>
        <sphereGeometry args={[size * 2.5, 16, 16]} />
        <meshBasicMaterial color={color} transparent opacity={opacity * 0.14} depthWrite={false} />
      </mesh>
    </group>
  );
}

/** Expanding wave ring used for anomalies, SOS pulses and signals. */
export function PulseRing({
  position = [0, 0, 0],
  rotation = [0, 0, 0],
  radius = 0.36,
  tube = 0.014,
  color = '#f04a60',
  speed = 1.1,
  maxScale = 2,
  active = true,
}: {
  position?: Vec3;
  rotation?: Vec3;
  radius?: number;
  tube?: number;
  color?: string;
  speed?: number;
  maxScale?: number;
  active?: boolean;
}) {
  const meshRef = useRef<THREE.Mesh>(null);
  const materialRef = useRef<THREE.MeshBasicMaterial>(null);
  const prefersReduced = useReducedMotion();
  const reduced = Boolean(prefersReduced);

  useFrame((state) => {
    const mesh = meshRef.current;
    const material = materialRef.current;
    if (!mesh || !material) return;
    if (!active) {
      mesh.visible = false;
      return;
    }
    mesh.visible = true;
    if (reduced) {
      mesh.scale.setScalar(1);
      material.opacity = 0.5;
      return;
    }
    const progress = (state.clock.elapsedTime * speed) % 1;
    mesh.scale.setScalar(1 + progress * (maxScale - 1));
    material.opacity = (1 - progress) * 0.75;
  });

  return (
    <mesh ref={meshRef} position={position} rotation={rotation}>
      <torusGeometry args={[radius, tube, 8, 72]} />
      <meshBasicMaterial ref={materialRef} color={color} transparent opacity={0.5} depthWrite={false} />
    </mesh>
  );
}

/** Small circular arrow used for camera angle suggestions. */
export function ArcArrow({
  position,
  rotation = [0, 0, 0],
  radius = 0.8,
  color = '#f04a60',
  opacity = 0.6,
}: {
  position: Vec3;
  rotation?: Vec3;
  radius?: number;
  color?: string;
  opacity?: number;
}) {
  return (
    <group position={position} rotation={rotation}>
      <Ring3D radius={radius} tube={0.012} color={color} opacity={opacity} arc={Math.PI * 0.7} rotation={[0, 0, -0.4]} />
      <mesh position={[radius * Math.cos(Math.PI * 0.3), radius * Math.sin(Math.PI * 0.3), 0]} rotation={[0, 0, -0.5]}>
        <coneGeometry args={[0.055, 0.14, 10]} />
        <meshBasicMaterial color={color} transparent opacity={opacity} />
      </mesh>
    </group>
  );
}
