'use client';

import { useFrame } from '@react-three/fiber';
import { useReducedMotion } from 'framer-motion';
import { useMemo, useRef } from 'react';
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

const CONTACTS: Vec3[] = [
  [2.05, 1.02, 0.1],
  [2.38, 0.1, 0.05],
  [1.95, -0.85, 0.15],
];

const PIN_POS: Vec3 = [-1.82, -0.72, 0.45];
const SATELLITE_POS: Vec3 = [-2.05, 1.62, -0.55];

function Phone({ palette, step }: { palette: ReturnType<typeof getDiagramPalette>; step: number }) {
  const sosActive = step === 2;
  return (
    <group position={[0, 0.12, 0]} rotation={[-0.04, -0.26, 0.03]}>
      {/* Body */}
      <mesh>
        <boxGeometry args={[1.16, 2.25, 0.13]} />
        <meshPhysicalMaterial
          color={palette.surface}
          roughness={0.18}
          metalness={0.55}
          transparent
          opacity={0.96}
        />
      </mesh>
      <EdgesBox args={[1.18, 2.27, 0.15]} color={palette.ink} opacity={0.42} />

      {/* Screen glass */}
      <mesh position={[0, 0, 0.075]}>
        <planeGeometry args={[0.98, 2.02]} />
        <meshBasicMaterial color={palette.glass} transparent opacity={0.9} />
      </mesh>
      <EdgesBox args={[1.0, 2.04, 0.012]} position={[0, 0, 0.085]} color={palette.ink} opacity={0.2} />

      {/* Top status bar */}
      <mesh position={[0, 0.86, 0.086]}>
        <planeGeometry args={[0.3, 0.055]} />
        <meshBasicMaterial color={palette.ink} transparent opacity={0.45} />
      </mesh>

      {/* Map grid on screen */}
      {[-0.28, 0, 0.28].map((x) => (
        <Line3D
          key={`phone-v-${x}`}
          a={[x, 0.56, 0.09]}
          b={[x, 0.05, 0.09]}
          color={palette.ink}
          opacity={0.12}
        />
      ))}
      {[0.2, 0.4].map((y) => (
        <Line3D
          key={`phone-h-${y}`}
          a={[-0.4, y, 0.09]}
          b={[0.4, y, 0.09]}
          color={palette.ink}
          opacity={0.12}
        />
      ))}

      {/* Map pin on screen */}
      <GlowDot position={[0.06, 0.52, 0.11]} color={step === 0 || step === 1 ? palette.accent : palette.ink} size={0.07} opacity={step <= 1 ? 1 : 0.5} />
      <Ring3D position={[0.06, 0.52, 0.1]} radius={0.15} tube={0.012} color={step <= 1 ? palette.accent : palette.ink} opacity={step <= 1 ? 0.8 : 0.3} />

      {/* Fake UI bars */}
      <mesh position={[-0.15, 0.08, 0.086]}>
        <planeGeometry args={[0.34, 0.05]} />
        <meshBasicMaterial color={palette.ink} transparent opacity={0.22} />
      </mesh>
      <mesh position={[-0.21, -0.02, 0.086]}>
        <planeGeometry args={[0.22, 0.04]} />
        <meshBasicMaterial color={palette.ink} transparent opacity={0.16} />
      </mesh>

      {/* SOS button */}
      <group position={[0, -0.56, 0.1]}>
        <mesh>
          <circleGeometry args={[0.31, 40]} />
          <meshBasicMaterial
            color={sosActive ? palette.accent : palette.accentSoft}
            transparent
            opacity={sosActive ? 1 : 0.72}
          />
        </mesh>
        <Ring3D radius={0.31} tube={0.018} color={palette.accent} opacity={sosActive ? 1 : 0.6} />
        <mesh position={[0, 0, 0.012]} rotation={[0, 0, 0.78]}>
          <torusGeometry args={[0.075, 0.028, 8, 24, Math.PI * 1.5]} />
          <meshBasicMaterial color="#ffffff" />
        </mesh>
        <mesh position={[0.064, 0.058, 0.012]} rotation={[0, 0, 0.1]}>
          <boxGeometry args={[0.028, 0.028, 0.02]} />
          <meshBasicMaterial color="#ffffff" />
        </mesh>
        <PulseRing radius={0.44} color={palette.accent} active={sosActive} speed={1.2} maxScale={2.2} />
        <PulseRing radius={0.44} color={palette.accent} active={sosActive} speed={0.82} maxScale={1.8} />
      </group>
    </group>
  );
}

