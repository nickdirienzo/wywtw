// Harbour Air: Tanglewake's soundtrack. A slow sea shanty in D dorian (D E F G A B C), the same scale as
// the harbour's sound effects (scale('dorian', 62)), in a lilting 6/8: one Strudel cycle is one bar of
// six eighth notes. Sixteen bars of chords; two melodies that trade places, and pass-level cycles of
// 3, 4 and 5 (filters, gains, rests) so the texture takes 60 passes to repeat exactly.
// Phases add layers as the pier grows, like Tumble Hill's: the bass, a buoy bell, a concertina
// counter-line. Synth voices only. The app calls soundtrack(key) -> [key, pattern, cps].

export const phases = {
  'tw-harbour0': { name: 'Pier Head', bpm: 60 },
  'tw-harbour1': { name: 'Jetty', bpm: 60 },
  'tw-harbour2': { name: 'The Pier', bpm: 62 },
  'tw-harbour3': { name: 'Out Past the Breakwater', bpm: 63 },
  'tw-leviathan': { name: 'Something Enormous', bpm: 76 },
  'tw-ending': { name: 'Low Tide', bpm: 54 },
};
// bpm here is dotted quarters: a bar of 6/8 is two of them, so cps = bpm / 120.

const PROG = ['Dm', 'Dm', 'C', 'C', 'G', 'G', 'Am', 'Am', 'Dm', 'F', 'C', 'G', 'Dm', 'Am', 'C', 'Dm'];
const PAD = { Dm: '[d3,f3,a3,c4]', C: '[c3,e3,g3,b3]', G: '[b2,d3,g3,a3]', Am: '[a2,c3,e3,g3]', F: '[f3,a3,c4,e4]' };
const ROOT = { Dm: ['d2', 'a2'], C: ['c2', 'g2'], G: ['g1', 'd2'], Am: ['a1', 'e2'], F: ['f2', 'c3'] };
// Melodies, a bar each (six eighths; ~ is a rest, _ holds).
const MEL_A = [
  'a4 _ d5 c5 _ a4', 'g4 _ a4 f4 _ d4', 'e4 _ g4 c5 _ b4', 'g4 _ _ ~ ~ e4',
  'd4 _ g4 b4 _ d5', 'c5 _ b4 a4 _ g4', 'a4 _ c5 e5 _ d5', 'c5 _ _ ~ ~ a4',
  'd5 _ c5 a4 _ f4', 'a4 _ c5 f5 _ e5', 'e5 _ d5 c5 _ g4', 'b4 _ d5 g4 _ a4',
  'f4 _ e4 d4 _ f4', 'e4 _ a4 c5 _ b4', 'g4 _ e4 c4 _ e4', 'd4 _ _ ~ ~ ~',
];
const MEL_B = [
  'd5 _ _ c5 a4 _', 'f4 _ a4 d5 _ _', 'c5 _ b4 g4 _ e4', 'g4 _ _ c5 _ _',
  'b4 _ a4 g4 _ d4', 'g4 _ b4 d5 _ c5', 'e5 _ _ c5 a4 _', 'a4 _ _ ~ ~ ~',
  'f4 _ a4 d5 _ c5', 'a4 _ f4 c5 _ a4', 'g4 _ c5 e5 _ d5', 'd5 _ b4 g4 _ _',
  'a4 _ f4 d4 _ e4', 'c5 _ a4 e4 _ a4', 'c5 _ b4 g4 _ e4', 'd4 _ _ ~ ~ ~',
];
const COUNTER = PROG.map(c => ({ Dm: 'f5 ~ e5 d5 ~ ~', C: 'e5 ~ d5 c5 ~ ~', G: 'd5 ~ c5 b4 ~ ~', Am: 'c5 ~ b4 a4 ~ ~', F: 'a5 ~ g5 f5 ~ ~' }[c]));
const BELL = PROG.map((c, i) => i % 4 === 3 ? '~ ~ ~ a5 ~ ~' : '~ ~ ~ ~ ~ ~');

