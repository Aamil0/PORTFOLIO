'use client';

import { useFrame } from '@react-three/fiber';
import { useReducedMotion } from 'framer-motion';
import { useMemo, useRef } from 'react';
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

type Stream = {
  base: number;
  amp: number;
  freq: number;
  phase: number;
  z: number;
  anomaly: boolean;
};

const STREAMS: Stream[] = [
  { base: 0.92, amp: 0.16, freq: 0.85, phase: 0.2, z: -0.2, anomaly: false },
  { base: 0.34, amp: 0.2, freq: 1.05, phase: 1.6, z: 0.1, anomaly: true },
  { base: -0.28, amp: 0.15, freq: 0.78, phase: 3.1, z: 0.25, anomaly: false },
  { base: -0.92, amp: 0.18, freq: 0.92, phase: 4.4, z: -0.05, anomaly: false },
];

const X_MIN = -3.05;
const X_MAX = 3.05;
const ANOMALY_X = 1.25;

function streamY(stream: Stream, x: number): number {
  let y =
    stream.base +
    Math.sin(x * stream.freq + stream.phase) * stream.amp +
    Math.sin(x * stream.freq * 2.3 + stream.phase * 0.7) * stream.amp * 0.3;
  if (stream.anomaly) {
    const dx = x - ANOMALY_X;
    y += Math.exp(-(dx * dx) / 0.045) * 1.62;
    y -= Math.exp(-((x - 0.55) * (x - 0.55)) / 0.05) * 0.28;
  }
  return y;
}

function makeCurve(stream: Stream): Vec3[] {
  const points: Vec3[] = [];
  const count = 56;
  for (let i = 0; i <= count; i += 1) {
    const x = X_MIN + ((X_MAX - X_MIN) * i) / count;
    points.push([x, streamY(stream, x), stream.z]);
  }
  return points;
}

