// The Ember Reach: ten charted worlds, each with one visual signature, one home
// resource and one named discovery. Positions are fixed on the 6400x4200 chart so
// routes, fuel costs and screenshots are the same every run. Distances are in
// chart units; fuel cost of a leg is distance / 42, time is distance / 900 hours.
// Every name, place and faction here is invented for this game.
export const WORLDS = [
  {
    id: 'veyl', name: 'Veyl', x: 1150, y: 900, radius: 150,
    base: '#c98a3d', light: '#f2c078', dark: '#6e4517', signature: 'rings',
    resource: 'helion', resourceName: 'Helion-3',
    blurb: 'Ringed amber giant. Its shepherd moons herd ice into the rings.',
  },
  {
    id: 'tressa', name: 'Tressa', x: 2350, y: 620, radius: 92,
    base: '#4d7ea8', light: '#9fd0e8', dark: '#1d3a52', signature: 'twin-moons',
    resource: 'xeno', resourceName: 'Xenocrystal',
    blurb: 'Twin moons pull a double tide across shallow crystal seas.',
  },
  {
    id: 'pyrrhos', name: 'Pyrrhos', x: 3650, y: 700, radius: 96,
    base: '#8a2f22', light: '#ff7a3c', dark: '#3d1008', signature: 'lava',
    resource: 'ferrite', resourceName: 'Ferrite',
    blurb: 'A young world still cooling. Lava cracks glow through black crust.',
  },
  {
    id: 'glaciem', name: 'Glaciem', x: 4900, y: 950, radius: 104,
    base: '#bcd8e8', light: '#ffffff', dark: '#5d7f96', signature: 'ice-caps',
    resource: 'cryo', resourceName: 'Cryo-Ice',
    blurb: 'White caps over a dark ocean. Something warm sleeps below the ice.',
  },
  {
    id: 'maelstrom', name: 'Maelstrom', x: 5300, y: 2350, radius: 138,
    base: '#7a5aa8', light: '#c9a8ff', dark: '#33204d', signature: 'storm-eye',
    resource: 'spores', resourceName: 'Starspores',
    blurb: 'One storm, wider than a moon, has raged for three hundred years.',
  },
  {
    id: 'spirefall', name: 'Spirefall', x: 4700, y: 3350, radius: 88,
    base: '#3d8a7a', light: '#a8ffe8', dark: '#123f36', signature: 'spires',
    resource: 'xeno', resourceName: 'Xenocrystal',
    blurb: 'Crystal spires sing when the wind crosses them. Miners call it the choir.',
  },
  {
    id: 'umbra', name: 'Umbra', x: 3050, y: 3450, radius: 100,
    base: '#5a4a6e', light: '#b89fd4', dark: '#241a30', signature: 'terminator',
    resource: 'relic', resourceName: 'Relic Alloy',
    blurb: 'Tidally locked. One side burns, one side freezes; life hugs the dusk line.',
  },
  {
    id: 'halcyon', name: 'Halcyon Wreck', x: 1750, y: 2500, radius: 70,
    base: '#8f96a8', light: '#d7dcea', dark: '#3a3f4d', signature: 'wreck',
    resource: 'relic', resourceName: 'Relic Alloy',
    blurb: 'The generation ark Halcyon, dead in orbit for a century. Her logs remain.',
  },
  {
    id: 'lumen', name: 'Lumen Sea', x: 900, y: 3100, radius: 110,
    base: '#1d6e8a', light: '#6fe8d8', dark: '#0a2f3d', signature: 'glow-sea',
    resource: 'biofilm', resourceName: 'Biofilm',
    blurb: 'An ocean that lights itself. The glow follows the ship like curiosity.',
  },
  {
    id: 'anvil', name: 'The Anvil', x: 2900, y: 1750, radius: 64,
    base: '#a88a5a', light: '#e8c88a', dark: '#4d3a1d', signature: 'foundry',
    resource: 'ferrite', resourceName: 'Ferrite',
    blurb: 'A captured asteroid, hollowed into a foundry. Refinery and trade post.',
  },
];

/** The seven resources. Every one is gathered, refined or traded into upgrades. */
export const RESOURCES = [
  { id: 'helion', name: 'Helion-3', color: '#f2c94c', blurb: 'Fusion fuel, skimmed from giants and storms.' },
  { id: 'ferrite', name: 'Ferrite', color: '#ff7a3c', blurb: 'Hull-grade ore from young volcanic crust.' },
  { id: 'cryo', name: 'Cryo-Ice', color: '#9fd0e8', blurb: 'Water ice; refined into fuel and air.' },
  { id: 'xeno', name: 'Xenocrystal', color: '#a8ffe8', blurb: 'Resonant crystal for scanners and drives.' },
  { id: 'biofilm', name: 'Biofilm', color: '#57d9a3', blurb: 'Living film; the base of every med-gel.' },
  { id: 'relic', name: 'Relic Alloy', color: '#d7dcea', blurb: 'Pre-Collapse alloy, better than anything cast today.' },
  { id: 'spores', name: 'Starspores', color: '#c9a8ff', blurb: 'Spores that ride solar wind between worlds.' },
];

