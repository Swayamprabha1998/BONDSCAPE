// Lookup table: known compound physical states and flask colors at room temperature
// Used to validate / cross-check GPT output in AI Mode guardrails

export const PHYSICAL_STATES = {
  // Common organic compounds
  acetaldehyde:     { state: 'organic-solution', color: '#d4e8f0', phase: 'liquid' },
  acetone:          { state: 'organic-solution', color: '#e8f4d4', phase: 'liquid' },
  ethanol:          { state: 'organic-solution', color: '#f0ead4', phase: 'liquid' },
  methanol:         { state: 'organic-solution', color: '#f0ead4', phase: 'liquid' },
  benzene:          { state: 'organic-solution', color: '#f4f0d4', phase: 'liquid' },
  ethyne:           { state: 'gas',              color: '#e8f0f4', phase: 'gas' },
  ethene:           { state: 'gas',              color: '#e8f0f4', phase: 'gas' },
  crotonaldehyde:   { state: 'organic-solution', color: '#f0e890', phase: 'liquid' },
  // Common inorganic
  water:            { state: 'aqueous',          color: '#b8d4e8', phase: 'liquid' },
  hcl:              { state: 'aqueous',          color: '#e8e4d0', phase: 'gas' },
  naoh:             { state: 'aqueous',          color: '#d0e8d8', phase: 'solid' },
  'sodium hydroxide': { state: 'aqueous',        color: '#d0e8d8', phase: 'solid' },
  h2so4:            { state: 'aqueous',          color: '#e8d8c8', phase: 'liquid' },
  'sulfuric acid':  { state: 'aqueous',          color: '#e8d8c8', phase: 'liquid' },
  nacl:             { state: 'aqueous',          color: '#e8e8e8', phase: 'solid' },
  'calcium carbide':{ state: 'suspension',       color: '#d8d8c8', phase: 'solid' },
  // Acids and bases
  'hydrochloric acid': { state: 'aqueous',       color: '#e8e4d0', phase: 'liquid' },
  'acetic acid':    { state: 'aqueous',          color: '#f0ead4', phase: 'liquid' },
  ammonia:          { state: 'aqueous',          color: '#d4e8d4', phase: 'gas' },
};

export function lookupState(compound) {
  const key = compound.toLowerCase().trim();
  return PHYSICAL_STATES[key] || null;
}

// Flask color by reaction type
export const FLASK_COLORS_BY_TYPE = {
  organic:    '#d4e8f0',
  inorganic:  '#e8d4d4',
  redox:      '#f0e4d0',
  'acid-base':'#d4f0d4',
  biochem:    '#e8d4f0',
};