export function createSoundtrack(S) {
  const cache = new Map();
  const bars = list => '<' + list.map(b => `[${b}]`).join(' ') + '>';
  const cyc = (values, f = 1) => `<${values.map(v => +(v * f).toFixed(3)).join(' ')}>/16`;   // one step per 16-bar pass
  const chords = () => S.note(bars(PROG.map(c => PAD[c])));

  const pad = (f = 1) => chords().s('sawtooth').attack(1.1).decay(1).sustain(0.7).release(2.4)
    .lpf(cyc([680, 620, 740, 600, 700], f)).pan(0.45).room(0.55).gain(0.07).mul(S.gain(cyc([1, 0.9, 0.96, 0.88])));
  // the shanty: melody A and B trade every 16 bars, with a pass resting now and then
  const melody = (f = 1, rel = 0.7) => S.note(bars(MEL_A.concat(MEL_B)))
    .s('triangle').attack(0.02).decay(0.5).sustain(0.45).release(rel).vib(4).vibmod(0.06)
    .lpf(cyc([2000, 1800, 2200, 1900], f)).pan(0.55).room(0.45).gain(0.15).mul(S.gain(cyc([1, 0.94, 0.98], 1)));
  const bass = (f = 1) => S.note(bars(PROG.map(c => `${ROOT[c][0]} ~ ~ ${ROOT[c][1]} ~ ~`)))
    .s('triangle').attack(0.03).decay(0.5).sustain(0.5).release(0.6).lpf(cyc([380, 340, 420], f)).gain(0.22);
  const bell = (f = 1) => S.note(bars(BELL)).s('sine').attack(0.004).decay(1.6).sustain(0).release(1.4)
    .lpf(2600 * f).pan(0.3).room(0.65).gain(0.08);
  const counter = (f = 1) => S.note(bars(COUNTER)).s('square').attack(0.04).decay(0.3).sustain(0.35).release(0.4)
    .lpf(cyc([1100, 1000, 1250, 950], f)).pan(0.68).room(0.4).gain(0.045)
    .mask('<' + Array.from({ length: 48 }, (_, i) => ((i >> 3) % 3 === 1 ? 0 : 1)).join(' ') + '>');
  // the sea: a slow swell of filtered noise every two bars
  const sea = () => S.s('pink').struct('<x ~>').attack(1.6).decay(1).sustain(0.4).release(2).lpf(cyc([500, 420, 560])).gain(0.035).pan(0.4);

  const build = key => {
    if (key === 'tw-leviathan') {
      const pulse = chords().s('sawtooth').struct('x x x x x x').attack(0.02).decay(0.18).sustain(0.25).release(0.15)
        .lpf(900).pan(0.45).room(0.35).gain('[.1 .06 .07 .09 .06 .07]');
      return [pad(1.1).mul(S.gain(0.7)), pulse, bass(1.2).mul(S.gain(1.2)), melody(1.05).mul(S.gain(1.2)), sea().mul(S.gain(1.6))];
    }
    if (key === 'tw-ending') return [pad(1.3), bass(0.9).mul(S.gain(0.8)), melody(1, 1.4), bell(1), sea()];
    const tier = { 'tw-harbour0': 0, 'tw-harbour1': 1, 'tw-harbour2': 2, 'tw-harbour3': 3 }[key] ?? 0;
    const bright = [1, 1.03, 1.07, 1.14][tier];
    const layers = [pad(bright), melody(bright), sea()];
    if (tier >= 1) layers.push(bass(bright));
    if (tier >= 2) layers.push(bell(bright));
    if (tier >= 3) layers.push(counter(bright));
    return layers;
  };
  const soundtrack = phaseKey => {
    const key = phases[phaseKey] ? phaseKey : 'tw-harbour0';
    if (cache.has(key)) return cache.get(key);
    const out = [key, S.stack(...build(key)), phases[key].bpm / 120];
    cache.set(key, out);
    return out;
  };
  return soundtrack;
}
