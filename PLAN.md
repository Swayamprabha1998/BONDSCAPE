# BONDSCAPE — Build Plan

**Tagline:** Watch Bonds Break. Watch Bonds Form.
**Deadline:** Phase 1 before Monday (July 6, 2026)

---

## 1. Confirmed Visual Decisions

| Decision | Choice |
|---|---|
| UI Theme | Warm cream glassmorphism · base `#F5F0E8` |
| Layout | Full-screen cinematic zoom (flask → molecule → flask) |
| Demo start | Auto-launch Flagship Mode, other modes via floating menu |
| Atom style | Solid glass spheres · `MeshPhysicalMaterial` · `transmission: 0.08` · `clearcoat: 1.0` |
| Atom labels | Floating billboard pill badges above each atom · always face camera |
| Bond: single | One glass cylinder |
| Bond: double | Two parallel cylinders + sigma/pi cloud lobes |
| Bond: triple | Sigma cylinder + 2 perpendicular pi cloud lobe pairs (90° apart) |
| Bond: breaking | Red dashes · fade out · atoms drift apart |
| Bond: forming | Green dashes · materialise segment by segment · solidify |
| Curly arrows | Bezier curve that draws itself like a pen stroke · arrowhead appears at tip |
| Pi clouds | `MeshPhysicalMaterial` · `opacity: 0.72` · breathing pulse animation · two sets at 90° for triple bond |
| Step card | Glassmorphism card top · step name + description + progress dots |
| AI input | Floating bottom bar · slides up only in AI Mode |
| Narration | Browser `SpeechSynthesis` · auto-advances after narration + 1.5s beat |
| Chemistry scope | All chemistry — organic, inorganic, redox, acid-base, biochem |

---

## 2. Tech Stack

| Layer | Choice |
|---|---|
| Frontend | React + Vite |
| 3D rendering | Three.js via React Three Fiber (R3F) |
| Backend | Node.js serverless function on Vercel |
| AI model | `gpt-4o-mini` (AI Mode only) |
| Narration | Browser `SpeechSynthesis` (Web Speech API) |
| PWA | Vite PWA plugin (manifest + service worker) |
| Future native | Capacitor (post-event) |

---

## 3. Project File Structure

```
bondscape/
├── public/
│   ├── manifest.json          # PWA manifest
│   └── icons/                 # App icons (192, 512px)
├── src/
│   ├── main.jsx
│   ├── App.jsx                # Mode router (flagship / ai / rehearsal)
│   ├── modes/
│   │   ├── FlagshipMode.jsx   # Aldol condensation, fully scripted
│   │   ├── AIMode.jsx         # Input bar + prediction + render
│   │   └── RehearsalMode.jsx  # Cached JSON, no API call
│   ├── components/
│   │   ├── MoleculeScene.jsx  # R3F canvas wrapper
│   │   ├── Atom.jsx           # Glass sphere + floating label sprite
│   │   ├── Bond.jsx           # Solid / dashed / pi-cloud bond renderer
│   │   ├── CurlyArrow.jsx     # Self-drawing Bezier arrow tube + cone
│   │   ├── FlaskScene.jsx     # Macroscopic flask (macro zoom layer)
│   │   ├── StepCard.jsx       # Top glassmorphism card
│   │   ├── BottomBar.jsx      # Floating controls + AI input
│   │   └── ModeMenu.jsx       # Floating mode switcher
│   ├── data/
│   │   ├── aldol.json         # Hand-authored aldol condensation steps
│   │   └── rehearsal.json     # Pre-saved AI reaction for rehearsal
│   ├── hooks/
│   │   ├── useNarration.js    # SpeechSynthesis wrapper + auto-advance
│   │   ├── useMechanism.js    # Step state machine (current step, progress)
│   │   └── usePredict.js      # API call + validation + guardrails
│   ├── lib/
│   │   ├── validator.js       # JSON schema + chemistry guardrails
│   │   └── physicalStates.js  # Lookup table: compound → state/color
│   └── styles/
│       └── global.css
├── api/
│   └── predict-reaction.js    # Vercel serverless function (holds API key)
├── vite.config.js
├── vercel.json
└── package.json
```

---

## 4. Mechanism JSON Schema

This schema is used by both Flagship Mode (hand-authored) and AI Mode (GPT output):

```json
{
  "reactionName": "Aldol Condensation",
  "reactionType": "organic | inorganic | redox | acid-base | biochem",
  "steps": [
    {
      "stepNumber": 1,
      "label": "Deprotonation",
      "narration": "Hydroxide ion removes an alpha hydrogen, forming the enolate.",
      "atoms": [
        { "id": "a1", "element": "C", "position": [0, 0, 0], "charge": 0 },
        { "id": "a2", "element": "O", "position": [1.5, 0, 0], "charge": -1 }
      ],
      "bonds": [
        {
          "id": "b1", "from": "a1", "to": "a2",
          "order": 2,
          "state": "normal | breaking | forming"
        }
      ],
      "arrows": [
        { "from": "a1", "to": "b1", "type": "electron-push" }
      ],
      "flaskEffect": "fizz | fumes | color-shift | crystal | none",
      "flaskColor": "#hexcolor",
      "flaskState": "aqueous | organic-solution | gas | solid | suspension",
      "temperature": "room | reflux | hot"
    }
  ]
}
```

