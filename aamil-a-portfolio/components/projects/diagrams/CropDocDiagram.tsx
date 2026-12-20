'use client';

import { useFrame } from '@react-three/fiber';
import { useReducedMotion } from 'framer-motion';
import { useEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import type { Theme } from '@/components/theme/ThemeProvider';
import {
  Curve3D,
  DiagramCanvas,
  DiagramFallback,
  EdgesBox,
  getDiagramPalette,
  GlowDot,
  GridFloor,
  Line3D,
  PulseRing,
  Ring3D,
  type Vec3,
} from './DiagramKit';

const LEAF_POSITION: Vec3 = [-1.72, 0.02, 0];

function makeLeafGeometry(): THREE.ShapeGeometry {
  const shape = new THREE.Shape();
  shape.moveTo(0, -1.42);
  shape.bezierCurveTo(1.02, -0.95, 1.16, 0.5, 0, 1.48);
  shape.bezierCurveTo(-1.16, 0.5, -1.02, -0.95, 0, -1.42);
  return new THREE.ShapeGeometry(shape, 36);
}

function makeLeafOutline(): THREE.BufferGeometry {
  const shape = new THREE.Shape();
  shape.moveTo(0, -1.42);
  shape.bezierCurveTo(1.02, -0.95, 1.16, 0.5, 0, 1.48);
  shape.bezierCurveTo(-1.16, 0.5, -1.02, -0.95, 0, -1.42);
  const geometry = new THREE.BufferGeometry().setFromPoints(shape.getPoints(72));
  return geometry;
}

function Leaf({ palette, step }: { palette: ReturnType<typeof getDiagramPalette>; step: number }) {
  const geometry = useMemo(makeLeafGeometry, []);
  const outline = useMemo(makeLeafOutline, []);

  useEffect(
    () => () => {
      geometry.dispose();
      outline.dispose();
    },
    [geometry, outline],
  );

  const outlineLine = useMemo(
    () =>
      new THREE.LineLoop(
        outline,
        new THREE.LineBasicMaterial({
          color: palette.ink,
          transparent: true,
          opacity: step === 0 ? 0.9 : 0.5,
          depthWrite: false,
        }),
      ),
    [outline, palette.ink, step],
  );

  useEffect(
    () => () => {
      (outlineLine.material as THREE.Material).dispose();
    },
    [outlineLine],
  );

  const spots: Array<{ pos: Vec3; size: number }> = [
    { pos: [0.3, 0.38, 0.035], size: 0.19 },
    { pos: [-0.27, -0.32, 0.035], size: 0.14 },
    { pos: [0.3, -0.68, 0.035], size: 0.11 },
  ];

  return (
    <group position={LEAF_POSITION} rotation={[0, 0, -0.22]}>
      <mesh geometry={geometry}>
        <meshPhysicalMaterial
          color={palette.surface}
          roughness={0.62}
          metalness={0.08}
          side={THREE.DoubleSide}
          transparent
          opacity={step === 0 ? 0.96 : 0.86}
        />
      </mesh>
      <primitive object={outlineLine} position={[0, 0, 0.02]} />

      {/* Midrib and veins */}
      <Line3D a={[0, -1.15, 0.045]} b={[0, 0, 0.045]} color={palette.ink} opacity={step >= 1 ? 0.6 : 0.35} />
      <Line3D a={[0, 0, 0.045]} b={[0, 1.18, 0.045]} color={palette.ink} opacity={step >= 1 ? 0.6 : 0.35} />
      {(
        [
          [[0, 0.62, 0.045], [0.66, 0.86, 0.045]],
          [[0, 0.62, 0.045], [-0.66, 0.86, 0.045]],
          [[0, 0.16, 0.045], [0.78, 0.32, 0.045]],
          [[0, 0.16, 0.045], [-0.78, 0.32, 0.045]],
          [[0, -0.32, 0.045], [0.7, -0.52, 0.045]],
          [[0, -0.32, 0.045], [-0.7, -0.52, 0.045]],
          [[0, -0.78, 0.045], [0.46, -0.98, 0.045]],
          [[0, -0.78, 0.045], [-0.46, -0.98, 0.045]],
        ] as [Vec3, Vec3][]
      ).map(([a, b], index) => (
        <Line3D key={index} a={a} b={b} color={palette.ink} opacity={0.26} />
      ))}

      {/* Detected spots */}
      {spots.map((spot, index) => (
        <group key={index} position={spot.pos}>
          <mesh>
            <circleGeometry args={[spot.size, 32]} />
            <meshBasicMaterial
              color={palette.accent}
              transparent
              opacity={step >= 2 ? 0.85 : 0.34}
              depthWrite={false}
            />
          </mesh>
          <Ring3D
            radius={spot.size * 1.35}
            tube={0.012}
            color={palette.accent}
            opacity={step >= 2 ? 0.95 : 0.25}
          />
          <PulseRing
            radius={spot.size * 1.5}
            color={palette.accent}
            active={step >= 2}
            speed={1.1 + index * 0.16}
            maxScale={1.9}
          />
        </group>
      ))}

      {/* Capture / scan brackets */}
      {(
        [
          [-1.35, 1.62],
          [1.35, 1.62],
          [-1.35, -1.62],
          [1.35, -1.62],
        ] as Array<[number, number]>
      ).map(([x, y], index) => {
        const dx = x > 0 ? -0.32 : 0.32;
        const dy = y > 0 ? -0.32 : 0.32;
        return (
          <group key={index}>
            <Line3D a={[x, y, 0.1]} b={[x + dx, y, 0.1]} color={step === 0 ? palette.accent : palette.ink} opacity={step === 0 ? 0.9 : 0.3} />
            <Line3D a={[x, y, 0.1]} b={[x, y + dy, 0.1]} color={step === 0 ? palette.accent : palette.ink} opacity={step === 0 ? 0.9 : 0.3} />
          </group>
        );
      })}

      {/* Detection grid overlay */}
      {[-0.86, -0.43, 0, 0.43, 0.86].map((offset) => (
        <group key={`grid-${offset}`}>
          <Line3D a={[offset, -1.25, 0.07]} b={[offset, 1.25, 0.07]} color={palette.accent} opacity={step === 1 ? 0.24 : 0.06} />
          <Line3D a={[-0.92, offset, 0.07]} b={[0.92, offset, 0.07]} color={palette.accent} opacity={step === 1 ? 0.24 : 0.06} />
        </group>
      ))}
    </group>
  );
}

function Scene({ step, theme }: { step: number; theme: Theme }) {
  const palette = useMemo(() => getDiagramPalette(theme), [theme]);
  const reduced = Boolean(useReducedMotion());
  const rootRef = useRef<THREE.Group>(null);
  const scanRef = useRef<THREE.Mesh>(null);
  const scanMatRef = useRef<THREE.MeshBasicMaterial>(null);
  const pillRef = useRef<THREE.Group>(null);

  const capture = step === 0;
  const read = step === 1;
  const diagnose = step === 2;
  const treat = step === 3;

  useFrame((state, delta) => {
    const root = rootRef.current;
    if (!root || reduced) return;
    const t = state.clock.elapsedTime;
    root.rotation.y += (state.pointer.x * 0.18 + Math.sin(t * 0.14) * 0.06 - root.rotation.y) * Math.min(1, delta * 1.8);
    root.rotation.x += (-state.pointer.y * 0.07 - root.rotation.x) * Math.min(1, delta * 1.8);

    if (scanRef.current) {
      scanRef.current.position.y = Math.sin(t * 1.05) * 1.12;
    }
    if (scanMatRef.current) {
      scanMatRef.current.opacity = 0.65 + Math.sin(t * 3) * 0.15;
    }
    if (pillRef.current) {
      pillRef.current.position.x = 1.78 + Math.cos(t * 1.2) * 0.08;
    }
  });

  const processNodes: Array<{ pos: Vec3; color: string; active: boolean }> = [
    { pos: [-0.38, 0.78, 0.15], color: read ? palette.accent : palette.ink, active: read },
    { pos: [-0.2, 0.02, 0.3], color: read ? palette.accent : palette.ink, active: read },
    { pos: [-0.38, -0.74, 0.05], color: diagnose ? palette.accent : palette.ink, active: diagnose },
  ];

  return (
    <group ref={rootRef}>
      <GridFloor y={-1.75} width={7.6} depth={5} divisions={8} color={palette.grid} opacity={0.1} />

      <Leaf palette={palette} step={step} />

      {/* Scan bar sweeping across the leaf */}
      <group position={LEAF_POSITION} rotation={[0, 0, -0.22]}>
        <mesh ref={scanRef} position={[0, 0, 0.13]}>
          <planeGeometry args={[2.45, 0.026]} />
          <meshBasicMaterial
            ref={scanMatRef}
            color={palette.accent}
            transparent
            opacity={read ? 0.8 : 0.12}
            depthWrite={false}
            side={THREE.DoubleSide}
          />
        </mesh>
        <mesh position={[0, 0, 0.12]}>
          <planeGeometry args={[2.45, 0.24]} />
          <meshBasicMaterial color={palette.accent} transparent opacity={read ? 0.09 : 0.01} depthWrite={false} side={THREE.DoubleSide} />
        </mesh>
      </group>

      {/* Upload / capture arrow */}
      <group position={[-2.95, 1.25, 0.1]}>
        <Line3D a={[0, -0.32, 0]} b={[0, 0.2, 0]} color={capture ? palette.accent : palette.ink} opacity={capture ? 0.85 : 0.25} />
        <Line3D a={[0, 0.2, 0]} b={[-0.16, 0.03, 0]} color={capture ? palette.accent : palette.ink} opacity={capture ? 0.85 : 0.25} />
        <Line3D a={[0, 0.2, 0]} b={[0.16, 0.03, 0]} color={capture ? palette.accent : palette.ink} opacity={capture ? 0.85 : 0.25} />
        <Line3D a={[-0.24, 0.24, 0]} b={[0.24, 0.24, 0]} color={capture ? palette.accent : palette.ink} opacity={capture ? 0.85 : 0.25} />
        <Line3D a={[-0.24, 0.24, 0]} b={[-0.24, 0.12, 0]} color={capture ? palette.accent : palette.ink} opacity={capture ? 0.85 : 0.25} />
        <Line3D a={[0.24, 0.24, 0]} b={[0.24, 0.12, 0]} color={capture ? palette.accent : palette.ink} opacity={capture ? 0.85 : 0.25} />
        <PulseRing radius={0.34} color={palette.accent} active={capture} speed={1} maxScale={1.8} />
      </group>

      {/* Image processing nodes */}
      {processNodes.map((node, index) => (
        <group key={index} position={node.pos}>
          <mesh rotation={[0.3, 0.4, 0.2]}>
            <boxGeometry args={[0.3, 0.3, 0.3]} />
            <meshBasicMaterial color={node.color} wireframe={!node.active} transparent opacity={node.active ? 0.9 : 0.36} />
          </mesh>
          <EdgesBox args={[0.4, 0.4, 0.4]} color={node.color} opacity={node.active ? 0.7 : 0.2} rotation={[0.3, 0.4, 0.2]} />
          <PulseRing radius={0.32} color={palette.accent} active={node.active} speed={0.95 + index * 0.12} maxScale={1.8} />
        </group>
      ))}

      {/* Data flow from leaf to processor */}
      <Curve3D
        points={[
          [-0.28, 0.15, 0.2],
          [-0.72, 0.3, 0.35],
          [-0.42, 0.64, 0.25],
          [-0.38, 0.72, 0.18],
        ]}
        color={read ? palette.accent : palette.ink}
        opacity={read ? 0.85 : 0.18}
        dashed={!read}
      />
      <Curve3D
        points={[
          [-0.28, -0.1, 0.2],
          [-0.68, -0.25, 0.4],
          [-0.38, -0.18, 0.35],
          [-0.24, 0.0, 0.3],
        ]}
        color={read ? palette.accent : palette.ink}
        opacity={read ? 0.6 : 0.14}
        dashed={!read}
      />

      {/* Processing-to-diagnosis path */}
      <Curve3D
        points={[
          [-0.12, -0.08, 0.32],
          [0.15, -0.38, 0.38],
          [0.28, -0.64, 0.2],
          [0.66, -0.58, 0.15],
        ]}
        color={diagnose ? palette.accent : palette.ink}
        opacity={diagnose ? 0.9 : 0.16}
        dashed={!diagnose}
      />

      {/* Result panel card */}
      <group position={[1.56, 0.64, 0.05]} rotation={[0, -0.16, 0]}>
        <mesh>
          <boxGeometry args={[1.58, 1.2, 0.1]} />
          <meshPhysicalMaterial
            color={palette.glass}
            roughness={0.2}
            metalness={0.45}
            transparent
            opacity={diagnose ? 0.95 : 0.78}
          />
        </mesh>
        <EdgesBox
          args={[1.6, 1.22, 0.12]}
          color={diagnose ? palette.accent : palette.ink}
          opacity={diagnose ? 0.8 : 0.26}
        />

        {/* Abstract result: image thumbnail, heading bar, confidence-like abstract bars (no numbers) */}
        <mesh position={[-0.44, 0.1, 0.06]}>
          <planeGeometry args={[0.46, 0.62]} />
          <meshBasicMaterial color={diagnose ? palette.accent : palette.ink} transparent opacity={diagnose ? 0.35 : 0.18} />
        </mesh>
        <mesh position={[-0.44, 0.1, 0.065]}>
          <ringGeometry args={[0.06, 0.12, 24]} />
          <meshBasicMaterial color={palette.ink} transparent opacity={0.7} />
        </mesh>
        <mesh position={[0.27, 0.34, 0.06]}>
          <planeGeometry args={[0.66, 0.07]} />
          <meshBasicMaterial color={palette.ink} transparent opacity={0.7} />
        </mesh>
        <mesh position={[0.17, 0.17, 0.06]}>
          <planeGeometry args={[0.46, 0.05]} />
          <meshBasicMaterial color={palette.ink} transparent opacity={0.35} />
        </mesh>
        <mesh position={[0.22, 0.02, 0.06]}>
          <planeGeometry args={[0.56, 0.05]} />
          <meshBasicMaterial color={diagnose ? palette.accent : palette.ink} transparent opacity={diagnose ? 0.85 : 0.35} />
        </mesh>
        <mesh position={[0.17, -0.14, 0.06]}>
          <planeGeometry args={[0.46, 0.05]} />
          <meshBasicMaterial color={palette.ink} transparent opacity={0.3} />
        </mesh>
        <GlowDot position={[0.62, 0.44, 0.08]} color={diagnose ? palette.accent : palette.ink} size={0.055} opacity={diagnose ? 1 : 0.4} />
        <PulseRing radius={0.42} color={palette.accent} active={diagnose} speed={1.05} maxScale={1.55} />
      </group>

      {/* Flow from processor to result panel */}
      <Curve3D
        points={[
          [-0.02, 0.12, 0.28],
          [0.3, 0.42, 0.4],
          [0.58, 0.52, 0.22],
          [0.8, 0.6, 0.12],
        ]}
        color={diagnose ? palette.accent : palette.ink}
        opacity={diagnose ? 0.9 : 0.16}
        dashed={!diagnose}
      />

      {/* Result to treatment paths */}
      <Curve3D
        points={[
          [1.62, 0.05, 0.12],
          [1.78, -0.15, 0.25],
          [1.82, -0.32, 0.2],
        ]}
        color={treat ? palette.accent : palette.ink}
        opacity={treat ? 0.9 : 0.14}
        dashed={!treat}
      />
      <group ref={pillRef} position={[1.78, -0.22, 0.24]}>
        <GlowDot position={[0, 0, 0]} color={treat ? palette.accent : palette.ink} size={0.05} opacity={treat ? 1 : 0.35} />
      </group>

      {/* Affordable treatment cards */}
      {[0, 1].map((index) => {
        const y = -0.5 - index * 0.62;
        return (
          <group key={index} position={[1.56, y, 0.08]} rotation={[0, -0.16, 0]}>
            <mesh>
              <boxGeometry args={[1.5, 0.5, 0.08]} />
              <meshPhysicalMaterial
                color={palette.glass}
                roughness={0.22}
                metalness={0.4}
                transparent
                opacity={treat ? 0.95 : 0.6}
              />
            </mesh>
            <EdgesBox args={[1.52, 0.52, 0.1]} color={treat ? palette.accent : palette.ink} opacity={treat ? 0.72 : 0.18} />
            <GlowDot position={[-0.56, 0, 0.07]} color={treat ? palette.accent : palette.ink} size={0.06} opacity={treat ? 1 : 0.35} />
            <mesh position={[0.04, 0.08, 0.055]}>
              <planeGeometry args={[0.72, 0.055]} />
              <meshBasicMaterial color={palette.ink} transparent opacity={treat ? 0.7 : 0.28} />
            </mesh>
            <mesh position={[-0.06, -0.09, 0.055]}>
              <planeGeometry args={[0.52, 0.045]} />
              <meshBasicMaterial color={palette.ink} transparent opacity={treat ? 0.35 : 0.14} />
            </mesh>
            {treat ? (
              <>
                <Line3D a={[0.56, -0.02, 0.07]} b={[0.62, -0.09, 0.07]} color={palette.accent} opacity={0.95} />
                <Line3D a={[0.62, -0.09, 0.07]} b={[0.72, 0.06, 0.07]} color={palette.accent} opacity={0.95} />
              </>
            ) : null}
          </group>
        );
      })}
    </group>
  );
}

export function CropDocDiagram({ step, theme }: { step: number; theme: Theme }) {
  return (
    <DiagramCanvas
      camera={[0, 0.1, 6.7]}
      fov={41}
      fallback={
        <DiagramFallback
          label="CROPDOC"
          nodes={['Capture or upload a crop photo', 'Scan the image', 'Identify the likely disease', 'Suggest affordable treatment']}
          activeStep={step}
        />
      }
    >
      <Scene step={step} theme={theme} />
    </DiagramCanvas>
  );
}
