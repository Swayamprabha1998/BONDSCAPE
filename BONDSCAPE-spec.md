# BONDSCAPE
**Tagline:** Watch Bonds Break. Watch Bonds Form.

A cinematic, chemically-accurate reaction mechanism visualizer built for InfinityVerse Got Latent, designed to run as a live stage demo now and grow into an installable app later.

---

## 1. Purpose

Show a real organic reaction mechanism (electron-pushing, bond breaking/forming, intermediates) in a way that's chemically correct for judges who know chemistry, and visually intuitive ("looks real" — colors, fumes, glow) for everyone else in the room.

Two modes:
- **Flagship Mode** — hand-built, 100% reliable, no internet dependency. The aldol condensation, fully scripted and polished.
- **AI Mode** — audience shouts two reactants, GPT-4o-mini predicts the mechanism live, rendered through the same visual engine.

---

## 2. Tech Stack

| Layer | Choice | Why |
|---|---|---|
| Frontend framework | React + Vite | Fast dev, clean component structure for multiple modes/screens |
| 3D rendering | Three.js via React Three Fiber (R3F) | Lightweight, fast-loading, cross-platform via WebGL — avoids Unity's heavy WebGL export |
| Backend | Node serverless function on Vercel | Proxies OpenAI calls so the API key never reaches the browser |
| AI model | `gpt-4o-mini` | Fast, cheap, sufficient for structured mechanism JSON |
| Narration | Browser `SpeechSynthesis` (Web Speech API) | Free, instant, zero setup |
| Install/offline | PWA (manifest + service worker) | Installable to phone home screen, works on web/Android/iOS browsers with zero app-store submission |
| Future native builds | Capacitor (post-event) | Wraps the same React app into real iOS/Android projects for Play Store/App Store, minimal code change needed |

**Data flow:**
```
Browser (React + R3F)
   → reactant names or "flagship" request
Vercel serverless function (holds OPENAI_API_KEY as env var)
   → calls OpenAI, validates/returns mechanism JSON
Browser
   → renders cinematic zoom animation from JSON
```

---

## 3. Visual Direction

**Palette — "Chemistry Lab" theme:**
- Bunsen flame orange: `#FF6A1A`
- Deep glass blue: `#1B3A6B`
- Toxic fume green: `#7CFF6B`
- Charge-negative red glow: `#FF3B3B`
- Charge/nucleophile blue glow: `#3BA7FF`
- Dark lab background: `#0C0F14` → `#132033` gradient
- Neutral glass/steel: `#B9C4CE`

**Signature visual flow per step (the cinematic "zoom"):**
1. Open on the **macroscopic flask/beaker** — liquid color, fizzing, rising fumes reacting to the current step
2. Camera smoothly **zooms into the liquid** to reveal the **molecular mechanism** — atoms (CPK-colored), bonds, and glowing curved 3D arrows showing electron movement
3. Bond changes are color-coded: **breaking = red pulse → fade**, **forming = green/cyan glow → solidify**
4. Camera **zooms back out** to the flask, which now visually reflects the new state (color shift, fewer fumes, crystal sparkle, etc.)

This applies to both Flagship and AI Mode, so the app feels cohesive regardless of which reaction is running.

---

## 4. Flagship Mode: Aldol Condensation

Hand-scripted, 5 steps, chemically verified, no AI dependency:

1. **Deprotonation** — hydroxide removes an alpha C-H; curved arrow to base; enolate forms (red charge glow on oxygen)
2. **Nucleophilic attack** — enolate carbon (blue glow) attacks a second molecule's carbonyl carbon; arrow shows π electrons moving; carbonyl π bond breaks
3. **Alkoxide intermediate** — new C-C bond solidifies; oxygen carries negative charge
4. **Protonation** — proton transfer forms the neutral aldol product (β-hydroxy aldehyde)
5. **E1cb Dehydration** — second deprotonation pushes out hydroxide as water; forms the conjugated α,β-unsaturated aldehyde (crotonaldehyde) — visible conjugated glow as the final payoff

Each step has a caption + TTS narration line written in plain English alongside the correct chemical term.

---

## 5. AI Mode

**Input UI:** two text fields — "Reactant 1" / "Reactant 2" — plus a **Predict Mechanism** button. Simplest, most reliable live-input method; avoids parsing free-form sentences.

**Backend prompt contract:** the serverless function instructs GPT-4o-mini to return **strict JSON only**, matching a fixed schema:
```json
{
  "reactionName": "string",
  "steps": [
    {
      "label": "plain-English description of this step",
      "atoms": [{ "id": "a1", "element": "C", "position": [x,y,z] }],
      "bonds": [{ "from": "a1", "to": "a2", "order": 1, "state": "normal|breaking|forming" }],
      "arrows": [{ "from": "a1", "to": "bond:a2-a3" }],
      "flaskEffect": "color-shift | fizz | fumes | crystal | none",
      "flaskColor": "#hexcolor"
    }
  ]
}
```
The same renderer used for Flagship Mode consumes this JSON — one visual engine, two data sources.

**Failure handling:** if the API call fails or returns invalid JSON, show a friendly on-screen message and let the presenter retype and retry. No silent fallback needed since Flagship Mode already exists as the guaranteed-safe centerpiece.

---

## 6. Rehearsal Mode

A toggle that replays one **cached example AI-mode reaction** (pre-saved JSON, no API call) — lets you practice pacing, narration, and camera flow without spending API credits or needing internet.

---

## 7. Pacing & Controls

- **Auto-play by default**, tied to narration: each step advances when its TTS narration finishes + a ~1.5s beat, capped at ~9 seconds max per step even if narration runs long
- **Pause/Resume** available anytime (spacebar or on-screen button)
- Presenter never needs precise manual clicking — designed to keep hands free for talking to the room

---

## 8. Security Notes

- OpenAI API key lives **only** in Vercel's environment variables, never shipped in frontend code
- Frontend calls your own `/api/predict-reaction` endpoint, never OpenAI directly
- Rehearsal Mode uses a local cached JSON file, no key needed at all

---

## 9. Roadmap

**Phase 1 (before Monday):** Working PWA — runs great in any browser, installable to phone home screen, Flagship Mode fully polished, AI Mode functional with fallback messaging, Rehearsal Mode included.

**Phase 2 (post-event):** Wrap the same codebase with Capacitor to produce real iOS/Android builds for Play Store/App Store submission — icons, splash screens, store listings, minimal code changes expected since the app is already a clean responsive PWA.

---

## 10. Open Items for Build Time
- Exact 3D coordinates/geometry for each aldol condensation step (I will hand-author these for chemical + visual accuracy)
- Curved-arrow rendering approach (custom `THREE.CatmullRomCurve3` tube geometry with animated draw-in + arrowhead cone)
- Fume/particle system reused across both flask macro shots and molecular zoom (shared particle engine, different emission rules)
