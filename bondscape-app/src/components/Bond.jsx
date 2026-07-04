import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';

const NORMAL_COLOR = '#b8b8a8';  // brighter on dark bg
const BREAK_COLOR  = '#ff3322';
const FORM_COLOR   = '#006622';
const PI_COLOR     = '#2266ff';

function SolidCylinder({ from, to, radius = 0.07, color = NORMAL_COLOR }) {
  const s   = new THREE.Vector3(...from);
  const e   = new THREE.Vector3(...to);
  const dir = e.clone().sub(s);
  const len = dir.length();
  const mid = s.clone().lerp(e, 0.5);
  const q   = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0,1,0), dir.normalize());
  return (
    <mesh position={mid.toArray()} quaternion={q.toArray()}>
      <cylinderGeometry args={[radius, radius, len, 16]} />
      <meshPhysicalMaterial color={color} emissive={color} emissiveIntensity={0.3}
        roughness={0.03} metalness={0} clearcoat={1} clearcoatRoughness={0.01} />
    </mesh>
  );
}

// Single pi lobe — sits above the bond midpoint
function PiLobe({ center, axis = 'y', sign = 1, color = PI_COLOR, opacity = 0.68 }) {
  const ref = useRef();
  useFrame(({ clock }) => {
    if (!ref.current) return;
    ref.current.material.opacity = opacity - 0.04 + 0.06 * Math.sin(clock.getElapsedTime() * 1.8);
  });
  const scale = axis === 'y' ? [0.62, 1.2, 0.62] : [0.62, 0.62, 1.2];
  const pos   = axis === 'y'
    ? [center[0], center[1] + 0.72 * sign, center[2]]
    : [center[0], center[1], center[2] + 0.72 * sign];
  return (
    <mesh position={pos} scale={scale}>
      <sphereGeometry args={[0.44, 24, 24]} />
      <meshPhysicalMaterial color={color} emissive={color} emissiveIntensity={1.0}
        transparent opacity={opacity} roughness={0.04} metalness={0}
        side={THREE.DoubleSide} depthWrite={false} />
    </mesh>
  );
}

function BreakingBond({ from, to, progress = 0 }) {
  const pulseRef = useRef();
  useFrame(({ clock }) => {
    if (!pulseRef.current) return;
    const p = 0.4 + 0.6 * Math.abs(Math.sin(clock.getElapsedTime() * 4));
    pulseRef.current.material.opacity = p * Math.max(0, 1 - progress * 0.8);
  });
  const s    = new THREE.Vector3(...from);
  const e    = new THREE.Vector3(...to);
  const dir  = e.clone().sub(s);
  const len  = dir.length();
  const mid  = s.clone().lerp(e, 0.5);
  const q    = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0,1,0), dir.clone().normalize());
  const unit = dir.clone().normalize();
  const nDashes = 5;
  const gap  = len / (nDashes * 2 - 1);
  return (
    <group>
      <mesh ref={pulseRef} position={mid.toArray()} quaternion={q.toArray()}>
        <cylinderGeometry args={[0.08, 0.08, len, 16]} />
        <meshStandardMaterial color={BREAK_COLOR} emissive={BREAK_COLOR} emissiveIntensity={1.3} transparent opacity={1} />
      </mesh>
      {Array.from({ length: nDashes }, (_, i) => {
        const delay = i / nDashes;
        const op = Math.max(0, Math.min(1, (progress - delay * 0.5) / 0.5));
        const dashMid = s.clone().add(unit.clone().multiplyScalar(i * 2 * gap + gap / 2));
        return (
          <mesh key={i} position={dashMid.toArray()} quaternion={q.toArray()}>
            <cylinderGeometry args={[0.06, 0.06, gap * 0.85, 10]} />
            <meshStandardMaterial color={BREAK_COLOR} emissive={BREAK_COLOR} emissiveIntensity={1.0} transparent opacity={op} />
          </mesh>
        );
      })}
    </group>
  );
}

function FormingBond({ from, to, progress = 0 }) {
  const glowRef = useRef();
  const s   = new THREE.Vector3(...from);
  const e   = new THREE.Vector3(...to);
  const dir = e.clone().sub(s);
  const len = dir.length();
  const mid = s.clone().lerp(e, 0.5);
  const q   = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0,1,0), dir.normalize());
  const eased = progress < 0.5 ? 2*progress*progress : 1 - Math.pow(-2*progress+2,2)/2;

  useFrame(({ clock }) => {
    if (!glowRef.current) return;
    // Pulse the green glow as bond forms
    const pulse = 1.4 + 0.8 * Math.sin(clock.getElapsedTime() * 6);
    glowRef.current.material.emissiveIntensity = pulse * eased;
  });

  return (
    <group>
      {/* Faint guide line — full length */}
      <mesh position={mid.toArray()} quaternion={q.toArray()}>
        <cylinderGeometry args={[0.03, 0.03, len, 10]} />
        <meshStandardMaterial color={FORM_COLOR} transparent opacity={0.25} />
      </mesh>
      {/* Growing green cylinder */}
      <mesh ref={glowRef} position={mid.toArray()} quaternion={q.toArray()} scale={[1, eased, 1]}>
        <cylinderGeometry args={[0.095, 0.095, len, 16]} />
        <meshStandardMaterial
          color={FORM_COLOR}
          emissive={FORM_COLOR}
          emissiveIntensity={1.4}
          transparent
          opacity={Math.min(1, eased * 2.0)}
        />
      </mesh>
    </group>
  );
}

export default function Bond({ from, to, order = 1, state = 'normal', progress = 1 }) {
  if (!from || !to) return null;
  const center = new THREE.Vector3(...from).lerp(new THREE.Vector3(...to), 0.5).toArray();

  if (state === 'breaking') return <BreakingBond from={from} to={to} progress={progress} />;
  if (state === 'forming')  return <FormingBond  from={from} to={to} progress={progress} />;

  // Single
  if (order === 1) return <SolidCylinder from={from} to={to} />;

  // Double: sigma + TWO pi lobes (above + below bond plane)
  if (order === 2) return (
    <group>
      <SolidCylinder from={from} to={to} />
      <PiLobe center={center} axis="y" sign={ 1} color={PI_COLOR} opacity={0.68} />
      <PiLobe center={center} axis="y" sign={-1} color={PI_COLOR} opacity={0.68} />
    </group>
  );

  // Triple: sigma + pi pair in y + pi pair in z
  if (order === 3) return (
    <group>
      <SolidCylinder from={from} to={to} />
      <PiLobe center={center} axis="y" sign={ 1} color={PI_COLOR} opacity={0.68} />
      <PiLobe center={center} axis="y" sign={-1} color={PI_COLOR} opacity={0.58} />
      <PiLobe center={center} axis="z" sign={ 1} color="#4488ff"  opacity={0.52} />
    </group>
  );

  return null;
}
