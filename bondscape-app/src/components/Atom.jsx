import { useRef, useMemo } from 'react';
import { useFrame } from '@react-three/fiber';
import { Html } from '@react-three/drei';
import * as THREE from 'three';

const ATOM_COLORS = {
  C:  { color: '#1a1a33', emissive: '#3333aa' },
  O:  { color: '#cc1100', emissive: '#ff2200' },
  H:  { color: '#1144dd', emissive: '#2255ff' },
  N:  { color: '#119911', emissive: '#22cc22' },
  Br: { color: '#995500', emissive: '#cc7700' },
  Cl: { color: '#11bb11', emissive: '#22dd22' },
  S:  { color: '#ccaa00', emissive: '#ffcc00' },
  P:  { color: '#cc6600', emissive: '#ff8800' },
  Na: { color: '#aa44cc', emissive: '#cc66ff' },
  K:  { color: '#aa44cc', emissive: '#cc66ff' },
  Ca: { color: '#999955', emissive: '#bbbb66' },
  default: { color: '#666688', emissive: '#8888aa' },
};

const ATOM_RADII = {
  C: 0.30, O: 0.27, H: 0.16, N: 0.27,
  Br: 0.33, Cl: 0.30, S: 0.31, P: 0.31,
  Na: 0.26, K: 0.26, Ca: 0.26,
  default: 0.27,
};

export default function Atom({ element = 'C', position = [0,0,0], charge = 0, scale = 1, revealScale = 1 }) {
  const meshRef = useRef();
  const colors  = ATOM_COLORS[element] || ATOM_COLORS.default;
  const radius  = (ATOM_RADII[element] || ATOM_RADII.default) * scale;

  // Ease for a smooth pop-in
  const eased = revealScale < 0.5 ? 2*revealScale*revealScale : 1 - Math.pow(-2*revealScale+2,2)/2;
  const s     = Math.max(0.001, eased);

  const material = useMemo(() => new THREE.MeshPhysicalMaterial({
    color:              new THREE.Color(colors.color),
    emissive:           new THREE.Color(colors.emissive),
    emissiveIntensity:  charge !== 0 ? 1.2 : 0.55,
    roughness:          0.02,
    metalness:          0.0,
    transmission:       0.06,
    clearcoat:          1.0,
    clearcoatRoughness: 0.01,
  }), [element, charge]);

  useFrame(({ clock }) => {
    if (!meshRef.current || charge === 0) return;
    const pulse = 0.7 + 0.5 * Math.sin(clock.getElapsedTime() * 2.5);
    meshRef.current.material.emissiveIntensity = pulse;
  });

  // Dark pill labels — white text on dark bg
  const labelBg = charge === -1 ? 'rgba(220,60,60,0.88)'
                : charge ===  1 ? 'rgba(60,100,220,0.88)'
                : 'rgba(18,18,32,0.82)';
  const labelColor = '#f0f0ff';

  return (
    <group position={position} scale={[s, s, s]}>
      <mesh ref={meshRef} material={material}>
        <sphereGeometry args={[radius, 36, 36]} />
      </mesh>
      <Html center position={[0, radius + 0.28, 0]} style={{ pointerEvents: 'none' }}>
        <div style={{
          background:    labelBg,
          border:        '0.5px solid rgba(255,255,255,0.18)',
          borderRadius:  '20px',
          padding:       '1px 8px',
          fontSize:      element.length > 1 ? '10px' : '11px',
          fontWeight:    '700',
          fontFamily:    '-apple-system, BlinkMacSystemFont, sans-serif',
          color:         labelColor,
          whiteSpace:    'nowrap',
          userSelect:    'none',
          letterSpacing: '0.02em',
          boxShadow:     '0 0 6px rgba(0,0,0,0.5)',
        }}>
          {element}{charge !== 0 ? (charge === -1 ? '⁻' : '⁺') : ''}
        </div>
      </Html>
    </group>
  );
}
