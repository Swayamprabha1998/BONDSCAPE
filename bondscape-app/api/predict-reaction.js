// Vercel serverless function — API key never reaches the browser
export const config = { runtime: 'edge' };

const SYSTEM_PROMPT = `You are a chemistry expert. Given two reactants, return ONLY a valid JSON object describing the reaction mechanism. No explanation, no markdown, no code fences — pure JSON only.

The JSON must exactly match this schema:
{
  "reactionName": "string",
  "reactionType": "organic | inorganic | redox | acid-base | biochem",
  "steps": [
    {
      "stepNumber": number,
      "label": "short step name",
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
- Position coordinates should place atoms 1.2-1.6 units apart (realistic bond lengths)
- Include 3-6 steps showing the complete mechanism
- Identify reaction type correctly (organic/inorganic/redox/acid-base/biochem)
- For inorganic reactions, show ionic species
- For redox, include oxidation state changes in narration
- flaskColor should reflect the actual color of the reaction mixture
- Return ONLY the JSON, nothing else`;

const PRE_CHECK_PROMPT = `Are "${1}" and "${2}" valid chemical compounds or ions that can react together in chemistry? Reply with only "YES" or "NO".`;

export default async function handler(request) {
  if (request.method !== 'POST') {
    return new Response(JSON.stringify({ ok: false, error: 'Method not allowed' }), { status: 405 });
  }

  let body;
  try {
    body = await request.json();
  } catch {
    return new Response(JSON.stringify({ ok: false, error: 'Invalid request body' }), { status: 400 });
  }

  const { reactant1, reactant2 } = body;

  // Layer 1: Input validation
  if (!reactant1?.trim() || !reactant2?.trim()) {
    return new Response(JSON.stringify({ ok: false, error: 'Both reactants are required' }), { status: 400 });
  }
  if (reactant1.trim().length < 2 || reactant2.trim().length < 2) {
    return new Response(JSON.stringify({ ok: false, error: 'Reactant names too short' }), { status: 400 });
  }

  const apiKey = process.env.OPENAI_API_KEY;
  if (!apiKey) {
    return new Response(JSON.stringify({ ok: false, error: 'API not configured' }), { status: 500 });
  }

  try {
    // Layer 1: Pre-check — are these valid chemistry reactants?
    const checkRes = await fetch('https://api.openai.com/v1/chat/completions', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${apiKey}` },
      body: JSON.stringify({
        model: 'gpt-4o-mini',
        messages: [
          { role: 'user', content: `Are "${reactant1}" and "${reactant2}" valid chemical compounds or ions? Reply YES or NO only.` }
        ],
        max_tokens: 3,
        temperature: 0,
      }),
    });

    const checkData = await checkRes.json();
    const checkAnswer = checkData.choices?.[0]?.message?.content?.trim().toUpperCase();
    if (checkAnswer === 'NO') {
      return new Response(JSON.stringify({
        ok: false,
        error: `"${reactant1}" or "${reactant2}" doesn't appear to be a valid chemical compound. Please check the names and try again.`
      }), { status: 422 });
    }

    // Full mechanism prediction
    const res = await fetch('https://api.openai.com/v1/chat/completions', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${apiKey}` },
      body: JSON.stringify({
        model: 'gpt-4o-mini',
        messages: [
          { role: 'system', content: SYSTEM_PROMPT },
          { role: 'user', content: `Reactant 1: ${reactant1}\nReactant 2: ${reactant2}\n\nReturn the mechanism JSON:` }
        ],
        max_tokens: 2500,
        temperature: 0.2,
        response_format: { type: 'json_object' },
      }),
    });

    const data = await res.json();
    const content = data.choices?.[0]?.message?.content;

    if (!content) {
      return new Response(JSON.stringify({ ok: false, error: 'No response from AI. Please try again.' }), { status: 500 });
    }

    let mechanism;
    try {
      mechanism = JSON.parse(content);
    } catch {
      return new Response(JSON.stringify({ ok: false, error: 'AI returned invalid data. Please try again.' }), { status: 500 });
    }

    return new Response(JSON.stringify({ ok: true, mechanism }), {
      status: 200,
      headers: { 'Content-Type': 'application/json' },
    });

  } catch (e) {
    return new Response(JSON.stringify({ ok: false, error: 'Server error. Please try again.' }), { status: 500 });
  }
}
