// Guardrail Layer 2: JSON schema + chemistry validation for AI Mode output

const VALID_ELEMENTS = new Set([
  'H','He','Li','Be','B','C','N','O','F','Ne','Na','Mg','Al','Si','P','S',
  'Cl','Ar','K','Ca','Sc','Ti','V','Cr','Mn','Fe','Co','Ni','Cu','Zn','Ga',
  'Ge','As','Se','Br','Kr','Rb','Sr','Y','Zr','Nb','Mo','Tc','Ru','Rh','Pd',
  'Ag','Cd','In','Sn','Sb','Te','I','Xe','Cs','Ba','La','Ce','Hg','Pb','Au',
]);

const VALID_STATES = new Set(['normal', 'breaking', 'forming']);
const VALID_FLASK_STATES = new Set(['aqueous', 'organic-solution', 'gas', 'solid', 'suspension']);
const VALID_FLASK_EFFECTS = new Set(['fizz', 'fumes', 'color-shift', 'crystal', 'none']);
const VALID_TEMPERATURES = new Set(['room', 'reflux', 'hot']);
const VALID_REACTION_TYPES = new Set(['organic', 'inorganic', 'redox', 'acid-base', 'biochem']);

export function validateMechanism(data) {
  const errors = [];

  if (!data || typeof data !== 'object') {
    return { valid: false, errors: ['Response is not a valid object'] };
  }

  if (!data.reactionName || typeof data.reactionName !== 'string') {
    errors.push('Missing reactionName');
  }

  if (!data.reactionType || !VALID_REACTION_TYPES.has(data.reactionType)) {
    errors.push(`Invalid reactionType: ${data.reactionType}`);
  }

  if (!Array.isArray(data.steps) || data.steps.length === 0) {
    return { valid: false, errors: ['No steps found in mechanism'] };
  }

  if (data.steps.length > 10) {
    errors.push('Too many steps (max 10)');
  }

  data.steps.forEach((step, si) => {
    const prefix = `Step ${si + 1}`;

    if (!step.label) errors.push(`${prefix}: missing label`);
    if (!step.narration) errors.push(`${prefix}: missing narration`);

    if (!Array.isArray(step.atoms) || step.atoms.length === 0) {
      errors.push(`${prefix}: no atoms`);
    } else {
      const atomIds = new Set();
      step.atoms.forEach((a, ai) => {
        if (!a.id) errors.push(`${prefix} atom ${ai}: missing id`);
        if (!VALID_ELEMENTS.has(a.element)) errors.push(`${prefix} atom ${ai}: invalid element "${a.element}"`);
        if (!Array.isArray(a.position) || a.position.length !== 3) {
          errors.push(`${prefix} atom ${ai}: position must be [x,y,z]`);
        }
        if (a.id) atomIds.add(a.id);
      });

      if (!Array.isArray(step.bonds)) {
        errors.push(`${prefix}: bonds must be an array`);
      } else {
        step.bonds.forEach((b, bi) => {
          if (!atomIds.has(b.from)) errors.push(`${prefix} bond ${bi}: unknown from atom "${b.from}"`);
          if (!atomIds.has(b.to))   errors.push(`${prefix} bond ${bi}: unknown to atom "${b.to}"`);
          if (![1, 2, 3].includes(b.order)) errors.push(`${prefix} bond ${bi}: order must be 1, 2, or 3`);
          if (!VALID_STATES.has(b.state)) errors.push(`${prefix} bond ${bi}: invalid state "${b.state}"`);
        });
      }
    }

    // Optional cosmetic fields — warn but don't fail
    if (step.flaskState && !VALID_FLASK_STATES.has(step.flaskState)) {
      console.warn(`${prefix}: unknown flaskState "${step.flaskState}" — ignoring`);
    }
    if (step.flaskEffect && !VALID_FLASK_EFFECTS.has(step.flaskEffect)) {
      console.warn(`${prefix}: unknown flaskEffect "${step.flaskEffect}" — ignoring`);
    }
    if (step.temperature && !VALID_TEMPERATURES.has(step.temperature)) {
      console.warn(`${prefix}: unknown temperature "${step.temperature}" — ignoring`);
    }
  });

  return { valid: errors.length === 0, errors };
}
