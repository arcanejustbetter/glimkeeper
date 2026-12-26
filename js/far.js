// The far side of the dark: five more wild places and three more towns. Only what they are called and how they behave;
// the ground itself comes from js/lands.js (plans in art/places.cjs), the look from js/farart.js, the people from js/story3.js.
(function (G) {
  const M = G.MAPS, wild = (id, d) => (M[id] = { t: ['.'], exits: {}, wild: [], motes: 10, far: 1, ...d }), town = (id, d) => (M[id] = { t: ['.'], exits: {}, doors: [], town: 1, far: 1, lit: id, ...d });
  wild('briar', { n: 'The Briarwold', mood: 'briar', lit: 'moth', at: [58, 194] });
  town('moth', { n: 'Mothlight', mood: 'moth', at: [100, 160], lamp: ['k_fennimore', 'The Mothlight lamp catches, and ten thousand wings turn round to look. To the east, the dark lets go of the stair down to the sea.'] });
  wild('court', { n: 'The Sunken Court', mood: 'court', cave: 1, lit: 'court', at: [48, 132], lamp: ['k_marisol', 'The drowned beacon catches, green at first, then gold. Something enormous goes past the window and does not seem to mind. The eastern door unseals.', 'Cold, and full of small fish. Marisol keeps the wick.'] });
  wild('cinder', { n: 'The Cinderbarrow', mood: 'cinder', lit: 'wyrm', at: [112, 98] });
  town('wyrm', { n: 'Wyrmrest', mood: 'wyrm', at: [176, 114], lamp: ['k_hrothmund', 'The Wyrmrest lamp catches between the great ribs, and for a moment it looks as if the old dragon has breathed in. The stair to the north clears.'] });
  wild('storm', { n: 'The Thunderhead', mood: 'storm', lit: 'hook', at: [216, 74] });
  town('hook', { n: 'Skyhook', mood: 'hook', at: [178, 40], lamp: ['k_ione', 'The Skyhook lamp catches, and every cloud for a mile turns gold underneath. East of the last dock, a way opens that was not there before.'] });
  wild('last', { n: 'The Last Dark', mood: 'last', cave: 1, lit: 'dawn', at: [258, 30] });
  G.ROADS.push(['vesper', 'briar', 1], ['briar', 'moth'], ['moth', 'court'], ['court', 'cinder'], ['cinder', 'wyrm'], ['wyrm', 'storm'], ['storm', 'hook'], ['hook', 'last']);
})(globalThis.GK = globalThis.GK || {});