---

## 5. Atom Visual Spec

| Element | Color | Emissive | Radius |
|---|---|---|---|
| C | `#0d0d22` | `#1a1a44` | 0.50 |
| O | `#cc0000` | `#880000` | 0.46 |
| H | `#1133cc` | `#0a1e88` | 0.27 |
| N | `#1a7a1a` | `#0a440a` | 0.46 |
| Br | `#884400` | `#442200` | 0.54 |
| Cl | `#22aa22` | `#115511` | 0.50 |
| S | `#ccaa00` | `#886600` | 0.52 |
| P | `#cc6600` | `#883300` | 0.52 |
| Na/K (ions) | `#aa44cc` | `#662299` | 0.44 |

All atoms: `transmission: 0.08` · `roughness: 0.01` · `clearcoat: 1.0` · `clearcoatRoughness: 0.01`

---

## 6. Bond Visual Spec

| Bond state | Visual | Color | Animation |
|---|---|---|---|
| Single (normal) | 1 cylinder · r=0.09 | `#888877` | Static |
| Double (normal) | 2 offset cylinders · r=0.065 each | `#888877` | Static |
| Triple (normal) | Sigma cyl + 2× pi lobe pairs at 90° | `#888877` + `#1155ee` / `#44aaff` | Pi lobes breathe |
| Breaking | Red dashes (7 segments) | `#cc1100` | Segments fade, atoms drift apart |
| Forming | Green dashes (7 segments) | `#00aa55` | Segments materialise, solidify |

---

## 7. Curly Arrow Spec

- Geometry: `THREE.CatmullRomCurve3` → `TubeGeometry` (radius 0.04, radialSegments 8)
- Draw animation: progressive `drawRange` reveal from 0 → full length over ~1.2s
- Easing: ease-in-out
- Arrowhead: `ConeGeometry` · appears at tip when arrow is 92% drawn · colour matches arrow
- Colour: `#dd1100` (electron-push red) always

---

## 8. Flagship Mode — Aldol Condensation Steps

5 steps, hand-authored, chemically verified, no API dependency:

1. **Deprotonation** — OH⁻ removes alpha C–H · enolate forms · O gets red charge glow
2. **Nucleophilic Attack** — enolate C (blue glow) attacks carbonyl C · π bond breaks
3. **Alkoxide Intermediate** — new C–C bond solidifies · O carries negative charge
4. **Protonation** — proton transfer · neutral aldol product (β-hydroxy aldehyde)
5. **E1cb Dehydration** — second deprotonation · OH⁻ leaves as water · conjugated α,β-unsaturated aldehyde forms · conjugated glow payoff

---

## 9. AI Mode — Guardrail Layers

### Layer 1 — Input Guardrails (before API call)
- Reject empty inputs
- Minimum 2 characters per reactant
- Quick GPT pre-check: "Are these valid chemical reactants? Yes/No" (single token response)
- If No → show friendly error, no full prediction call made

### Layer 2 — Output Guardrails (after API returns)
- Strict JSON schema validation (Zod or manual)
- Atom element symbols must be valid periodic table symbols
- Bond order must be 1, 2, or 3
- Bond state must be `normal | breaking | forming`
- `flaskState` must match allowed enum values
- Physical state cross-check: compare GPT's state against `physicalStates.js` lookup table for known compounds
- If validation fails → friendly error message, presenter can retry

### Layer 3 — Trust Signal (UI)
- Flagship Mode: green **"Chemically verified"** badge
- Rehearsal Mode: amber **"Rehearsal mode"** badge
- AI Mode: blue **"AI predicted — verify before citing"** badge

### Layer 4 — Reaction Type Routing (in prompt)
- GPT is instructed to identify reaction type first
- Prompt includes rules per type:
  - Organic: arrow-pushing, electron pairs, curved arrow notation
  - Inorganic: ionic equations, oxidation states, coordination
  - Redox: half-equations, electron transfer
  - Acid-base: proton transfer, Brønsted-Lowry
  - Biochem: enzyme active sites, simplified mechanism

---

## 10. Pacing & Controls

- Auto-play by default, tied to narration
- Each step: TTS narration plays → 1.5s beat → next step (max 9s cap)
- Spacebar or on-screen button: Pause / Resume
- Mode menu: floating top-right corner · tap to switch Flagship / AI / Rehearsal
- Presenter never needs precise clicking during demo

