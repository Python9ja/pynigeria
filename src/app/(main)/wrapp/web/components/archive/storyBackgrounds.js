// Backgrounds for story beats. Everything is plain CSS values (no Tailwind tokens needed).
// Dark "aura" backgrounds borrow the glowing blobs-plus-grain look of the reference screens, in the recap's green and lime.
export const GRAIN = `url("data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='180' height='180'><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='.85' numOctaves='2' stitchTiles='stitch'/><feColorMatrix values='0 0 0 0 1 0 0 0 0 1 0 0 0 0 1 0 0 0 .6 0'/></filter><rect width='100%' height='100%' filter='url(%23n)'/></svg>")`;

const lightBars = { on: '#FFFFFF', off: 'rgba(255,255,255,.28)' };
const inkBars = { on: '#0A0A0A', off: 'rgba(10,10,10,.22)' };
const lightBtn = { bg: 'rgba(255,255,255,.16)', fg: '#FFFFFF' };
const inkBtn = { bg: '#0A0A0A', fg: '#FFFFFF' };

export const BACKGROUNDS = {
  aura: {
    base: '#06281F', fg: '#FFFFFF', accent: '#DFFF3A', bars: lightBars, btn: lightBtn, grain: 0.35,
    layers: [
      'radial-gradient(70% 38% at 12% -4%, rgba(223,255,58,.6), transparent 70%)',
      'radial-gradient(70% 40% at 100% 6%, rgba(25,201,104,.6), transparent 70%)',
      'radial-gradient(80% 40% at 0% 102%, rgba(25,201,104,.55), transparent 70%)',
      'radial-gradient(60% 34% at 96% 98%, rgba(223,255,58,.4), transparent 70%)',
    ],
  },
  aura2: {
    base: '#06281F', fg: '#FFFFFF', accent: '#DFFF3A', bars: lightBars, btn: lightBtn, grain: 0.35,
    layers: [
      'radial-gradient(70% 38% at 90% -4%, rgba(25,201,104,.6), transparent 70%)',
      'radial-gradient(60% 34% at 0% 8%, rgba(223,255,58,.4), transparent 70%)',
      'radial-gradient(80% 42% at 100% 102%, rgba(223,255,58,.55), transparent 70%)',
      'radial-gradient(70% 38% at 4% 98%, rgba(25,201,104,.55), transparent 70%)',
    ],
  },
  night: {
    base: '#0A0A0A', fg: '#FFFFFF', accent: '#DFFF3A', bars: lightBars, btn: lightBtn, grain: 0.3,
    layers: [
      'radial-gradient(80% 30% at 50% -6%, rgba(25,201,104,.55), transparent 70%)',
      'radial-gradient(90% 34% at 50% 106%, rgba(223,255,58,.45), transparent 70%)',
      'radial-gradient(40% 22% at 100% 50%, rgba(25,201,104,.25), transparent 70%)',
    ],
  },
  green: { base: '#19C968', fg: '#0A0A0A', accent: '#0A0A0A', bars: inkBars, btn: inkBtn, grain: 0.3, layers: [] },
  mist: { base: '#F1F1EC', fg: '#0A0A0A', accent: '#0A0A0A', bars: inkBars, btn: inkBtn, grain: 0.2, layers: [] },
};

export const bgStyle = (b) => ({ background: [...b.layers, b.base].join(', ') });
