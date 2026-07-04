import { Canvas } from '@react-three/fiber';
import { OrbitControls } from '@react-three/drei';
import * as THREE from 'three';
import Atom from './Atom';
import Bond from './Bond';
import CurlyArrow from './CurlyArrow';

function Lights() {
  return (
    <>
      <ambientLight intensity={0.75} color="#fff4e0" />
      <directionalLight intensity={2.8} position={[4, 7, 5]}  color="#ffffff" />
      <directionalLight intensity={1.0} position={[-4,-2, 3]} color="#ffe8d0" />
      <pointLight      intensity={3.0} position={[-3, 3,-2]} color="#99bbff" distance={20} />
      <pointLight      intensity={2.0} position={[ 3,-1, 4]} color="#ff8833" distance={15} />
    </>
  );
}

// active=true  → show animated arrowProgress
// active=false → show all bonds/arrows at full completion
export default function MoleculeScene({ step, arrowProgress = {}, active = false }) {
  if (!step) return (
    <div style={{ width:'100%', height:'100%', display:'flex', alignItems:'center', justifyContent:'center' }}>
      <span style={{ fontSize:12, color:'#aaa' }}>—</span>
    </div>
  );

  const { atoms = [], bonds = [], arrows = [] } = step;
  const atomMap = {};
  atoms.forEach(a => { atomMap[a.id] = a.position; });

  return (
    <Canvas
      camera={{ position: [0, 0.3, 7], fov: 42 }}
      gl={{ antialias: true, toneMapping: THREE.ACESFilmicToneMapping, toneMappingExposure: 1.9 }}
      style={{ width: '100%', height: '100%', background: 'transparent' }}
    >
      <Lights />

      {/* No rotation — static so mechanism is readable */}
      <group>
        {atoms.map(a => (
          <Atom key={a.id} element={a.element} position={a.position} charge={a.charge || 0} />
        ))}

        {bonds.map(b => {
          const from = atomMap[b.from];
          const to   = atomMap[b.to];
          if (!from || !to) return null;
          // non-active: show at final state (progress 1)
          const prog = active
            ? (arrowProgress[b.id] ?? (b.state === 'forming' ? 0 : 1))
            : 1;
          return <Bond key={b.id} from={from} to={to} order={b.order} state={b.state} progress={prog} />;
        })}

        {active && arrows.map((arr, i) => {
          const fromPos = atomMap[arr.from];
          let toPos = atomMap[arr.to];
          if (!toPos) {
            const bond = bonds.find(b => b.id === arr.to);
            if (bond) {
              const s = atomMap[bond.from], e = atomMap[bond.to];
              if (s && e) toPos = [(s[0]+e[0])/2, (s[1]+e[1])/2+0.3, (s[2]+e[2])/2];
            }
          }
          if (!fromPos || !toPos) return null;
          return (
            <CurlyArrow
              key={`${step.stepNumber}-${i}`}
              fromPos={fromPos}
              toPos={toPos}
              progress={arrowProgress[`arrow_${i}`] ?? 0}
            />
          );
        })}
      </group>

      <OrbitControls enableZoom={false} enablePan={false} enableRotate={true} />
    </Canvas>
  );
}