---

## 11. Cinematic Zoom Flow (per step)

1. Open on **macroscopic flask** — liquid colour, fizzing particles, fumes reacting to step state
2. Camera smoothly **zooms into liquid** — molecule appears
3. **Step plays** — curly arrows draw, bonds break/form, labels float above atoms
4. Camera **zooms back out** to flask — colour shifts, fume changes, crystal sparkle etc.

---

## 12. PWA Config

- `manifest.json`: name, short_name, icons, `display: standalone`, `background_color: #F5F0E8`
- Service worker via `vite-plugin-pwa`: caches app shell + `aldol.json` + `rehearsal.json`
- Works fully offline in Flagship + Rehearsal Mode
- AI Mode requires network (shows friendly message if offline)

---

## 13. Vercel Serverless Function — `/api/predict-reaction`

```
POST /api/predict-reaction
Body: { reactant1: string, reactant2: string }

1. Validate inputs (non-empty, min length)
2. Pre-check GPT call: "Valid chemistry? Yes/No"
3. Full prediction call: returns strict JSON matching schema
4. Validate JSON on server before returning to client
5. Return: { ok: true, mechanism: {...} } or { ok: false, error: "message" }
```

API key lives only in Vercel environment variables. Never reaches the browser.

---

## 14. Rehearsal Mode

- Loads `src/data/rehearsal.json` (pre-saved AI mechanism, no API call)
- Identical visual engine as AI Mode
- Amber badge, no network required
- Purpose: let presenter practice pacing, narration, camera flow before the event

---

## 15. Sound Design

**Implementation:** Web Audio API — procedurally generated, zero files, works 100% offline, perfectly synced to animations.

**Playback order:** Narration speaks first → animation fires → sound effect plays. Like a teacher explaining then demonstrating.

**Step sequence per step:**
1. TTS narration plays (explains what's about to happen)
2. Animation begins (curly arrow draws, bonds change)
3. Sound effect fires at the key moment (bond breaks/forms)
4. 1.5s beat → next step

**Sound effects (all 4):**

| Effect | Trigger | Web Audio approach |
|---|---|---|
| Bond breaking crack/snap | When breaking bond dashes fully appear | Short white noise burst + steep volume decay (~80ms) |
| Bond forming chime/ping | When forming bond dashes solidify | Sine wave at 880Hz → fade out (~300ms) · harmonics at 1760Hz |
| Curly arrow whoosh | As arrow begins drawing | Filtered noise sweep, low → high frequency over arrow draw duration |
| Flask ambient bubbling/hiss | Background during each step | Looping low-pass filtered noise · volume tied to flask fume level |

**Hook:** `src/hooks/useSound.js`
- Manages `AudioContext` (created on first user interaction to satisfy browser policy)
- Exposes: `playBreak()`, `playForm()`, `playArrow(duration)`, `startAmbient()`, `stopAmbient()`
- Ambient loop fades in at step start, fades out before narration, fades back in after

**Narration + sound coordination** (`useNarration.js`):
```
speakStep(text)
  → onSpeechEnd → startAnimation()
    → playArrow(arrowDuration)
    → onBondBreak → playBreak()
    → onBondForm  → playForm()
  → wait 1.5s → next step
```

---

## 16. Build Phases

### Phase 1 — Before Monday July 6 (updated with sound)
- [ ] Project scaffold (Vite + React + R3F)
- [ ] `Atom.jsx` — glass sphere + floating label
- [ ] `Bond.jsx` — solid, dashed (breaking/forming), pi clouds
- [ ] `CurlyArrow.jsx` — self-drawing Bezier arrow
- [ ] `MoleculeScene.jsx` — canvas + camera zoom
- [ ] `FlaskScene.jsx` — macro flask with particles/fumes
- [ ] `aldol.json` — hand-authored 5-step mechanism
- [ ] `FlagshipMode.jsx` — polished, fully scripted
- [ ] `StepCard.jsx` + `BottomBar.jsx` + `ModeMenu.jsx` — glassmorphism UI
- [ ] `useNarration.js` — SpeechSynthesis + auto-advance + sound sequencing
- [ ] `useSound.js` — Web Audio API · crack, chime, whoosh, ambient loop
- [ ] `predict-reaction.js` — Vercel serverless function
- [ ] `AIMode.jsx` — input bar, API call, guardrails, render
- [ ] `rehearsal.json` + `RehearsalMode.jsx`
- [ ] PWA manifest + service worker
- [ ] Deploy to Vercel + test on phone + laptop + projector

### Phase 2 — Post-event
- [ ] Capacitor setup for iOS/Android native builds
- [ ] App Store / Play Store assets (icons, splash, listings)
- [ ] Expanded rehearsal library (more pre-saved reactions)
- [ ] Reaction history / favourites (local storage)