function ContactNode({
  position,
  active,
  delay,
  palette,
  labelIndex,
}: {
  position: Vec3;
  active: boolean;
  delay: number;
  palette: ReturnType<typeof getDiagramPalette>;
  labelIndex: number;
}) {
  const groupRef = useRef<THREE.Group>(null);
  const reduced = Boolean(useReducedMotion());

  useFrame((state) => {
    const group = groupRef.current;
    if (!group || reduced) return;
    group.position.y = position[1] + Math.sin(state.clock.elapsedTime * 0.9 + delay) * 0.045;
  });

  const color = active ? palette.accent : palette.ink;
  return (
    <group ref={groupRef} position={position}>
      <mesh position={[0, 0.16, 0]}>
        <sphereGeometry args={[0.115, 20, 20]} />
        <meshBasicMaterial color={color} transparent opacity={active ? 1 : 0.55} />
      </mesh>
      <mesh position={[0, -0.16, 0]}>
        <boxGeometry args={[0.34, 0.42, 0.05]} />
        <meshBasicMaterial color={color} wireframe={!active} transparent opacity={active ? 0.85 : 0.4} />
      </mesh>
      <EdgesBox args={[0.56, 0.86, 0.2]} position={[0, 0.0, 0]} color={color} opacity={active ? 0.55 : 0.18} />
      <PulseRing
        position={[0, 0.02, 0.08]}
        radius={0.38}
        color={palette.accent}
        active={active}
        speed={1.05 + labelIndex * 0.12}
        maxScale={1.9}
      />
    </group>
  );
}

