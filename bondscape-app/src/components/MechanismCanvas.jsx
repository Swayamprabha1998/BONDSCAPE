import { useRef } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { Html, OrbitControls } from '@react-three/drei';
import * as THREE from 'three';
import Atom from './Atom';
import Bond from './Bond';
import CurlyArrow from './CurlyArrow';

// ── Snake-grid layout ─────────────────────────────────────────────────────────
const STEPS_PER_ROW = 4;
const STEP_SPACING  = 11;   // horizontal gap between step centres
const ROW_SPACING   = 9;    // vertical gap between rows
const BG_COLOR      = '#080b14';

/** World-space centre of step i in the snake grid */
function getStepPos(i) {
  const row = Math.floor(i / STEPS_PER_ROW);
  const col = i % STEPS_PER_ROW;
  const x = (row % 2 === 0)
    ? col * STEP_SPACING
    : (STEPS_PER_ROW - 1 - col) * STEP_SPACING;
  return [x, -row * ROW_SPACING, 0];
}

// ── Camera ────────────────────────────────────────────────────────────────────
function CameraRig({ stepPos, revealProgress, overview, overviewCenter, overviewZ }) {
  const { camera } = useThree();
  const settled    = useRef(false);
  const prevOv     = useRef(overview);

  if (prevOv.current !== overview) { prevOv.current = overview; settled.current = false; }

  const sr = useRef({ stepPos, revealProgress, overview, overviewCenter, overviewZ });
  sr.current = { stepPos, revealProgress, overview, overviewCenter, overviewZ };

  useFrame(() => {
    const { stepPos: sp, revealProgress: rev, overview: ov, overviewCenter: oc, overviewZ: oz } = sr.current;

    if (ov) {
      if (!settled.current) {
        camera.position.x += (oc[0]       - camera.position.x) * 0.045;
        camera.position.y += (oc[1] + 1.5 - camera.position.y) * 0.04;
        camera.position.z += (oz          - camera.position.z) * 0.04;
        if (Math.abs(camera.position.x - oc[0]) < 0.3 && Math.abs(camera.position.z - oz) < 0.5)
          settled.current = true;
      }
      // once settled OrbitControls owns it
    } else {
      settled.current = false;
      const destX = sp[0];
      const destY = sp[1] + (rev < 0.7 ? 0.8 : 0.3);
      const destZ = rev < 0.7 ? 13.5 : 10.0;
      camera.position.x += (destX - camera.position.x) * 0.055;
      camera.position.y += (destY - camera.position.y) * 0.04;
      camera.position.z += (destZ - camera.position.z) * 0.04;
    }
  });
  return null;
}

// ── Lighting ──────────────────────────────────────────────────────────────────
function Lights({ activePos }) {
  return (
    <>
      <ambientLight intensity={0.35} color="#8899cc" />
      <directionalLight intensity={2.8} position={[5, 8, 6]}   color="#ffffff" />
      <directionalLight intensity={0.8} position={[-5,-3, 4]}  color="#aab4ff" />
      <pointLight       intensity={3.5} position={[-4, 4,-3]}  color="#6688ff" distance={22} />
      <pointLight       intensity={2.5} position={[ 4,-2, 5]}  color="#ffaa44" distance={18} />
      <pointLight intensity={4.0} position={[activePos[0], activePos[1]+3.5, 3]} color="#ffcc66" distance={9} />
    </>
  );
}

// ── Step type badges ──────────────────────────────────────────────────────────
const TYPE_COLORS = {
  reactant:     { bg: 'rgba(30,60,120,0.75)',  text: '#88bbff', border: 'rgba(80,140,255,0.4)' },
  intermediate: { bg: 'rgba(80,50,10,0.75)',   text: '#ffcc66', border: 'rgba(200,150,50,0.4)' },
  product:      { bg: 'rgba(10,60,30,0.75)',   text: '#55ee99', border: 'rgba(50,200,100,0.4)' },
};