/** The five instruments. The first three ship with the Starling; the Deep Probe
 * and the Gravimeter are unlocked by discoveries, never bought. */
export const INSTRUMENTS = [
  { id: 'scanner', key: '1', name: 'Long-Range Scanner', blurb: 'Finds what is out there and how far.' },
  { id: 'spectro', key: '2', name: 'Spectrometer', blurb: 'Reads what a world is made of.' },
  { id: 'sampler', key: '3', name: 'Surface Sampler', blurb: 'Lands the drill and brings back a number.' },
  { id: 'probe', key: '4', name: 'Deep Probe', blurb: 'Sees under ice and rock. Unlock: Glaciem.' },
  { id: 'gravimeter', key: '5', name: 'Gravimeter', blurb: 'Weighs what the eye cannot see. Unlock: Maelstrom.' },
];

/** The fourteen named discoveries. Each one rewrites what the player does next:
 * unlocking an instrument, opening a lane, or teaching a new recipe. */
export const DISCOVERIES = [
  { id: 'd01', world: 'veyl', name: "Veyl's Shepherd Moons", text: 'Two small moons herd the ring ice. Skimming their wakes triples Helion-3 yield.', effect: 'yield-helion' },
  { id: 'd02', world: 'tressa', name: "Tressa's Twin Tide", text: 'The twin moons pull the seas twice a day. Crystal beds are exposed at low tide.', effect: 'yield-xeno' },
  { id: 'd03', world: 'pyrrhos', name: 'Pyrrhos Glass Sea', text: 'A cooled lava flow froze into black glass, rich in Ferrite veins.', effect: 'yield-ferrite' },
  { id: 'd04', world: 'glaciem', name: "Glaciem's Buried Ocean", text: 'Warm water under two kilometres of ice. The Deep Probe is yours now.', effect: 'unlock-probe' },
  { id: 'd05', world: 'maelstrom', name: 'The Eye That Watches Back', text: 'The storm eye holds a perfect calm and a mass that should not be there.', effect: 'unlock-gravimeter' },
  { id: 'd06', world: 'spirefall', name: 'Spirefall Choir', text: 'The spires sing in chords. Tuned crystal doubles spectrometer range.', effect: 'range-spectro' },
  { id: 'd07', world: 'umbra', name: "Umbra's Long Dusk", text: 'A ribbon of twilight, twelve kilometres wide, where relic ruins stand.', effect: 'yield-relic' },
  { id: 'd08', world: 'halcyon', name: "Halcyon's Last Log", text: 'The ark\'s captain logged a safe lane through the belt. The Old Road is open.', effect: 'unlock-road' },
  { id: 'd09', world: 'lumen', name: 'Lumen Sea Bloom', text: 'The glow is one organism, planet-wide. Biofilm yields double at bloom tide.', effect: 'yield-biofilm' },
  { id: 'd10', world: 'anvil', name: "The Anvil's Heart", text: 'The foundry core still burns. Refining here costs half the ice it used to.', effect: 'cheap-refine' },
  { id: 'd11', world: null, name: "The Cartographer's Anomaly", text: 'A signal repeats every 11 minutes from empty space. Something is counting.', effect: 'unlock-anomaly' },
  { id: 'd12', world: null, name: 'The Old Road', text: 'Halcyon\'s lane cuts the long leg to Maelstrom to a third of its fuel.', effect: 'cheap-maelstrom' },
  { id: 'd13', world: null, name: 'The Ember Choir', text: 'Every world hums the same note. The refinery learns a new recipe: spores to fuel.', effect: 'recipe-spores' },
  { id: 'd14', world: null, name: 'First Light of the Reach', text: 'Fourteen discoveries. The atlas is complete, and the Reach finally has a map.', effect: 'atlas-complete' },
];

