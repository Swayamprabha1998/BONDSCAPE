// Vercel serverless function — API key never reaches the browser

const SYSTEM_PROMPT = `You are a chemistry expert. Given two reactants, return ONLY a valid JSON object describing the reaction mechanism. No explanation, no markdown, no code fences — pure JSON only.

The JSON must exactly match this schema:
{
  "reactionName": "string",
  "reactionType": "organic | inorganic | redox | acid-base | biochem",
  "steps": [
    {
      "stepNumber": number,
      "label": "short step name",
      "speciesName": "full English name of the species shown (e.g. Hydrochloric Acid + Sodium Hydroxide)",
      "speciesType": "reactant | intermediate | product",
      "narration": "plain English explanation (1-2 sentences)",
      "atoms": [
        { "id": "a1", "element": "SYMBOL", "position": [x, y, z], "charge": 0 }
      ],
      "bonds": [
        { "id": "b1", "from": "a1", "to": "a2", "order": 1, "state": "normal | breaking | forming" }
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

Rules:
- Use valid periodic table element symbols only
- Bond order must be 1, 2, or 3
- Bonded atoms must be exactly 1.3 units apart. Separate molecules must have a 2-unit gap between their closest atoms — never bond atoms from different molecules together.
- Include 3-6 steps. Step 1 must show the reactants (speciesType="reactant", no arrows, no breaking/forming bonds). Last step must show the final product (speciesType="product", no arrows, no breaking/forming bonds). All steps between are speciesType="intermediate".
- Narration must use full spoken names only — never chemical formulas. Write "hydrochloric acid" not "HCl", "water" not "H2O".
- flaskEffect must be one of: fizz, fumes, color-shift, crystal, none
- flaskState must be one of: aqueous, organic-solution, gas, solid, suspension
- temperature must be one of: room, reflux, hot
- Return ONLY the JSON, nothing else`;

async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ ok: false, error: 'Method not allowed' });
  }

  const { reactant1, reactant2 } = req.body || {};

  if (!reactant1?.trim() || !reactant2?.trim()) {
    return res.status(400).json({ ok: false, error: 'Both reactants are required' });
  }

  const apiKey = process.env.OPENAI_API_KEY;
  if (!apiKey) {
    return res.status(500).json({ ok: false, error: 'API not configured' });
  }

  try {
    const aiRes = await fetch('https://api.openai.com/v1/chat/completions', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${apiKey}` },
      body: JSON.stringify({
        model: 'gpt-4o-mini',
        messages: [
          { role: 'system', content: SYSTEM_PROMPT },
          { role: 'user', content: `Reactant 1: ${reactant1}\nReactant 2: ${reactant2}\n\nReturn the mechanism JSON:` }
        ],
        max_tokens: 3000,
        temperature: 0.2,
        response_format: { type: 'json_object' },
      }),
    });

    let data;
    try {
      data = await aiRes.json();
    } catch {
      return res.status(502).json({ ok: false, error: 'AI service returned unreadable data' });
    }

    if (!aiRes.ok) {
      const upstream = data?.error?.message || 'AI service error';
      return res.status(aiRes.status).json({ ok: false, error: upstream });
    }

    const content = data.choices?.[0]?.message?.content;

    if (!content) {
      return res.status(500).json({ ok: false, error: 'No response from AI. Please try again.' });
    }

    let mechanism;
    try {
      const cleaned = String(content).trim().replace(/^```json\s*/i, '').replace(/^```\s*/i, '').replace(/\s*```$/, '');
      mechanism = JSON.parse(cleaned);
    } catch {
      return res.status(500).json({ ok: false, error: 'AI returned invalid data. Please try again.' });
    }

    return res.status(200).json({ ok: true, mechanism });

  } catch (e) {
    console.error('predict-reaction error:', e);
    return res.status(500).json({ ok: false, error: 'Server error. Please try again.' });
  }
}

module.exports = handler;
