'use client';

import { useFrame } from '@react-three/fiber';
import { useReducedMotion } from 'framer-motion';
import { useEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import type { Theme } from '@/components/theme/ThemeProvider';
import {
  Bone3D,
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

const JOINTS = {
  head: [0, 1.32, 0],
  neck: [0, 1.02, 0],
  shoulderL: [-0.38, 0.9, 0],
  shoulderR: [0.38, 0.9, 0],
  elbowL: [-0.58, 0.5, 0.06],
  elbowR: [0.58, 0.58, 0.06],
  wristL: [-0.5, 0.1, 0.16],
  wristR: [0.62, 1.08, 0.16],
  hip: [0, 0.05, 0],
  hipL: [-0.2, 0.02, 0],
  hipR: [0.2, 0.02, 0],
  kneeL: [-0.23, -0.78, 0.05],
  kneeR: [0.23, -0.78, 0.05],
  ankleL: [-0.25, -1.56, 0],
  ankleR: [0.25, -1.56, 0],
} as const;

type JointKey = keyof typeof JOINTS;
const vec = (key: JointKey): Vec3 => [...JOINTS[key]] as Vec3;

const BONES: Array<[JointKey, JointKey]> = [
  ['neck', 'shoulderL'],
  ['neck', 'shoulderR'],
  ['shoulderL', 'elbowL'],
  ['elbowL', 'wristL'],
  ['shoulderR', 'elbowR'],
  ['elbowR', 'wristR'],
  ['neck', 'hip'],
  ['hip', 'hipL'],
  ['hip', 'hipR'],
  ['hipL', 'kneeL'],
  ['kneeL', 'ankleL'],
  ['hipR', 'kneeR'],
  ['kneeR', 'ankleR'],
];

const CAMERA_POS: Vec3 = [-2.25, 0.48, 2.05];
const FRAME_CORNERS: Vec3[] = [
  [-1.02, -1.5, -0.25],
  [1.02, -1.5, -0.25],
  [1.02, 1.55, -0.25],
  [-1.02, 1.55, -0.25],
];

function CameraModel({
  ink,
  accent,
  active,
  opacity = 1,
  wire = false,
}: {
  ink: string;
  accent: string;
  active: boolean;
  opacity?: number;
  wire?: boolean;
}) {
  const color = active ? accent : ink;
  return (
    <group position={CAMERA_POS} rotation={[0, 0.82, 0]}>
      <mesh>
        <boxGeometry args={[0.68, 0.4, 0.4]} />
        <meshBasicMaterial color={color} wireframe={wire} transparent opacity={active ? 0.95 : 0.45 * opacity} />
      </mesh>
      <EdgesBox args={[0.76, 0.48, 0.48]} color={color} opacity={active ? 0.7 : 0.22 * opacity} />
      <mesh position={[0, 0, -0.3]} rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[0.17, 0.2, 0.25, 24]} />
        <meshBasicMaterial color={color} wireframe={wire} transparent opacity={active ? 0.9 : 0.35 * opacity} />
      </mesh>
      <mesh position={[0, 0, -0.44]}>
        <circleGeometry args={[0.13, 24]} />
        <meshBasicMaterial color={accent} transparent opacity={active ? 0.85 : 0.25} side={THREE.DoubleSide} />
      </mesh>
    </group>
  );
}

function Scene({ step, theme }: { step: number; theme: Theme }) {
  const palette = useMemo(() => getDiagramPalette(theme), [theme]);
  const reduced = Boolean(useReducedMotion());
  const rootRef = useRef<THREE.Group>(null);
  const subjectRef = useRef<THREE.Group>(null);
  const skeletonOpacity = step === 1 ? 1 : 0.32;
  const frameActive = step === 0;
  const gridActive = step === 2;
  const angleActive = step === 3;

  useFrame((state, delta) => {
    const root = rootRef.current;
    if (!root || reduced) return;
    const t = state.clock.elapsedTime;
    const targetY = state.pointer.x * 0.24 + Math.sin(t * 0.16) * 0.12 + 0.12;
    const targetX = -state.pointer.y * 0.1 + Math.sin(t * 0.21) * 0.04;
    root.rotation.y += (targetY - root.rotation.y) * Math.min(1, delta * 2);
    root.rotation.x += (targetX - root.rotation.x) * Math.min(1, delta * 2);
    if (subjectRef.current) {
      subjectRef.current.position.y = Math.sin(t * 0.7) * 0.025;
    }
  });

  return (
    <>
      <group ref={rootRef} rotation={[0.02, 0.12, 0]}>
        <GridFloor y={-1.72} width={7.6} depth={5} divisions={8} color={palette.grid} opacity={0.1} />

        {/* Framing rectangle + camera frustum */}
        {FRAME_CORNERS.map((corner, index) => {
          const next = FRAME_CORNERS[(index + 1) % FRAME_CORNERS.length];
          return (
            <Line3D
              key={`frame-${index}`}
              a={corner}
              b={next}
              color={frameActive ? palette.accent : palette.ink}
              opacity={frameActive ? 0.85 : 0.13}
            />
          );
        })}
        {FRAME_CORNERS.map((corner, index) => (
          <Line3D
            key={`ray-${index}`}
            a={CAMERA_POS}
            b={corner}
            color={frameActive ? palette.accent : palette.ink}
            opacity={frameActive ? 0.36 : 0.08}
            dashed
          />
        ))}

        <CameraModel ink={palette.ink} accent={palette.accent} active={frameActive} opacity={0.9} />
        <PulseRing
          position={[-2.62, 0.48, 2.35]}
          rotation={[0, 0.82, 0]}
          radius={0.3}
          color={palette.accent}
          active={frameActive}
          speed={0.9}
          maxScale={1.7}
        />

        {/* Human subject + pose skeleton */}
        <group ref={subjectRef}>
          <mesh position={[0, 1.34, 0]}>
            <sphereGeometry args={[0.24, 24, 24]} />
            <meshBasicMaterial
              color={step === 1 ? palette.accent : palette.ink}
              wireframe
              transparent
              opacity={step === 1 ? 0.9 : 0.3}
            />
          </mesh>
          <mesh position={[0, 1.34, 0]}>
            <sphereGeometry args={[0.2, 24, 24]} />
            <meshBasicMaterial
              color={palette.ink}
              transparent
              opacity={step === 1 ? 0.1 : 0.05}
              depthWrite={false}
            />
          </mesh>

          {BONES.map(([from, to]) => (
            <Bone3D
              key={`${from}-${to}`}
              a={vec(from)}
              b={vec(to)}
              color={step === 1 ? palette.accent : palette.ink}
              opacity={skeletonOpacity}
              radius={step === 1 ? 0.026 : 0.02}
            />
          ))}

          {(Object.keys(JOINTS) as JointKey[])
            .filter((key) => key !== 'head')
            .map((key) => (
              <GlowDot
                key={key}
                position={vec(key)}
                color={step === 1 ? palette.accent : palette.ink}
                size={step === 1 ? 0.07 : 0.048}
                opacity={step === 1 ? 1 : 0.55}
              />
            ))}

          <GlowDot position={[0, 1.32, 0.06]} color={step === 1 ? palette.accent : palette.ink} size={0.08} opacity={step === 1 ? 1 : 0.55} />
          <PulseRing
            position={[0, 1.32, 0.02]}
            radius={0.3}
            color={palette.accent}
            active={step === 1}
            speed={1.15}
            maxScale={1.9}
          />
        </group>

        {/* Rule-of-thirds composition grid */}
        <group position={[0, 0, -0.32]}>
          {[-0.34, 0.34].map((x) => (
            <Line3D
              key={`v-${x}`}
              a={[x, -1.5, 0]}
              b={[x, 1.55, 0]}
              color={gridActive ? palette.accent : palette.ink}
              opacity={gridActive ? 0.72 : 0.14}
            />
          ))}
          {[-0.52, 0.52].map((y) => (
            <Line3D
              key={`h-${y}`}
              a={[-1.02, y, 0]}
              b={[1.02, y, 0]}
              color={gridActive ? palette.accent : palette.ink}
              opacity={gridActive ? 0.72 : 0.14}
            />
          ))}
          {gridActive ? (
            <>
              <PulseRing
                position={[0.34, 0.52, 0.02]}
                radius={0.17}
                color={palette.accent}
                active
                speed={1.25}
                maxScale={1.85}
              />
              <Ring3D position={[0.34, 0.52, 0.02]} radius={0.11} tube={0.016} color={palette.accent} opacity={0.95} />
            </>
          ) : null}
        </group>

        {/* Suggested camera angles */}
        <group>
          {(
            [
              [-1.35, 0.95, 2.55],
              [0.1, 1.35, 2.85],
              [1.7, 0.42, 2.3],
            ] as Vec3[]
          ).map((position, index) => {
            const isPrimary = index === 1;
            return (
              <group key={position.join(',')}>
                <mesh position={position} rotation={[0, -0.45 + index * 0.45, 0]}>
                  <boxGeometry args={[0.34, 0.22, 0.22]} />
                  <meshBasicMaterial
                    color={isPrimary && angleActive ? palette.accent : palette.ink}
                    wireframe
                    transparent
                    opacity={angleActive ? (isPrimary ? 0.95 : 0.45) : 0.2}
                  />
                </mesh>
                {isPrimary && angleActive ? (
                  <PulseRing
                    position={[position[0], position[1] - 0.02, position[2] - 0.1]}
                    rotation={[0, -0.45, 0]}
                    radius={0.27}
                    color={palette.accent}
                    active
                    speed={1}
                    maxScale={1.8}
                  />
                ) : null}
              </group>
            );
          })}
          <Curve3D
            points={[
              [-1.55, -0.05, 2.3],
              [-0.7, 0.5, 2.85],
              [0.2, 0.86, 3.0],
              [1.15, 0.55, 2.75],
            ]}
            color={angleActive ? palette.accent : palette.ink}
            opacity={angleActive ? 0.65 : 0.14}
            dashed={!angleActive}
          />
          <GlowDot position={[0.1, 1.35, 2.85]} color={angleActive ? palette.accent : palette.ink} size={angleActive ? 0.07 : 0.04} opacity={angleActive ? 1 : 0.4} />
        </group>
      </group>
    </>
  );
}

export function PoseCamDiagram({ step, theme }: { step: number; theme: Theme }) {
  return (
    <DiagramCanvas
      camera={[0, 0.2, 6.7]}
      fov={40}
      fallback={
        <DiagramFallback
          label="POSE CAM"
          nodes={['Capture the live frame', 'Detect body keypoints', 'Guide composition', 'Suggest camera angle']}
          activeStep={step}
        />
      }
    >
      <Scene step={step} theme={theme} />
    </DiagramCanvas>
  );
}