/** Ten upgrades. Costs are paid in resources; every level changes a real number. */
export const UPGRADES = [
  { id: 'tank', name: 'Extended Fuel Tank', max: 3, cost: [{ r: 'ferrite', n: 10 }, { r: 'cryo', n: 6 }], blurb: '+40 max fuel per level.' },
  { id: 'engine', name: 'Ion Engine Mk II', max: 3, cost: [{ r: 'helion', n: 8 }, { r: 'relic', n: 2 }], blurb: '+18% thrust per level.' },
  { id: 'scanner', name: 'Scanner Array', max: 2, cost: [{ r: 'xeno', n: 8 }, { r: 'ferrite', n: 6 }], blurb: '+35% long-range scan reach per level.' },
  { id: 'spectro', name: 'Spectrometer Lens', max: 2, cost: [{ r: 'xeno', n: 10 }, { r: 'biofilm', n: 4 }], blurb: 'Spectrometer answers in half the time.' },
  { id: 'drill', name: 'Drill Sampler', max: 3, cost: [{ r: 'ferrite', n: 12 }, { r: 'xeno', n: 4 }], blurb: '+4 sampled units per level.' },
  { id: 'cargo', name: 'Cargo Hold', max: 3, cost: [{ r: 'ferrite', n: 8 }, { r: 'cryo', n: 8 }], blurb: '+40 cargo capacity per level.' },
  { id: 'shield', name: 'Shield Plating', max: 2, cost: [{ r: 'relic', n: 4 }, { r: 'ferrite', n: 10 }], blurb: 'Storm and meteor damage halved per level.' },
  { id: 'thrusters', name: 'Manoeuvring Thrusters', max: 2, cost: [{ r: 'helion', n: 6 }, { r: 'xeno', n: 6 }], blurb: '+30% turn rate and stronger retro-burn.' },
  { id: 'sails', name: 'Solar Sails', max: 2, cost: [{ r: 'biofilm', n: 10 }, { r: 'spores', n: 8 }], blurb: '+1 fuel per minute near the star, per level.' },
  { id: 'refinery', name: 'Auto-Refinery', max: 2, cost: [{ r: 'relic', n: 6 }, { r: 'cryo', n: 10 }], blurb: 'Refine ice to fuel in flight, per level faster.' },
];

/** Five random events. Each offers two choices; both cost something, both pay something. */
export const EVENTS = [
  {
    id: 'storm', name: 'Solar Storm', text: 'Ember flares. Charged particles hammer the hull and blind the scanner.',
    choices: [
      { label: 'Ride it out behind Veyl', cost: '2 hours, hull -6', apply: { hours: 2, hull: -6 } },
      { label: 'Burn clear at full thrust', cost: '14 fuel', apply: { fuel: -14 } },
    ],
  },
  {
    id: 'meteors', name: 'Meteor Shower', text: 'A fresh debris field crosses your lane, glittering and fast.',
    choices: [
      { label: 'Thread the field slowly', cost: '3 hours', apply: { hours: 3 } },
      { label: 'Scoop the debris', cost: 'hull -8, gain 6 Ferrite', apply: { hull: -8, gain: { r: 'ferrite', n: 6 } } },
    ],
  },
  {
    id: 'distress', name: 'Distress Signal', text: 'A freighter, the Kestrel Dawn, is dead in the water with a cracked tank.',
    choices: [
      { label: 'Answer the call', cost: '6 Helion-3, gain 10 Relic Alloy + goodwill', apply: { pay: { r: 'helion', n: 6 }, gain: { r: 'relic', n: 10 } } },
      { label: 'Log it and fly on', cost: 'Nothing but the quiet', apply: {} },
    ],
  },
  {
    id: 'ruin', name: 'Ancient Ruin', text: 'A Pre-Collapse beacon wakes as you pass, offering its star chart.',
    choices: [
      { label: 'Dock and copy the chart', cost: '4 hours, gain a discovery', apply: { hours: 4, discovery: true } },
      { label: 'Photograph it from range', cost: '1 hour', apply: { hours: 1 } },
    ],
  },
  {
    id: 'anomaly', name: 'Anomaly Pulse', text: 'The 11-minute signal spikes. For a moment the stars look back.',
    choices: [
      { label: 'Follow the pulse', cost: '10 fuel, gain 8 Starspores', apply: { fuel: -10, gain: { r: 'spores', n: 8 } } },
      { label: 'Shield the instruments', cost: '2 hours', apply: { hours: 2 } },
    ],
  },
];

/** Fuel cost of a leg in fuel units, and its time in hours, from chart distance. */
export function legCost(fromX, fromY, toX, toY) {
  const dist = Math.hypot(toX - fromX, toY - fromY);
  return { fuel: Math.max(4, Math.round(dist / 42)), hours: Math.max(1, Math.round(dist / 900)), dist: Math.round(dist) };
}

export function worldById(id) {
  return WORLDS.find((w) => w.id === id) ?? null;
}

export function resourceById(id) {
  return RESOURCES.find((r) => r.id === id) ?? null;
}
