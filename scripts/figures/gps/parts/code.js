// The real C/A code of a GPS satellite, from its two ten-cell registers (IS-GPS-200), and its correlation.
// Satellite 14 takes cells 7 and 8 of the second register.
export function registers(steps, taps = [7, 8]) {
  let g1 = Array(10).fill(1), g2 = Array(10).fill(1);
  const out = [], states = [];
  for (let i = 0; i < steps; i++) {
    states.push([g1.slice(), g2.slice()]);
    out.push(g1[9] ^ g2[taps[0] - 1] ^ g2[taps[1] - 1]);
    const a = g1[2] ^ g1[9], b = g2[1] ^ g2[2] ^ g2[5] ^ g2[7] ^ g2[8] ^ g2[9];
    g1 = [a, ...g1.slice(0, 9)]; g2 = [b, ...g2.slice(0, 9)];
  }
  return { out, states };
}
export const code = (taps) => registers(1023, taps).out.map((b) => (b ? -1 : 1));
export const firstOctal = (taps) => parseInt(registers(10, taps).out.join(""), 2).toString(8);
// total over one code for a shift in chips, whole or not (straight lines in between)
export function correlate(c, shift) {
  const n = c.length, a = Math.floor(shift), t = shift - a;
  const whole = (s) => c.reduce((sum, v, i) => sum + v * c[(((i + s) % n) + n) % n], 0);
  return (1 - t) * whole(a) + (t ? t * whole(a + 1) : 0);
}
// repeatable noise, roughly bell-shaped
export function noise(seed = 7) { let s = seed; const u = () => { s = (s * 16807) % 2147483647; return s / 2147483647; }; return () => (u() + u() + u() + u() + u() + u() - 3) * 1.41; }