// ── Per-step group ────────────────────────────────────────────────────────────
function StepGroup({ step, active, arrowProgress }) {
  const { atoms = [], bonds = [], arrows = [] } = step;
  const atomMap = {};
  atoms.forEach(a => { atomMap[a.id] = a.position; });

  const typeStyle  = TYPE_COLORS[step.speciesType] || TYPE_COLORS.intermediate;
  const baseReveal = active ? (arrowProgress.reveal ?? 0) : 1;

  return (
    <group>
      {/* Species name — below */}
      <Html center position={[0, -2.8, 0]} style={{ pointerEvents:'none', whiteSpace:'nowrap' }}>
        <div style={{ display:'flex', flexDirection:'column', alignItems:'center', gap:5 }}>
          <div style={{
            fontSize:9, fontWeight:700, letterSpacing:'0.09em', textTransform:'uppercase',
            color:typeStyle.text, background:typeStyle.bg,
            border:`1px solid ${typeStyle.border}`, borderRadius:20, padding:'2px 9px',
          }}>{step.speciesType}</div>
          <div style={{
            fontSize:13, fontWeight:700,
            color: active ? '#fff' : 'rgba(200,210,240,0.55)',
            textShadow: active ? '0 0 16px rgba(100,160,255,0.7)' : 'none',
            transition:'color 0.5s, text-shadow 0.5s',
            textAlign:'center', maxWidth:170, lineHeight:1.3,
          }}>{step.speciesName}</div>
        </div>
      </Html>

      {/* Step label — above */}
      <Html center position={[0, 3.2, 0]} style={{ pointerEvents:'none', whiteSpace:'nowrap' }}>
        <div style={{ display:'flex', alignItems:'center', gap:7 }}>
          <div style={{
            width:20, height:20, borderRadius:'50%',
            background: active ? '#BA7517' : 'rgba(90,70,30,0.4)',
            color:'#fff', fontSize:10, fontWeight:800,
            display:'flex', alignItems:'center', justifyContent:'center',
            boxShadow: active ? '0 0 14px rgba(186,117,23,0.9)' : 'none',
            transition:'all 0.4s', flexShrink:0,
          }}>{step.stepNumber}</div>
          <div style={{
            fontSize:11, fontWeight:700,
            color: active ? '#ffdd88' : 'rgba(180,160,80,0.5)',
            textShadow: active ? '0 0 10px rgba(255,200,80,0.6)' : 'none',
            transition:'color 0.4s',
          }}>{step.label}</div>
        </div>
      </Html>

      {/* Atoms — staggered reveal */}
      {atoms.map((a, idx) => {
        const delay = Math.min(idx * 0.05, 0.5);
        const raw   = Math.max(0, Math.min(1, (baseReveal - delay) / (1 - delay)));
        return <Atom key={a.id} element={a.element} position={a.position} charge={a.charge||0} revealScale={raw} />;
      })}

      {/* Bonds */}
      {bonds.map(b => {
        const from = atomMap[b.from], to = atomMap[b.to];
        if (!from || !to) return null;
        const prog = active ? (arrowProgress[b.id] ?? (b.state==='forming' ? 0 : 1)) : 1;
        return <Bond key={b.id} from={from} to={to} order={b.order} state={b.state} progress={prog} />;
      })}

      {/* Curly arrows */}
      {active && arrows.map((arr, i) => {
        let fromPos = atomMap[arr.from];
        if (!fromPos) { const b = bonds.find(b=>b.id===arr.from); if (b) { const s=atomMap[b.from],e=atomMap[b.to]; if(s&&e) fromPos=[(s[0]+e[0])/2,(s[1]+e[1])/2,(s[2]+e[2])/2]; } }
        let toPos = atomMap[arr.to];
        if (!toPos)   { const b = bonds.find(b=>b.id===arr.to);   if (b) { const s=atomMap[b.from],e=atomMap[b.to]; if(s&&e) toPos  =[(s[0]+e[0])/2,(s[1]+e[1])/2+0.3,(s[2]+e[2])/2]; } }
        if (!fromPos||!toPos) return null;
        return <CurlyArrow key={`${step.stepNumber}-${i}`} fromPos={fromPos} toPos={toPos} progress={arrowProgress[`arrow_${i}`]??0} />;
      })}
    </group>
  );
}

// ── Compute gap from a step centre: max atom extent in a given direction ────────
function moleculeExtent(step, dir) {
  // dir: THREE.Vector3 unit pointing FROM step centre TOWARD the connector
  // Returns max dot product of any atom position with dir (minimum 1.5 units)
  let maxDot = 1.5;
  if (step?.atoms) {
    for (const atom of step.atoms) {
      const d = new THREE.Vector3(...atom.position).dot(dir);
      if (d > maxDot) maxDot = d;
    }
  }
  return maxDot;
}

