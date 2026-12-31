// Main, support, accent, extra. The same four inks go to the print and the wheel.
const COLLECTION = [
  ['High tide',     'cool bold', '#2456D7', '#122457', '#FF5C35', '#FFF0CB'],
  ['Pomelo',        'warm bold', '#FFB1C4', '#9E163A', '#FF5926', '#FFECAC'],
  ['Palm house',    'cool soft', '#E0EAA9', '#124837', '#FFA829', '#67A477'],
  ['Terracotta',    'warm',      '#C45438', '#62261F', '#FFAC40', '#FFE0AB'],
  ['Night garden',  'cool bold', '#B7A5FA', '#28174C', '#EAFA6F', '#6444BF'],
  ['Salt flats',    'soft cool', '#B7DCD5', '#205260', '#F68A67', '#FAEDD5'],
  ['Wild fig',      'warm soft', '#E4AAB2', '#521932', '#FC7951', '#FFE2CD'],
  ['Poolside',      'cool',      '#62D6DF', '#183B81', '#FF7052', '#F6F3DB'],
  ['Buttercup',     'warm bold', '#FFCE35', '#2D241B', '#FF622E', '#FFF7D8'],
  ['Blue hour',     'cool soft', '#90AED3', '#203457', '#FFDB99', '#D8D7EE'],
  ['Café au lait',  'warm soft', '#D9B694', '#49312C', '#AE5434', '#FFF0D7'],
  ['Watermelon',    'bold',      '#F96985', '#17382D', '#CBF562', '#FCE7BE']
].map(([name, tags, ...colours]) => ({name, tags: tags.split(' '), colours, harm: 'tetradic'}));

function typePair(colours) {
  const sorted = [...colours].sort((a, b) => lum(a) - lum(b));
  const ink = sorted[0], paper = sorted.at(-1);
  return {ink, paper, contrast: ratio(ink, paper)};
}

// Store the actual swatches in the existing URL format. Shared themes need no catalogue.
function fromCombination({colours, harm}) {
  const [main, support, accent, extra] = colours;
  const state = fresh(main, harm);
  state.edits.all = {support, accent, extra};
  return state;
}

const matchNames = ['Tonal', 'Neighbors', 'Opposites', 'Split', 'Triad', 'Quartet'];
const suggestions = seed => matchesFor(seed).map((set,i)=>({...set,name:matchNames[i]}));

// Restore a recognisable starting point on shared links without adding new URL fields.
function originalCombination(state) {
  if (Object.keys(state.edits.all).length !== 3) return null;
  const initial = source(state);
  const same = item => item.harm === state.harm && isCurrent(item, initial);
  return COLLECTION.find(same) || suggestions(state.seed).find(same) || null;
}

// Rebuild the four colors together, preserving deliberate page and text edits.
// The dark versions need to follow the new palette too.
function applyCombination(state, item) {
  const next = fromCombination(item);
  state.seed = next.seed;
  state.harm = next.harm;
  state.edits.all = next.edits.all;
  for (const role of COLOURS) delete state.edits.dark[role];
}

function isCurrent(item, colors) {
  return COLOURS.every((role,i) => colors[role] === item.colours[i]);
}