function Scene({ step, theme }: { step: number; theme: Theme }) {
  const palette = useMemo(() => getDiagramPalette(theme), [theme]);
  const reduced = Boolean(useReducedMotion());
  const rootRef = useRef<THREE.Group>(null);
  const satRef = useRef<THREE.Group>(null);

  const share = step === 0;
  const gps = step === 1;
  const sos = step === 2;
  const notify = step === 3;

  useFrame((state, delta) => {
    const root = rootRef.current;
    if (!root || reduced) return;
    const t = state.clock.elapsedTime;
    root.rotation.y += (state.pointer.x * 0.2 + Math.sin(t * 0.13) * 0.07 - root.rotation.y) * Math.min(1, delta * 1.8);
    root.rotation.x += (-state.pointer.y * 0.07 - root.rotation.x) * Math.min(1, delta * 1.8);
    if (satRef.current) {
      satRef.current.position.y = SATELLITE_POS[1] + Math.sin(t * 0.8) * 0.08;
      satRef.current.rotation.z = Math.sin(t * 0.35) * 0.16;
    }
  });

  return (
    <group ref={rootRef}>
      <GridFloor y={-1.75} width={7.6} depth={5.2} divisions={8} color={palette.grid} opacity={0.1} />

      {/* Signal rings around the phone */}
      <Ring3D position={[0, 0.12, -0.2]} radius={1.58} tube={0.01} color={gps || notify ? palette.accent : palette.ink} opacity={gps || notify ? 0.55 : 0.16} />
      <Ring3D position={[0, 0.12, -0.2]} radius={2.12} tube={0.008} color={gps || notify ? palette.accent : palette.ink} opacity={gps || notify ? 0.35 : 0.11} />
      <Ring3D position={[0, 0.12, -0.2]} radius={2.66} tube={0.007} color={palette.ink} opacity={0.08} />
      <PulseRing position={[0, 0.12, -0.25]} radius={1.58} color={palette.accent} active={sos || notify} speed={0.7} maxScale={1.25} />

      <Phone palette={palette} step={step} />

      {/* GPS satellite */}
      <group ref={satRef} position={SATELLITE_POS}>
        <mesh>
          <boxGeometry args={[0.3, 0.28, 0.28]} />
          <meshBasicMaterial color={gps ? palette.accent : palette.ink} transparent opacity={gps ? 0.95 : 0.5} />
        </mesh>
        <EdgesBox args={[0.4, 0.36, 0.36]} color={gps ? palette.accent : palette.ink} opacity={gps ? 0.7 : 0.3} />
        <mesh position={[-0.5, 0, 0]}>
          <boxGeometry args={[0.5, 0.02, 0.34]} />
          <meshBasicMaterial color={palette.ink} transparent opacity={gps ? 0.5 : 0.22} />
        </mesh>
        <mesh position={[0.5, 0, 0]}>
          <boxGeometry args={[0.5, 0.02, 0.34]} />
          <meshBasicMaterial color={palette.ink} transparent opacity={gps ? 0.5 : 0.22} />
        </mesh>
        <Line3D a={[0, -0.16, 0]} b={[0, -0.46, 0]} color={gps ? palette.accent : palette.ink} opacity={gps ? 0.9 : 0.35} />
        <PulseRing rotation={[Math.PI / 2, 0, 0]} radius={0.34} color={palette.accent} active={gps} speed={1} maxScale={1.8} />
      </group>

      {/* GPS signal paths to location pin */}
      <Curve3D
        points={[
          [SATELLITE_POS[0], SATELLITE_POS[1] - 0.4, SATELLITE_POS[2]],
          [-2.15, 0.55, 0],
          [-1.92, -0.25, 0.3],
          [PIN_POS[0], PIN_POS[1] + 0.15, PIN_POS[2]],
        ]}
        color={gps ? palette.accent : palette.ink}
        opacity={gps ? 0.85 : 0.16}
        dashed={!gps}
      />
      <Curve3D
        points={[
          [SATELLITE_POS[0] + 0.35, SATELLITE_POS[1] - 0.45, SATELLITE_POS[2]],
          [-1.25, 0.6, 0.25],
          [-1.6, -0.15, 0.4],
          [PIN_POS[0] + 0.1, PIN_POS[1] + 0.12, PIN_POS[2]],
        ]}
        color={gps ? palette.accent : palette.ink}
        opacity={gps ? 0.5 : 0.1}
        dashed
      />

      {/* User location pin */}
      <group position={PIN_POS}>
        <GlowDot position={[0, 0.48, 0]} color={share || gps || sos ? palette.accent : palette.ink} size={0.12} />
        <mesh position={[0, 0.22, 0]} rotation={[Math.PI, 0, 0]}>
          <coneGeometry args={[0.13, 0.34, 20]} />
          <meshBasicMaterial color={share || gps || sos ? palette.accent : palette.ink} transparent opacity={share || gps || sos ? 0.95 : 0.45} />
        </mesh>
        <PulseRing position={[0, 0.08, 0]} radius={0.3} color={palette.accent} active={share || gps} speed={1.1} maxScale={2.1} />
        {[0.34, 0.62, 0.9].map((radius, index) => (
          <Ring3D
            key={radius}
            position={[0, -0.86, 0]}
            rotation={[Math.PI / 2, 0, 0]}
            radius={radius}
            tube={0.011}
            color={share || gps ? palette.accent : palette.ink}
            opacity={(share || gps ? 0.78 : 0.22) - index * 0.16}
          />
        ))}
      </group>

      {/* Location transmission beams to contacts */}
      {CONTACTS.map((contact, index) => (
        <Curve3D
          key={`beam-${index}`}
          points={[
            [0.42, 0.32 - index * 0.12, 0.12],
            [1.0, 0.9 - index * 0.35, 0.35],
            [contact[0] - 0.2, contact[1] + 0.2, contact[2] + 0.2],
            contact,
          ]}
          color={share || notify ? palette.accent : palette.ink}
          opacity={share || notify ? 0.78 : 0.14}
          dashed={!notify && !share}
        />
      ))}

      {/* Emergency contacts */}
      {CONTACTS.map((contact, index) => (
        <ContactNode
          key={contact.join(',')}
          position={contact}
          active={notify || share}
          delay={index * 1.4}
          palette={palette}
          labelIndex={index}
        />
      ))}

      {/* Small check marks / alert dots beside contacts when notified */}
      {notify
        ? CONTACTS.map((contact, index) => (
            <group key={`alert-${index}`}>
              <Bone3D
                a={[contact[0] + 0.23, contact[1] - 0.3, 0.14]}
                b={[contact[0] + 0.33, contact[1] - 0.4, 0.14]}
                color={palette.accent}
                opacity={0.95}
                radius={0.016}
              />
              <Bone3D
                a={[contact[0] + 0.33, contact[1] - 0.4, 0.14]}
                b={[contact[0] + 0.5, contact[1] - 0.18, 0.14]}
                color={palette.accent}
                opacity={0.95}
                radius={0.016}
              />
            </group>
          ))
        : null}

      {/* Floor guide */}
      <Line3D a={[-3.2, -1.6, 0.45]} b={[3.1, -1.6, 0.45]} color={palette.ink} opacity={0.18} dashed />
    </group>
  );
}

export function HerSafeDiagram({ step, theme }: { step: number; theme: Theme }) {
  return (
    <DiagramCanvas
      camera={[0, 0.1, 6.7]}
      fov={41}
      fallback={
        <DiagramFallback
          label="HERSAFE"
          nodes={['Share location in the active app', 'Refresh with GPS', 'Activate SOS', 'Notify emergency contacts']}
          activeStep={step}
        />
      }
    >
      <Scene step={step} theme={theme} />
    </DiagramCanvas>
  );
}
