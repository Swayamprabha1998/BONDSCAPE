// Curly arrow with traveling electron pair dots
import { useRef, useMemo } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';

const ARROW_COLOR    = '#ff2200';
const ARROW_EMISSIVE = '#cc1100';
const N_POINTS       = 80;
const TUBE_RADIUS    = 0.042;

function cubicBezier(p0, p1, p2, p3, n) {
  const pts = [];
  for (let i = 0; i < n; i++) {
    const t = i / (n - 1), mt = 1 - t;
    pts.push(new THREE.Vector3(
      mt*mt*mt*p0[0] + 3*mt*mt*t*p1[0] + 3*mt*t*t*p2[0] + t*t*t*p3[0],
      mt*mt*mt*p0[1] + 3*mt*mt*t*p1[1] + 3*mt*t*t*p2[1] + t*t*t*p3[1],
      mt*mt*mt*p0[2] + 3*mt*mt*t*p1[2] + 3*mt*t*t*p2[2] + t*t*t*p3[2],
    ));
  }
  return pts;
}

// ── Glowing electron dot that travels along curve pts ────────────────────────
function ElectronDot({ pts, progress, offset = 0 }) {
  const ref = useRef();

  useFrame(({ clock }) => {
    if (!ref.current || pts.length === 0) return;
    // Travel slightly behind the leading edge of the arrow tip
    const t = Math.max(0, Math.min(1, progress - offset));
    const eased = t < 0.5 ? 2*t*t : 1 - Math.pow(-2*t+2, 2)/2;
    const idx = Math.min(pts.length - 1, Math.floor(eased * (pts.length - 1)));
    const pt  = pts[idx];
    ref.current.position.set(pt.x, pt.y, pt.z);

    // Fade out near destination, invisible before starting
    const visible = t > 0.01 && t < 0.98;
    ref.current.visible = visible;
    if (!visible) return;

    const fadeOut = t > 0.8 ? 1 - (t - 0.8) / 0.18 : 1;
    const pulse   = 0.75 + 0.35 * Math.sin(clock.getElapsedTime() * 10 + offset * 5);
    ref.current.material.opacity        = Math.max(0, fadeOut);
    ref.current.material.emissiveIntensity = pulse * 1.8 * fadeOut;
  });

  return (
    <mesh ref={ref} visible={false}>
      <sphereGeometry args={[0.09, 12, 12]} />
      <meshStandardMaterial
        color="#ffff88"
        emissive="#ffee00"
        emissiveIntensity={1.8}
        transparent
        opacity={1}
      />
    </mesh>
  );
}

// ── Main CurlyArrow ──────────────────────────────────────────────────────────
export default function CurlyArrow({ fromPos, toPos, progress = 0, controlOffset = [0, 1.8, 0.4] }) {
  const tubesRef = useRef([]);
  const coneRef  = useRef();

  const pts = useMemo(() => {
    if (!fromPos || !toPos) return [];
    const p1 = [fromPos[0] + controlOffset[0]*0.4, fromPos[1] + controlOffset[1], fromPos[2] + controlOffset[2]];
    const p2 = [
      (fromPos[0]+toPos[0])/2 + controlOffset[0]*0.2,
      (fromPos[1]+toPos[1])/2 + controlOffset[1]*0.5,
      (fromPos[2]+toPos[2])/2 + controlOffset[2]*0.5,
    ];
    return cubicBezier(fromPos, p1, p2, toPos, N_POINTS);
  }, [fromPos, toPos, controlOffset]);

  // Pre-compute segment transforms
  const segments = useMemo(() => {
    return pts.slice(0, -1).map((s, i) => {
      const e   = pts[i + 1];
      const dir = e.clone().sub(s);
      const len = dir.length();
      const mid = s.clone().lerp(e, 0.5);
      const q   = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0,1,0), dir.normalize());
      return { mid: mid.toArray(), q: q.toArray(), len };
    });
  }, [pts]);

  const coneQuat = useMemo(() => {
    if (pts.length < 5) return new THREE.Quaternion();
    return new THREE.Quaternion().setFromUnitVectors(
      new THREE.Vector3(0,1,0),
      pts[pts.length-1].clone().sub(pts[pts.length-5]).normalize()
    );
  }, [pts]);

  const conePos = pts.length > 0 ? pts[pts.length-1].toArray() : [0,0,0];

  useFrame(() => {
    const eased = progress < 0.5 ? 2*progress*progress : 1 - Math.pow(-2*progress+2,2)/2;
    const visible = Math.floor(eased * segments.length);
    tubesRef.current.forEach((m, i) => { if (m) m.visible = i < visible; });
    if (coneRef.current) {
      coneRef.current.visible = progress > 0.9;
      if (progress > 0.9) coneRef.current.material.opacity = Math.min(1, (progress - 0.9) / 0.1);
    }
  });

  if (segments.length === 0) return null;

  return (
    <group>
      {/* Arrow tube segments */}
      {segments.map((seg, i) => (
        <mesh key={i} ref={el => { tubesRef.current[i] = el; }} position={seg.mid} quaternion={seg.q} visible={false}>
          <cylinderGeometry args={[TUBE_RADIUS, TUBE_RADIUS, seg.len, 7]} />
          <meshStandardMaterial color={ARROW_COLOR} emissive={ARROW_EMISSIVE} emissiveIntensity={0.9} />
        </mesh>
      ))}

      {/* Arrowhead */}
      <mesh ref={coneRef} position={conePos} quaternion={coneQuat.toArray()} visible={false}>
        <coneGeometry args={[0.13, 0.32, 14]} />
        <meshStandardMaterial color={ARROW_COLOR} emissive={ARROW_EMISSIVE} emissiveIntensity={1.1} transparent opacity={0} />
      </mesh>

      {/* Two glowing electron dots riding the arrow tip */}
      <ElectronDot pts={pts} progress={progress} offset={0.00} />
      <ElectronDot pts={pts} progress={progress} offset={0.06} />
    </group>
  );
}