function Scene({ step, theme }: { step: number; theme: Theme }) {
  const palette = useMemo(() => getDiagramPalette(theme), [theme]);
  const reduced = Boolean(useReducedMotion());
  const rootRef = useRef<THREE.Group>(null);
  const scanRef = useRef<THREE.Mesh>(null);
  const scanMaterialRef = useRef<THREE.MeshBasicMaterial>(null);
  const spikeRef = useRef<THREE.Group>(null);
  const beaconRef = useRef<THREE.Group>(null);
  const curves = useMemo(() => STREAMS.map(makeCurve), []);

  const anomalyStream = STREAMS[1];
  const anomalyPoint: Vec3 = [ANOMALY_X, streamY(anomalyStream, ANOMALY_X), anomalyStream.z];
  const monitor = step === 0;
  const compare = step === 1;
  const detect = step === 2;
  const alert = step === 3;

  useFrame((state, delta) => {
    const root = rootRef.current;
    if (!root || reduced) return;
    const t = state.clock.elapsedTime;
    root.rotation.y += (state.pointer.x * 0.2 + Math.sin(t * 0.14) * 0.06 - root.rotation.y) * Math.min(1, delta * 1.8);
    root.rotation.x += (-state.pointer.y * 0.08 - root.rotation.x) * Math.min(1, delta * 1.8);

    if (scanRef.current) {
      scanRef.current.position.x = Math.sin(t * 0.55) * 2.75;
    }
    if (scanMaterialRef.current) {
      scanMaterialRef.current.opacity = 0.28 + Math.sin(t * 2.2) * 0.08;
    }
    if (spikeRef.current) {
      const s = 1 + Math.sin(t * 2.4) * 0.08;
      spikeRef.current.scale.setScalar(step >= 2 ? s : 0.9);
    }
    if (beaconRef.current) {
      beaconRef.current.position.y = 1.62 + Math.sin(t * 1.4) * 0.05;
    }
  });

  return (
    <group ref={rootRef}>
      <GridFloor y={-1.72} width={7.6} depth={5.4} divisions={8} color={palette.grid} opacity={0.1} />
      <Line3D a={[-3.15, -1.3, -0.3]} b={[3.15, -1.3, -0.3]} color={palette.dim} opacity={0.3} dashed />
      <Line3D a={[-3.15, 1.62, -0.3]} b={[3.15, 1.62, -0.3]} color={palette.dim} opacity={0.22} dashed />
      <Line3D a={[-3.05, -1.4, -0.3]} b={[-3.05, 1.7, -0.3]} color={palette.dim} opacity={0.25} />
      <Line3D a={[3.05, -1.4, -0.3]} b={[3.05, 1.7, -0.3]} color={palette.dim} opacity={0.25} />

      {/* Normal-pattern band */}
      <mesh position={[0, 0.15, -0.32]}>
        <planeGeometry args={[6.1, 2.95]} />
        <meshBasicMaterial
          color={compare ? palette.accent : palette.ink}
          transparent
          opacity={compare ? 0.06 : 0.018}
          depthWrite={false}
          side={THREE.DoubleSide}
        />
      </mesh>

      {/* Flowing weather parameter streams */}
      {STREAMS.map((stream, index) => {
        const isAnomalyStream = stream.anomaly;
        const highlight = monitor || (detect && isAnomalyStream) || (alert && isAnomalyStream);
        return (
          <group key={index}>
            <Curve3D
              points={curves[index]}
              color={isAnomalyStream && step >= 2 ? palette.accent : palette.ink}
              opacity={highlight ? 0.88 : 0.24}
            />
            {[0, 1, 2, 3, 4].map((sample) => {
              const x = -2.4 + sample * 1.2;
              return (
                <GlowDot
                  key={sample}
                  position={[x, streamY(stream, x), stream.z]}
                  color={isAnomalyStream && step >= 2 ? palette.accent : palette.ink}
                  size={isAnomalyStream && step >= 2 ? 0.045 : 0.03}
                  opacity={highlight ? 0.75 : 0.28}
                />
              );
            })}
          </group>
        );
      })}

      {/* Threshold baselines for the compare step */}
      <Curve3D
        points={Array.from({ length: 20 }, (_, i) => {
          const x = X_MIN + ((X_MAX - X_MIN) * i) / 19;
          return [x, 1.2 + Math.sin(x * 0.6) * 0.07, -0.2] as Vec3;
        })}
        color={compare ? palette.accent : palette.ink}
        opacity={compare ? 0.65 : 0.16}
        dashed
      />
      <Curve3D
        points={Array.from({ length: 20 }, (_, i) => {
          const x = X_MIN + ((X_MAX - X_MIN) * i) / 19;
          return [x, -1.05 + Math.sin(x * 0.55 + 1) * 0.06, -0.2] as Vec3;
        })}
        color={compare ? palette.accent : palette.ink}
        opacity={compare ? 0.65 : 0.16}
        dashed
      />
      {compare ? (
        <>
          <GlowDot position={[-1.55, 1.27, -0.2]} color={palette.accent} size={0.055} />
          <GlowDot position={[1.55, -1.07, -0.2]} color={palette.accent} size={0.055} />
        </>
      ) : null}

      {/* Moving scan plane */}
      <mesh ref={scanRef} position={[0, 0.05, 0.35]}>
        <planeGeometry args={[0.028, 3.2]} />
        <meshBasicMaterial
          ref={scanMaterialRef}
          color={palette.ink}
          transparent
          opacity={0.28}
          depthWrite={false}
          side={THREE.DoubleSide}
        />
      </mesh>

      {/* Anomaly spike marker */}
      <group ref={spikeRef} position={anomalyPoint}>
        <GlowDot position={[0, 0, 0]} color={palette.accent} size={step >= 2 ? 0.11 : 0.065} opacity={step >= 2 ? 1 : 0.42} />
        <PulseRing
          position={[0, 0, 0]}
          rotation={[0, 0, 0]}
          radius={0.3}
          color={palette.accent}
          active={detect || alert}
          speed={1.25}
          maxScale={2.1}
        />
        <Ring3D
          position={[0, 0, 0]}
          radius={0.2}
          tube={0.015}
          color={palette.accent}
          opacity={step >= 2 ? 0.95 : 0.3}
        />
        <Line3D
          a={[0, 0, 0]}
          b={[0, 0.42, 0]}
          color={palette.accent}
          opacity={step >= 2 ? 0.85 : 0.25}
        />
        <Line3D
          a={[0, 0, 0]}
          b={[0, 0, 0.7]}
          color={palette.accent}
          opacity={step >= 2 ? 0.4 : 0.1}
          dashed
        />
      </group>

      {/* Baseline comparison tick at anomaly */}
      {step >= 1 ? (
        <Line3D
          a={[ANOMALY_X, 0.34, anomalyStream.z]}
          b={[ANOMALY_X, anomalyPoint[1], anomalyStream.z]}
          color={palette.accent}
          opacity={step >= 2 ? 0.65 : 0.25}
          dashed
        />
      ) : null}

      {/* Alert beacon */}
      <group ref={beaconRef} position={[2.45, 1.62, 0.1]}>
        <mesh>
          <octahedronGeometry args={[0.19, 0]} />
          <meshBasicMaterial
            color={alert ? palette.accent : palette.ink}
            wireframe={!alert}
            transparent
            opacity={alert ? 0.95 : 0.38}
          />
        </mesh>
        <EdgesBox args={[0.62, 0.62, 0.62]} color={alert ? palette.accent : palette.ink} opacity={alert ? 0.65 : 0.16} rotation={[0.4, 0.5, 0.2]} />
        <PulseRing radius={0.43} color={palette.accent} active={alert} speed={1.05} maxScale={2.1} />
        <PulseRing radius={0.43} color={palette.accent} active={alert} speed={0.75} maxScale={1.7} />
        <Line3D a={[0, -0.38, 0]} b={[0, -1.1, 0]} color={palette.accent} opacity={alert ? 0.5 : 0.12} dashed />
      </group>

      {/* Alert transmission path */}
      <Curve3D
        points={[
          [anomalyPoint[0] + 0.12, anomalyPoint[1] + 0.08, anomalyPoint[2]],
          [1.85, 1.8, 0.22],
          [2.24, 1.78, 0.14],
        ]}
        color={alert ? palette.accent : palette.ink}
        opacity={alert ? 0.9 : 0.1}
        dashed={!alert}
      />
      {alert ? (
        <>
          <GlowDot position={[1.82, 1.81, 0.22]} color={palette.accent} size={0.055} />
          <GlowDot position={[2.1, 1.79, 0.16]} color={palette.accent} size={0.04} opacity={0.7} />
        </>
      ) : null}

      {/* Alert card outline near the beacon */}
      {alert ? (
        <EdgesBox args={[0.92, 0.42, 0.04]} position={[2.15, 0.98, 0.15]} color={palette.accent} opacity={0.6} rotation={[0, -0.1, 0]} />
      ) : null}

      {/* Source markers on left */}
      <group position={[-2.92, 0, -0.15]}>
        {[0.9, 0.32, -0.3, -0.92].map((y) => (
          <mesh key={y} position={[0, y, 0]} rotation={[0, 0, Math.PI / 4]}>
            <boxGeometry args={[0.095, 0.095, 0.095]} />
            <meshBasicMaterial color={monitor ? palette.accent : palette.ink} transparent opacity={monitor ? 0.9 : 0.35} />
          </mesh>
        ))}
      </group>
    </group>
  );
}

export function WeatherDiagram({ step, theme }: { step: number; theme: Theme }) {
  return (
    <DiagramCanvas
      camera={[0, 0.2, 6.6]}
      fov={41}
      fallback={
        <DiagramFallback
          label="WEATHER ANOMALY DETECTION"
          nodes={['Monitor weather streams', 'Compare with normal range', 'Flag the deviation', 'Signal an alert']}
          activeStep={step}
        />
      }
    >
      <Scene step={step} theme={theme} />
    </DiagramCanvas>
  );
}