// ── Directional connector arrow (world-space from→to) ─────────────────────────
function ConnectorArrow({ fromPos, toPos, fromStep, toStep, active }) {
  const s   = new THREE.Vector3(...fromPos);
  const e   = new THREE.Vector3(...toPos);
  const dir = e.clone().sub(s);
  const len = dir.length();
  if (len < 0.5) return null;

  const unit    = dir.clone().normalize();
  const BUFFER  = 0.7;   // clearance beyond the outermost atom
  const CONE_H  = 0.38;

  // Gap is driven by actual molecule extents in the arrow direction
  const fromGap = moleculeExtent(fromStep,  unit.clone())             + BUFFER;
  const toGap   = moleculeExtent(toStep,    unit.clone().negate())    + BUFFER;

  const shaftFrom = s.clone().add(unit.clone().multiplyScalar(fromGap));
  const coneCenter= e.clone().add(unit.clone().multiplyScalar(-toGap));
  const shaftTo   = coneCenter.clone().add(unit.clone().multiplyScalar(-CONE_H * 0.5));
  const shaftLen  = shaftFrom.distanceTo(shaftTo);
  if (shaftLen < 0.05) return null;

  const shaftMid = shaftFrom.clone().lerp(shaftTo, 0.5);
  const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0,1,0), unit);

  const color    = active ? '#E8A020' : 'rgba(130,105,40,0.45)';
  const emissive = active ? '#E8A020' : '#3a2c08';
  const glow     = active ? 0.9 : 0.1;

  return (
    <group>
      <mesh position={shaftMid.toArray()} quaternion={q.toArray()}>
        <cylinderGeometry args={[0.04, 0.04, shaftLen, 10]} />
        <meshStandardMaterial color={color} emissive={emissive} emissiveIntensity={glow} />
      </mesh>
      <mesh position={coneCenter.toArray()} quaternion={q.toArray()}>
        <coneGeometry args={[0.13, CONE_H, 12]} />
        <meshStandardMaterial color={color} emissive={emissive} emissiveIntensity={glow} />
      </mesh>
    </group>
  );
}

// ── Main export ───────────────────────────────────────────────────────────────
export default function MechanismCanvas({ steps, activeIndex, arrowProgress, overview = false }) {
  const currentPos     = getStepPos(Math.min(activeIndex, steps.length - 1));
  const revealProgress = arrowProgress.reveal ?? 0;

  // Overview grid bounds
  const numRows        = Math.ceil(steps.length / STEPS_PER_ROW);
  const gridW          = (Math.min(steps.length, STEPS_PER_ROW) - 1) * STEP_SPACING;
  const gridH          = (numRows - 1) * ROW_SPACING;
  const overviewCenter = [gridW / 2, -gridH / 2, 0];
  const overviewZ      = Math.max(35, gridW * 0.78, gridH * 2.0) + 10;

  return (
    <Canvas
      camera={{ position: [0, 0.8, 13.5], fov: 48 }}
      gl={{ antialias:true, toneMapping:THREE.ACESFilmicToneMapping, toneMappingExposure:2.2 }}
      style={{ width:'100%', height:'100%', background:BG_COLOR }}
    >
      <color attach="background" args={[BG_COLOR]} />
      <fog attach="fog" args={[BG_COLOR, overview ? 120 : 28, overview ? 200 : 60]} />

      <Lights activePos={overview ? overviewCenter : currentPos} />
      <CameraRig
        stepPos={currentPos}
        revealProgress={revealProgress}
        overview={overview}
        overviewCenter={overviewCenter}
        overviewZ={overviewZ}
      />

      {/* Pinch/scroll zoom + horizontal pan in overview */}
      {overview && (
        <OrbitControls
          enableRotate={false}
          enablePan={true}
          enableZoom={true}
          zoomSpeed={0.7}
          panSpeed={1.2}
          screenSpacePanning={true}
          minDistance={15}
          maxDistance={100}
          target={overviewCenter}
          mouseButtons={{ LEFT: THREE.MOUSE.PAN, MIDDLE: THREE.MOUSE.DOLLY, RIGHT: THREE.MOUSE.PAN }}
          touches={{ ONE: THREE.TOUCH.PAN, TWO: THREE.TOUCH.DOLLY_PAN }}
          makeDefault={false}
        />
      )}

      {/* Step groups — each at its snake-grid position */}
      {steps.map((step, i) => {
        if (!overview && i > activeIndex) return null;
        const active = !overview && i === activeIndex;
        const pos    = getStepPos(i);
        return (
          <group key={`step-${i}`} position={pos}>
            <StepGroup step={step} active={active} arrowProgress={active ? arrowProgress : {}} />
          </group>
        );
      })}

      {/* Connectors — only in overview mode */}
      {overview && steps.slice(0, -1).map((_, i) => {
        const fromPos = getStepPos(i);
        const toPos   = getStepPos(i + 1);
        return (
          <ConnectorArrow
            key={`conn-${i}`}
            fromPos={fromPos}
            toPos={toPos}
            fromStep={steps[i]}
            toStep={steps[i + 1]}
            active={false}
          />
        );
      })}
    </Canvas>
  );
}
