// Every tuning number and colour in one place. The playfield is a fixed 1280x720
// logical area; the renderer scales it to the window, so no rule below depends on
// the screen size. The world map is 6400x4200 units of open space around the star
// Ember, and ten worlds sit at fixed charted positions so every screenshot is
// reproducible from the same numbers.
export const VIEW = { width: 1280, height: 720 };
export const WORLD = { width: 6400, height: 4200 };
export const STAR = { x: 3200, y: 2100, radius: 150 };

/** The simulation's fixed step, in seconds: 60 updates a second whatever the display's rate. */
export const STEP = 1 / 60;

/** Ship handling: thrust accelerates, drag is light so drift is real, braking is a retro burn. */
export const SHIP = {
  radius: 15,
  thrust: 165,
  turn: 3.6,
  maxSpeed: 340,
  damp: 0.1,
  brake: 2.8,
  fuelBurn: 2.6,
  hull: 100,
};

/** Fuel and the mission clock: the expedition ends at the end of Sol 30. */
export const FUEL = { max: 100, tankBonus: 40, rescueHelion: 8, rescueSols: 2 };
export const CLOCK = { endSol: 30, secondsPerHour: 20, hoursPerSol: 24 };

/** Scan ranges in world units and how long each instrument takes to answer. */
export const SCAN = {
  longRange: 9000,
  spectrometer: 700,
  sampler: 90,
  probe: 500,
  gravimeter: 900,
  sweepSeconds: 3,
  sampleSeconds: 4,
};

/** How often a random event may interrupt a flight, in seconds of play. */
export const EVENT = { minGap: 50, maxGap: 85 };

export const PALETTE = {
  backdrop: '#070a18',
  deepSpace: '#0b1026',
  nebulaA: '#1c2a55',
  nebulaB: '#3a1f4d',
  star: '#ffb347',
  panel: '#0e1428',
  panelEdge: '#2a3a66',
  text: '#e8eefc',
  muted: '#93a1c4',
  dim: '#5d6b8f',
  fuel: '#ffb347',
  fuelLow: '#ff5d5d',
  hull: '#57d9a3',
  accent: '#7fd4ff',
  gold: '#f2c94c',
  danger: '#ff5d5d',
  good: '#57d9a3',
  ship: '#dfe8ff',
  shipTrim: '#ff9d5c',
};

export const FONT = '"Segoe UI", system-ui, -apple-system, sans-serif';
export const FONT_MONO = '"Cascadia Mono", "SF Mono", Consolas, monospace';
