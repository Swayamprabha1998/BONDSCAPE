import { useRef, useMemo } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import * as THREE from 'three';

const EFFECT_PARAMS = {
  fizz:        { particleCount: 60, speed: 0.8, spread: 0.6, size: 0.04 },
  fumes:       { particleCount: 40, speed: 0.4, spread: 0.8, size: 0.08 },
  'color-shift':{ particleCount: 30, speed: 0.5, spread: 0.5, size: 0.05 },
  crystal:     { particleCount: 50, speed: 0.3, spread: 0.4, size: 0.06 },
  none:        { particleCount: 15, speed: 0.2, spread: 0.3, size: 0.03 },
};

function Particles({ color, effect, temperature }) {
  const ref = useRef();
  const params = EFFECT_PARAMS[effect] || EFFECT_PARAMS.none;
  const tempMult = temperature === 'reflux' ? 2.0 : temperature === 'hot' ? 1.5 : 1.0;

  const positions = useMemo(() => {
    const arr = new Float32Array(params.particleCount * 3);
    for (let i = 0; i < params.particleCount; i++) {
      arr[i*3]   = (Math.random() - 0.5) * params.spread * 2;
      arr[i*3+1] = Math.random() * 0.5 - 0.8;
      arr[i*3+2] = (Math.random() - 0.5) * params.spread;
    }
    return arr;
  }, [effect]);

  const velocities = useMemo(() => {
    return Array.from({ length: params.particleCount }, () => ({
      x: (Math.random() - 0.5) * 0.01,
      y: (0.005 + Math.random() * 0.015) * params.speed * tempMult,
      phase: Math.random() * Math.PI * 2,
    }));
  }, [effect, temperature]);

  useFrame(({ clock }) => {
    if (!ref.current) return;
    const pos = ref.current.geometry.attributes.position;
    const t = clock.getElapsedTime();
    for (let i = 0; i < params.particleCount; i++) {
      pos.array[i*3]   += velocities[i].x + Math.sin(t + velocities[i].phase) * 0.002;
      pos.array[i*3+1] += velocities[i].y;
      if (pos.array[i*3+1] > 1.2) {
        pos.array[i*3]   = (Math.random()-0.5)*params.spread*2;
        pos.array[i*3+1] = -0.8;
        pos.array[i*3+2] = (Math.random()-0.5)*params.spread;
      }
    }
    pos.needsUpdate = true;
  });

  return (
    <points ref={ref}>
      <bufferGeometry>
        <bufferAttribute
          attach="attributes-position"
          count={params.particleCount}
          array={positions}
          itemSize={3}
        />
      </bufferGeometry>
      <pointsMaterial
        color={color}
        size={params.size}
        transparent
        opacity={0.75}
        sizeAttenuation
      />
    </points>
  );
}

function Flask({ color }) {
  const liquidRef = useRef();
  const targetColor = useMemo(() => new THREE.Color(color), [color]);

  useFrame(() => {
    if (!liquidRef.current) return;
    liquidRef.current.material.color.lerp(targetColor, 0.03);
  });

  return (
    <group position={[0, -0.3, 0]}>
      {/* Flask body */}
      <mesh>
        <cylinderGeometry args={[0.9, 0.9, 1.4, 32, 1, true]} />
        <meshPhysicalMaterial
          color="#c8d8e8"
          transparent
          opacity={0.25}
          roughness={0.05}
          metalness={0}
          side={THREE.DoubleSide}
          clearcoat={1.0}
        />
      </mesh>
      {/* Flask bottom */}
      <mesh position={[0, -0.7, 0]}>
        <sphereGeometry args={[0.9, 32, 16, 0, Math.PI * 2, 0, Math.PI / 2]} />
        <meshPhysicalMaterial color="#c8d8e8" transparent opacity={0.22} roughness={0.05} metalness={0} side={THREE.DoubleSide} clearcoat={1.0} />
      </mesh>
      {/* Neck */}
      <mesh position={[0, 0.85, 0]}>
        <cylinderGeometry args={[0.28, 0.5, 0.5, 24]} />
        <meshPhysicalMaterial color="#c8d8e8" transparent opacity={0.25} roughness={0.05} metalness={0} side={THREE.DoubleSide} clearcoat={1.0} />
      </mesh>
      {/* Liquid */}
      <mesh ref={liquidRef} position={[0, -0.55, 0]}>
        <cylinderGeometry args={[0.85, 0.85, 0.55, 32]} />
        <meshStandardMaterial color={color} transparent opacity={0.7} roughness={0.1} />
      </mesh>
    </group>
  );
}

export default function FlaskScene({ flaskColor = '#b8d4e8', flaskEffect = 'fizz', temperature = 'room' }) {
  return (
    <Canvas
      camera={{ position: [0, 0, 5], fov: 45 }}
      style={{ width: '100%', height: '100%' }}
    >
      <ambientLight intensity={0.8} color="#fff4e0" />
      <directionalLight intensity={2.0} position={[3, 5, 4]} color="#ffffff" />
      <pointLight intensity={2.0} position={[-3, 2, 3]} color="#99bbff" distance={15} />

      <Flask color={flaskColor} />
      <Particles color={flaskColor} effect={flaskEffect} temperature={temperature} />
    </Canvas>
  );
}
