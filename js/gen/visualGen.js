// Picture-first, multi-step generators, added after a review of external test No. 27 and the
// student's feedback that app questions "don't have the pictures". The information needed to answer
// is in the picture (chart, number line, map, shape, grid), as in the real test. Original questions.
// Every answer is computed here and re-solved independently in tools/audit-generators.mjs, which
// reads the numbers back out of the SVG.
import { int, pick, sample, shuffle, options, sortedOptions, NAMES } from './util.js';

const N5 = 5, N4 = 4;
const svgOpen = (w, h, label) => `<svg viewBox="0 0 ${w} ${h}" width="${w}" class="qsvg" role="img" aria-label="${label}" style="max-width:100%">`;
const neg = n => (n < 0 ? `−${-n}` : `${n}`);
const COLS = ['#90caf9', '#1565c0', '#ffcc80', '#a5d6a7', '#ce93d8', '#f48fb1'];
const PIE = ['#90caf9', '#ffcc80', '#a5d6a7', '#ce93d8', '#f48fb1', '#fff59d'];

// ---------- seven-segment digits (segments a b c d e f g) ----------
const SEG = { 0: 'abcdef', 1: 'bc', 2: 'abdeg', 3: 'abcdg', 4: 'bcfg', 5: 'acdfg', 6: 'acdefg', 7: 'abc', 8: 'abcdefg', 9: 'abcdfg' };
function segDigit(d, x0, y0, s = 1, lit = '#c62828') {
  const on = new Set(SEG[d]); const w = 26 * s, h = 46 * s, t = 5 * s;
  const bars = { a: [t, 0, w - 2 * t, t], b: [w - t, t, t, h / 2 - 1.5 * t], c: [w - t, h / 2 + t / 2, t, h / 2 - 1.5 * t], d: [t, h - t, w - 2 * t, t], e: [0, h / 2 + t / 2, t, h / 2 - 1.5 * t], f: [0, t, t, h / 2 - 1.5 * t], g: [t, h / 2 - t / 2, w - 2 * t, t] };
  return `<g data-digit="${d}">${Object.entries(bars).map(([k, [x, y, bw, bh]]) => `<rect class="seg${on.has(k) ? ' on' : ''}" x="${(x0 + x).toFixed(1)}" y="${(y0 + y).toFixed(1)}" width="${bw.toFixed(1)}" height="${bh.toFixed(1)}" rx="${(t / 2).toFixed(1)}" fill="${on.has(k) ? lit : '#f1f1f1'}"/>`).join('')}</g>`;
}

export const visualMaths = [
  // Pie chart: some sectors labelled with %, one with a count → find the total or a missing count.
  { key: 'pieTotal', topic: 'Data Interpretation', diff: 3, make(r) {
    const theme = pick(r, [['favourite pie', ['Apple', 'Pecan', 'Meat', 'Pumpkin', 'Chocolate']], ['favourite sport', ['Soccer', 'Netball', 'Cricket', 'Swimming', 'Tennis']], ['favourite fruit', ['Mango', 'Banana', 'Grapes', 'Apple', 'Kiwi']]]);
    const names = shuffle(r, theme[1]);
    let ps; for (let t = 0; t < 50; t++) { const a = [int(r, 2, 7), int(r, 2, 7), int(r, 2, 7), int(r, 2, 7)].map(x => x * 5); const last = 100 - a.reduce((s, x) => s + x, 0); if (last >= 10 && last <= 40) { ps = [...a, last]; break; } }
    if (!ps) return null;
    const N = pick(r, [80, 120, 140, 160, 180, 200, 240]); const cnt = ps.map(p => N * p / 100); if (!cnt.every(Number.isInteger)) return null;
    // sector 0: shown as a count; 1,2,3: shown as %; 4: no label
    const ask = pick(r, ['total', 'missing']); const both = cnt[0] + cnt[1];
    const cx = 120, cy = 120, R = 100; let ang = -90; let paths = '', labels = '';
    ps.forEach((p, i) => {
      const a0 = ang, a1 = ang + p * 3.6; ang = a1; const rad = d => d * Math.PI / 180;
      const x0 = cx + R * Math.cos(rad(a0)), y0 = cy + R * Math.sin(rad(a0)), x1 = cx + R * Math.cos(rad(a1)), y1 = cy + R * Math.sin(rad(a1));
      paths += `<path d="M${cx},${cy} L${x0.toFixed(1)},${y0.toFixed(1)} A${R},${R} 0 ${p > 50 ? 1 : 0} 1 ${x1.toFixed(1)},${y1.toFixed(1)} Z" fill="${PIE[i]}" stroke="#333"/>`;
      const m = rad((a0 + a1) / 2), lx = cx + R * 0.62 * Math.cos(m), ly = cy + R * 0.62 * Math.sin(m);
      const val = i === 0 ? `${cnt[0]}` : i === 4 ? '' : `${p}%`;
      labels += `<text class="plabel" data-i="${i}" x="${lx.toFixed(1)}" y="${ly.toFixed(1)}" text-anchor="middle" font-size="13"><tspan x="${lx.toFixed(1)}" dy="-2">${names[i]}</tspan>${val ? `<tspan class="pval" x="${lx.toFixed(1)}" dy="15">${val}</tspan>` : ''}</text>`;
    });
    const svg = `${svgOpen(240, 240, 'pie chart')}${paths}${labels}</svg>`;
    const v = ask === 'total' ? N : cnt[4];
    const wrong = ask === 'total' ? [both * 100 / ps[1], cnt[0] * 100 / ps[1], N + 20, N - 20, both * 100 / (ps[1] + ps[2])].map(Math.round) : [N - cnt[0] - cnt[1] - cnt[2], cnt[4] + cnt[0], ps[4], cnt[4] + 4, cnt[4] - 4];
    const { opts, a } = sortedOptions(r, v, wrong.filter(x => Number.isInteger(x) && x > 0 && x !== v), N5);
    if (!opts) return null;
    return { q: `A class survey asked each student their ${theme[0]}. The pie chart shows what was remembered: one sector shows the <b>number</b> of students, three show <b>percentages</b> and one is not labelled.${svg}<b>${both}</b> students chose ${names[0]} or ${names[1]}. ${ask === 'total' ? 'How many students took part in the survey?' : `How many students chose <b>${names[4]}</b>?`}`, opts, a,
      exp: `${names[0]} = ${cnt[0]} (from the chart), so ${names[1]} = ${both} − ${cnt[0]} = ${cnt[1]} students.<br>${names[1]} is ${ps[1]}%, so 1% = ${cnt[1]} ÷ ${ps[1]} = ${cnt[1] / ps[1]} and 100% = <b>${N}</b> students.${ask === 'missing' ? `<br>${names[0]} is ${cnt[0]} ÷ ${N} = ${ps[0]}%. ${names[4]} = 100% − ${ps[0]}% − ${ps[1]}% − ${ps[2]}% − ${ps[3]}% = ${ps[4]}%.<br>${ps[4]}% of ${N} = <b>${cnt[4]}</b> students.` : ''}<br><b>Trap:</b> ${both} is not ${ps[1]}%; take away the ${names[0]} students first.` };
  } },

  // Grouped column graph: read bars, then a share/difference/most question.
  { key: 'barShare', topic: 'Data Interpretation', diff: 3, make(r) {
    const series = pick(r, [['Water', 'Land', 'Air'], ['Books', 'Games', 'Puzzles'], ['Adults', 'Children', 'Seniors']]); const months = ['July', 'August', 'September', 'October', 'November'];
    const val = months.map(() => series.map(() => int(r, 1, 9) * 5));
    const ask = pick(r, ['share', 'diff', 'most']);
    const s = int(r, 0, 2), m = int(r, 0, 4); const tot = i => val.reduce((t, row) => t + row[i], 0);
    const H = 180, top = 50, sc = H / top, BW = 18, GW = 3 * BW + 20, X0 = 34;
    let bars = '', grid = '';
    for (let y = 0; y <= top; y += 5) grid += `<line x1="${X0}" y1="${H - y * sc + 8}" x2="${X0 + months.length * GW}" y2="${H - y * sc + 8}" stroke="${y % 10 ? '#eee' : '#ccc'}"/>${y % 10 ? '' : `<text class="axis" x="${X0 - 4}" y="${H - y * sc + 12}" text-anchor="end" font-size="11">${y}</text>`}`;
    val.forEach((row, mi) => row.forEach((v2, si) => { bars += `<rect class="gbar s${si}" data-m="${mi}" x="${X0 + 6 + mi * GW + si * BW}" y="${(H - v2 * sc + 8).toFixed(1)}" width="${BW - 2}" height="${(v2 * sc).toFixed(1)}" fill="${COLS[si]}" stroke="#333"/>`; }));
    const xl = months.map((mo, mi) => `<text x="${X0 + 6 + mi * GW + 1.5 * BW}" y="${H + 24}" text-anchor="middle" font-size="12">${mo}</text>`).join('');
    const legend = series.map((n, si) => `<rect x="${X0 + si * 90}" y="${H + 34}" width="12" height="12" fill="${COLS[si]}" stroke="#333"/><text x="${X0 + 16 + si * 90}" y="${H + 44}" font-size="12">${n}</text>`).join('');
    const svg = `${svgOpen(X0 + months.length * GW + 10, H + 52, 'grouped column graph')}${grid}${bars}${xl}${legend}</svg>`;
    if (ask === 'share') {
      const pc = Math.round(100 * val[m][s] / tot(s)); const exact = 100 * val[m][s] / tot(s); if (Math.abs(exact - Math.round(exact) - 0.5) < 0.05 || Math.abs(exact - Math.round(exact)) > 0.45) return null;
      const wrong = [Math.round(100 * val[m][s] / val[m].reduce((x, y) => x + y, 0)), Math.round(100 * val[m][s] / (tot(0) + tot(1) + tot(2))), val[m][s], pc + 4, pc - 4, pc + 8];
      const { opts, a } = sortedOptions(r, pc, wrong.filter(x => x > 0 && Math.abs(x - pc) >= 3 && x <= 100), N5, x => `${x}%`); if (!opts) return null;
      return { q: `The graph shows a shop's sales of three kinds of items over five months.${svg}About what percentage of all the <b>${series[s]}</b> sales happened in <b>${months[m]}</b>? (Choose the nearest.)`, opts, a,
        exp: `Read every ${series[s]} bar: ${months.map((mo, i) => `${mo} ${val[i][s]}`).join(', ')}. Total = ${tot(s)}.<br>${months[m]}: ${val[m][s]} out of ${tot(s)} = ${(exact).toFixed(1)}% ≈ <b>${pc}%</b>.<br><b>Trap:</b> don't divide by the ${months[m]} total of all three kinds.` };
    }
    if (ask === 'diff') {
      const [s1, s2] = sample(r, [0, 1, 2], 2); const v = Math.abs(tot(s1) - tot(s2)); if (!v) return null;
      const { opts, a } = sortedOptions(r, v, [Math.abs(val[m][s1] - val[m][s2]), tot(s1), tot(s2), v + 10, v - 10, v + 5].filter(x => x > 0 && x !== v), N5); if (!opts) return null;
      return { q: `The graph shows a shop's sales of three kinds of items over five months.${svg}Over the five months altogether, how many more <b>${tot(s1) > tot(s2) ? series[s1] : series[s2]}</b> than <b>${tot(s1) > tot(s2) ? series[s2] : series[s1]}</b> were sold?`, opts, a,
        exp: `${series[s1]}: ${val.map(rw => rw[s1]).join(' + ')} = ${tot(s1)}.<br>${series[s2]}: ${val.map(rw => rw[s2]).join(' + ')} = ${tot(s2)}.<br>Difference: <b>${v}</b>.` };
    }
    const mt = val.map(rw => rw.reduce((x, y) => x + y, 0)); const best = Math.max(...mt); if (mt.filter(x => x === best).length > 1) return null;
    const ans = months[mt.indexOf(best)]; const { opts, a } = options(r, ans, months.filter(x => x !== ans), N5); if (!opts) return null;
    return { q: `The graph shows a shop's sales of three kinds of items over five months.${svg}In which month were the <b>most items sold altogether</b> (all three kinds added)?`, opts, a,
      exp: `Add the three bars for each month: ${months.map((mo, i) => `${mo} ${val[i].join(' + ')} = ${mt[i]}`).join('; ')}.<br>Most: <b>${ans}</b>.<br><b>Trap:</b> the tallest single bar is not always the biggest total.` };
  } },

  // Points on a grid: describe the relationship between the two ages.
  { key: 'ageGraph', topic: 'Patterns', diff: 2, make(r) {
    const [A, B] = sample(r, NAMES, 2); const kind = pick(r, ['older', 'younger', 'twice', 'half']); const d = pick(r, [2, 3, 4]);
    const f = { older: x => x + d, younger: x => x - d, twice: x => 2 * x, half: x => x / 2 }[kind];
    const xs = { older: [2, 4, 6, 8, 10, 12], younger: [6, 8, 10, 12, 14, 16], twice: [1, 2, 3, 4, 5, 6, 7, 8], half: [2, 4, 6, 8, 10, 12, 14, 16] }[kind];
    const G = 16, S = 13, X0 = 34, Y0 = 16 + G * S;
    let grid = ''; for (let i = 0; i <= G; i++) grid += `<line x1="${X0 + i * S}" y1="16" x2="${X0 + i * S}" y2="${Y0}" stroke="${i % 2 ? '#f0f0f0' : '#ddd'}"/><line x1="${X0}" y1="${Y0 - i * S}" x2="${X0 + G * S}" y2="${Y0 - i * S}" stroke="${i % 2 ? '#f0f0f0' : '#ddd'}"/>${i % 2 ? '' : `<text x="${X0 + i * S}" y="${Y0 + 14}" text-anchor="middle" font-size="10">${i}</text><text x="${X0 - 5}" y="${Y0 - i * S + 4}" text-anchor="end" font-size="10">${i}</text>`}`;
    const pts = xs.map(x => `<circle class="pt" cx="${X0 + x * S}" cy="${Y0 - f(x) * S}" r="4" fill="#1565c0"/>`).join('');
    const svg = `${svgOpen(X0 + G * S + 20, Y0 + 44, 'graph of ages')}${grid}${pts}<text x="${X0 + G * S / 2}" y="${Y0 + 32}" text-anchor="middle" font-size="12">${A}'s age (years)</text><text x="10" y="${16 + G * S / 2}" font-size="12" transform="rotate(-90 10 ${16 + G * S / 2})" text-anchor="middle">${B}'s age (years)</text></svg>`;
    const say = { older: `${B} is ${d} years older than ${A}.`, younger: `${B} is ${d} years younger than ${A}.`, twice: `${B} is twice as old as ${A}.`, half: `${B} is half as old as ${A}.` };
    const all = [say.older, say.younger, say.twice, say.half, `${A} is ${d} years younger than ${B}.`, `${A} is twice as old as ${B}.`, `${B} is ${d + 1} years ${kind === 'younger' ? 'younger' : 'older'} than ${A}.`];
    const truth = s => xs.every(x => { const y = f(x); const m = s.match(/^(\w+) is (\d+) years (older|younger) than (\w+)\.$/); if (m) { const [who, k, dir] = [m[1], +m[2], m[3]]; const me = who === B ? y : x, other = who === B ? x : y; return dir === 'older' ? me - other === k : other - me === k; } const t = s.match(/^(\w+) is (twice|half) as old as (\w+)\.$/); const me = t[1] === B ? y : x, other = t[1] === B ? x : y; return t[2] === 'twice' ? me === 2 * other : me * 2 === other; });
    const right = say[kind]; const wrong = all.filter(s => s !== right && !truth(s));
    const { opts, a } = options(r, right, shuffle(r, wrong), N5); if (!opts) return null;
    return { q: `The graph shows ${A}'s age and ${B}'s age at different times.${svg}Which statement is true for <b>every</b> point on the graph?`, opts, a,
      exp: `Read some points: ${xs.slice(0, 3).map(x => `${A} ${x} → ${B} ${f(x)}`).join(', ')}.<br>${kind === 'twice' || kind === 'half' ? `${B}'s age is always ${kind === 'twice' ? 'double' : 'half'} ${A}'s.` : `${B}'s age is always ${d} ${kind === 'older' ? 'more' : 'less'} than ${A}'s.`}<br>So: <b>${right}</b>` };
  } },

  // Number line with two jumps → number sentence.
  { key: 'numLine', topic: 'Addition and Subtraction', diff: 2, make(r) {
    const a1 = pick(r, [-1, 1]) * int(r, 2, 6); const b = pick(r, [-1, 1]) * int(r, 2, 9); const c = a1 + b; if (c < -7 || c > 7 || c === 0 || Math.sign(b) === Math.sign(a1)) return null;
    const S = 22, X0 = 20, mid = X0 + 8 * S, x = n => mid + n * S;
    let ticks = ''; for (let n = -8; n <= 8; n++) ticks += `<line x1="${x(n)}" y1="70" x2="${x(n)}" y2="78" stroke="#333"/><text x="${x(n)}" y="94" text-anchor="middle" font-size="11">${neg(n)}</text>`;
    const arrow = (cls, from, to, y) => `<line class="${cls}" data-from="${from}" data-to="${to}" x1="${x(from)}" y1="${y}" x2="${x(to)}" y2="${y}" stroke="#c62828" stroke-width="2.5" marker-end="url(#ah)"/><line x1="${x(from)}" y1="${y - 6}" x2="${x(from)}" y2="${y + 6}" stroke="#c62828" stroke-width="2"/>`;
    const svg = `${svgOpen(2 * X0 + 16 * S, 104, 'number line with two jumps')}<defs><marker id="ah" markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto"><path d="M0,0 L8,4 L0,8 Z" fill="#c62828"/></marker></defs><line x1="${X0 - 6}" y1="74" x2="${2 * X0 + 16 * S - 14}" y2="74" stroke="#333" stroke-width="2"/>${ticks}${arrow('arr1', 0, a1, 52)}${arrow('arr2', a1, c, 28)}</svg>`;
    const sent = (p, q, s2) => `${neg(p)} ${q < 0 ? '−' : '+'} ${Math.abs(q)} = ${neg(s2)}`;
    const right = sent(a1, b, c);
    const wrong = [sent(a1, -b, c), sent(a1, b, -c), sent(-a1, b, c), sent(b, a1, c + 2 * Math.sign(b)), sent(a1, b, c + (c > 0 ? 2 : -2)), sent(c, b, a1)].filter(s => { const m = s.replace(/−/g, '-').match(/^(-?\d+) ([+-]) (\d+) = (-?\d+)$/); return m && (+m[1] + (m[2] === '+' ? 1 : -1) * +m[3]) !== +m[4]; });
    const { opts, a } = options(r, right, shuffle(r, wrong), N5); if (!opts) return null;
    return { q: `Rachel uses the number line to show a number sentence. The lower arrow starts at 0. The upper arrow starts where the lower arrow ends.${svg}Which number sentence does the model show?`, opts, a,
      exp: `Lower arrow: from 0 to <b>${neg(a1)}</b>, so the sentence starts with ${neg(a1)}.<br>Upper arrow: from ${neg(a1)} to ${neg(c)}, a jump of ${Math.abs(b)} to the ${b > 0 ? 'right (add)' : 'left (subtract)'}.<br>Answer: <b>${right}</b>. Only this sentence is true AND matches the jumps.` };
  } },

  // Route map: four legs with distances on the picture, times in the text → average speed.
  { key: 'routeSpeed', topic: 'Problem Solving', diff: 3, make(r) {
    const T = pick(r, [60, 90, 120, 150, 180]); const sp = pick(r, [30, 36, 40, 42, 45, 48, 50, 54, 60]); const D = sp * T / 60; if (!Number.isInteger(D) || D < 40 || D > 160) return null;
    const cut = (tot, n, lo) => { for (let t = 0; t < 80; t++) { const p = Array.from({ length: n - 1 }, () => int(r, lo, tot - lo)).sort((x, y) => x - y); const parts = [p[0], ...p.slice(1).map((v, i) => v - p[i]), tot - p[n - 2]]; if (parts.every(x => x >= lo)) return parts; } return null; };
    const dist = cut(D, 4, 6), times = cut(T, 4, 8); if (!dist || !times) return null;
    const P = [[60, 50], [250, 30], [300, 200], [110, 180]]; const L = ['A', 'B', 'C', 'D'];
    const legs = P.map((p, i) => { const q = P[(i + 1) % 4]; const mx = (p[0] + q[0]) / 2, my = (p[1] + q[1]) / 2; const off = [[0, -10], [26, 0], [0, 20], [-28, 0]][i]; return `<line x1="${p[0]}" y1="${p[1]}" x2="${q[0]}" y2="${q[1]}" stroke="#333" stroke-width="2.5"/><text class="leg" data-leg="${i}" x="${mx + off[0]}" y="${my + off[1]}" text-anchor="middle" font-size="13" font-weight="bold">${dist[i]} km</text>`; }).join('');
    const pts = P.map((p, i) => `<circle cx="${p[0]}" cy="${p[1]}" r="5" fill="#1565c0"/><text x="${p[0] + [-14, 6, 10, -14][i]}" y="${p[1] + [-6, -8, 16, 18][i]}" font-size="14" font-weight="bold">${L[i]}</text>`).join('');
    const svg = `${svgOpen(350, 230, 'route map with distances')}${legs}${pts}</svg>`;
    const name = pick(r, NAMES); const avgOfSpeeds = Math.round(dist.reduce((s, d, i) => s + d * 60 / times[i], 0) / 4);
    const { opts, a } = sortedOptions(r, sp, [avgOfSpeeds, Math.round(D / (T / 100)), D, Math.round(D * 60 / (T + 15)), sp + 6, sp - 6].filter(x => x > 0 && x !== sp), N5, x => `${x} km/h`); if (!opts) return null;
    return { q: `${name} rides around the route shown, from A to B (${times[0]} minutes), B to C (${times[1]} minutes), C to D (${times[2]} minutes) and D back to A (${times[3]} minutes), without stopping. (The map is not drawn to scale.)${svg}What was ${name}'s <b>average speed</b> for the whole trip?`, opts, a,
      exp: `Total distance (from the map): ${dist.join(' + ')} = ${D} km.<br>Total time: ${times.join(' + ')} = ${T} minutes = ${T / 60} h.<br>Average speed = ${D} ÷ ${T / 60} = <b>${sp} km/h</b>.<br><b>Trap:</b> averaging the four leg speeds gives the wrong answer; use total distance ÷ total time.` };
  } },

  // Right-angled quadrilateral with labelled lengths → area.
  { key: 'quadArea', topic: 'Area', diff: 3, make(r) {
    const h = int(r, 5, 10), w = int(r, 3, 8), p = w + int(r, 2, 5), q = int(r, 2, h - 2); if ((w * q + p * h) % 2) return null;
    const area = (w * q + p * h) / 2; const S = 20, X0 = 70, Y0 = 20 + h * S;
    const X = v => X0 + v * S, Y = v => Y0 - v * S;
    const svg = `${svgOpen(X0 + p * S + 70, Y0 + 40, 'four-sided shape with measurements')}<polygon points="${X(0)},${Y(0)} ${X(w)},${Y(0)} ${X(p)},${Y(q)} ${X(0)},${Y(h)}" fill="#e3f2fd" stroke="#333" stroke-width="2.5"/><rect x="${X(0)}" y="${Y(0) - 10}" width="10" height="10" fill="none" stroke="#333"/>
      <line x1="${X0 - 18}" y1="${Y(0)}" x2="${X0 - 18}" y2="${Y(h)}" stroke="#555"/><text class="dim" data-dim="h" x="${X0 - 24}" y="${(Y(0) + Y(h)) / 2 + 4}" text-anchor="end" font-size="13">${h} cm</text>
      <line x1="${X(0)}" y1="${Y0 + 16}" x2="${X(w)}" y2="${Y0 + 16}" stroke="#555"/><text class="dim" data-dim="w" x="${(X(0) + X(w)) / 2}" y="${Y0 + 32}" text-anchor="middle" font-size="13">${w} cm</text>
      <line x1="${X(0)}" y1="${Y(q)}" x2="${X(p)}" y2="${Y(q)}" stroke="#555" stroke-dasharray="4 3"/><text class="dim" data-dim="p" x="${(X(0) + X(p)) / 2}" y="${Y(q) - 6}" text-anchor="middle" font-size="13">${p} cm</text>
      <line x1="${X(p) + 18}" y1="${Y(0)}" x2="${X(p) + 18}" y2="${Y(q)}" stroke="#555" stroke-dasharray="4 3"/><text class="dim" data-dim="q" x="${X(p) + 24}" y="${(Y(0) + Y(q)) / 2 + 4}" font-size="13">${q} cm</text></svg>`;
    const { opts, a } = sortedOptions(r, area, [p * h, w * h, (w + p) * h / 2, p * q, p * h - (p - w) * q, area + p].filter(x => Number.isInteger(x) && x !== area && x > 0), N5, x => `${x} cm²`); if (!opts) return null;
    return { q: `The shape has a right angle at the bottom-left corner. The dashed lines show the horizontal distance to the right-hand corner (${p} cm across) and its height above the bottom (${q} cm).${svg}What is the area of the shape?`, opts, a,
      exp: `Split along the dashed line from the left side to the right-hand corner:<br>• Top triangle: base ${p}, height ${h} − ${q} = ${h - q} → ½ × ${p} × ${h - q} = ${p * (h - q) / 2}<br>• Bottom part: a trapezium with parallel sides ${p} and ${w}, height ${q} → ½ × (${p} + ${w}) × ${q} = ${(p + w) * q / 2}<br>Total: <b>${area} cm²</b>.` };
  } },

  // Seven-segment display: count lit bars.
  { key: 'sevenSeg', topic: 'Problem Solving', diff: 2, make(r) {
    const ask = pick(r, ['count', 'more']); const n1 = String(int(r, 1000, 9999)); const n2 = String(int(r, 1000, 9999)); const bars = s => [...s].reduce((t, d) => t + SEG[d].length, 0);
    const key = `<g>${[0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map((d, i) => segDigit(d, 10 + i * 34, 10, 1)).join('')}</g>`;
    const ref = `${svgOpen(350, 70, 'digital digits 0 to 9')}${key}</svg>`;
    const v = ask === 'count' ? bars(n1) : bars(n2) - bars(n1); if (ask === 'more' && v <= 0) return null;
    const show = s => `${svgOpen(4 * 40 + 20, 80, `digital display ${s}`)}${[...s].map((d, i) => segDigit(+d, 14 + i * 40, 12, 1.15)).join('')}</svg>`;
    const { opts, a } = sortedOptions(r, v, [v + 1, v - 1, v + 2, ask === 'count' ? 7 * 4 : bars(n2), ask === 'count' ? v - 3 : bars(n1)].filter(x => x > 0 && x !== v), N5); if (!opts || opts.includes('0')) return null;
    return { q: `A digital display lights up bars to show each digit, like this:${ref}${ask === 'count' ? `How many bars are lit to show <b>${n1}</b>?` : `The display shows <b>${n1}</b>:${show(n1)}It changes to <b>${n2}</b>. How many <b>more</b> bars are lit now?`}`, opts, a,
      exp: `Count the bars for each digit from the key: ${[...(ask === 'count' ? n1 : n1 + n2)].filter((x, i, s) => s.indexOf(x) === i).map(d => `${d} → ${SEG[d].length}`).join(', ')}.<br>${ask === 'count' ? `${[...n1].map(d => SEG[d].length).join(' + ')} = <b>${v}</b>` : `${n2}: ${bars(n2)} bars; ${n1}: ${bars(n1)} bars. Difference: <b>${v}</b>`}.<br><b>Tip:</b> learn the counts: 1 → 2, 7 → 3, 4 → 4, 2/3/5 → 5, 0/6/9 → 6, 8 → 7.` };
  } },
];

export const visualThinking = [
  // Number quilt: each row follows a rule; the patch hides the middle numbers.
  { key: 'quiltGrid', topic: 'Identifying Similarities and Patterns', diff: 3, make(r) {
    const rule = pick(r, [['×2 − 1', x => 2 * x - 1], ['×2 + 1', x => 2 * x + 1], ['×2 + 3', x => 2 * x + 3], ['+ the row number', null]]);
    const col0 = (() => { const a = int(r, 2, 6); const m = pick(r, [2, 3]); const k = pick(r, [-1, 1, -2]); const out = [a]; for (let i = 1; i < 4; i++) out.push(out[i - 1] * m + k); return out.every(v => v > 0 && v < 200) ? out : null; })(); if (!col0) return null;
    const g = col0.map((v, ri) => { const row = [v]; for (let c = 1; c < 4; c++) row.push(rule[1] ? rule[1](row[c - 1]) : row[c - 1] + (ri + 1) * 3); return row; });
    if (Math.max(...g.flat()) > 999) return null;
    const hidden = [[1, 1], [1, 2], [2, 1], [2, 2]]; const isH = (ri, c) => hidden.some(([a1, b1]) => a1 === ri && b1 === c);
    const v = hidden.reduce((s, [ri, c]) => s + g[ri][c], 0);
    const C = 50; let cells = '';
    g.forEach((row, ri) => row.forEach((n, c) => { cells += `<rect x="${10 + c * C}" y="${10 + ri * C}" width="${C}" height="${C}" fill="#fff" stroke="#333"/>${isH(ri, c) ? '' : `<text class="qn" data-r="${ri}" data-c="${c}" x="${10 + c * C + C / 2}" y="${10 + ri * C + C / 2 + 6}" text-anchor="middle" font-size="16" font-weight="bold">${n}</text>`}`; }));
    const svg = `${svgOpen(4 * C + 20, 4 * C + 20, 'number quilt with a patch')}${cells}<rect x="${10 + C}" y="${10 + C}" width="${2 * C}" height="${2 * C}" fill="#90caf9" stroke="#1565c0" stroke-width="3"/></svg>`;
    const { opts, a } = sortedOptions(r, v, [v + 10, v - 10, v + 4, g[1][1] + g[2][2], Math.round(v * 1.1)].filter(x => x > 0 && x !== v), N4); if (!opts) return null;
    return { q: `Every number in this quilt follows a pattern. A patch now covers four numbers in the middle.${svg}What is the <b>sum</b> of the four numbers under the patch?`, opts, a,
      exp: `Look along the top and bottom rows to find the rule: ${g[0].join(' → ')}${rule[1] ? `: each number is the one before <b>${rule[0]}</b>.` : `: each row adds the same amount each time (row 1 adds 3, row 2 adds 6, row 3 adds 9, row 4 adds 12).`}<br>Use it on the middle rows: ${g[1].join(' → ')} and ${g[2].join(' → ')}.<br>Hidden: ${hidden.map(([a1, b1]) => g[a1][b1]).join(' + ')} = <b>${v}</b>.` };
  } },

  // Light switches that toggle bulbs: which order of presses will NOT give the result?
  { key: 'lightSwitch', topic: 'Finding Procedures', diff: 3, make(r) {
    const masks = []; while (masks.length < 4) { const k = int(r, 2, 3); const m = sample(r, [0, 1, 2, 3], k).reduce((s, b) => s | (1 << b), 0); if (!masks.includes(m)) masks.push(m); }
    const target = pick(r, [1, 2, 4, 8, 3, 9, 6]); // bulbs to switch off (bit set = off)
    const seqs = []; const all = []; const rec = (pre) => { if (pre.length === 4) { all.push(pre); return; } for (let s = 0; s < 4; s++) rec([...pre, s]); }; rec([]);
    const res = sq => sq.reduce((x, s) => x ^ masks[s], 0);
    const good = shuffle(r, all.filter(sq => res(sq) === target)), bad = shuffle(r, all.filter(sq => res(sq) !== target));
    if (good.length < 3 || !bad.length) return null;
    const ask = pick(r, ['not', 'will']); const fmt = sq => sq.map(s => `Switch ${s + 1}`).join(', ');
    const right = ask === 'not' ? bad[0] : good[0]; const others = ask === 'not' ? good.slice(0, 3) : bad.slice(0, 3);
    const { opts, a } = options(r, fmt(right), others.map(fmt), N4); if (!opts) return null;
    const bulbs = [0, 1, 2, 3].map(i => `<circle cx="${45 + (i % 2) * 110}" cy="${40 + Math.floor(i / 2) * 80}" r="20" fill="#ffd54f" stroke="#333" stroke-width="2"/><text x="${45 + (i % 2) * 110}" y="${46 + Math.floor(i / 2) * 80}" text-anchor="middle" font-size="16" font-weight="bold">${i + 1}</text>`).join('');
    const svg = `${svgOpen(200, 160, 'four light bulbs, all on')}<rect x="5" y="5" width="190" height="150" fill="none" stroke="#333"/>${bulbs}</svg>`;
    const offList = [0, 1, 2, 3].filter(b => target & (1 << b)).map(b => b + 1);
    return { q: `Four lights are all <b>on</b>. Each switch changes the lights it controls (on → off, off → on):<br>${masks.map((m, i) => `• Switch ${i + 1} changes lights ${[0, 1, 2, 3].filter(b => m & (1 << b)).map(b => b + 1).join(', ')}`).join('<br>')}<br>${svg}The goal is for light${offList.length > 1 ? 's' : ''} <b>${offList.join(' and ')}</b> to be off and the others on. Which order of four presses <b>${ask === 'not' ? 'will NOT' : 'will'}</b> do this?`, opts, a,
      exp: `Count how many times each light is changed: an <b>odd</b> number of changes means off, even means on.<br>${fmt(right)}: ${[0, 1, 2, 3].map(b => `light ${b + 1} changed ${right.filter(s => masks[s] & (1 << b)).length}×`).join(', ')}, which ${ask === 'not' ? 'does <b>not</b> leave' : 'leaves'} exactly light${offList.length > 1 ? 's' : ''} ${offList.join(' and ')} off.<br><b>Tip:</b> the order doesn't matter, only how many times each switch is pressed.` };
  } },

  // Three-activity survey: work through the clues to find who did none.
  { key: 'vennSurvey', topic: 'Finding Procedures', diff: 3, make(r) {
    const [X, Y, Z] = pick(r, [['basketball', 'chess', 'tennis'], ['choir', 'art', 'coding'], ['swimming', 'dance', 'drama']]);
    const all3 = int(r, 3, 12), yz = int(r, 1, 5), xy = int(r, 0, 4), xz = int(r, 0, 4), yOnly = int(r, 4, 14), zOnly = int(r, 5, 18), xOnly = int(r, 20, 60);
    const X_ = xOnly + xy + xz + all3, Y_ = yOnly + xy + yz + all3, Z_ = zOnly + xz + yz + all3; const any = xOnly + yOnly + zOnly + xy + xz + yz + all3; const more1 = xy + xz + yz + all3;
    const total = Math.ceil((any + int(r, 10, 40)) / 10) * 10; const none = total - any; if (X_ - Z_ <= 0) return null;
    const { opts, a } = sortedOptions(r, none, [total - X_ - Y_ - Z_ + all3, total - (X_ + Y_ + Z_), none + xy, none - yz, none + 3, none - 3].filter(x => x > 0 && x !== none), N4); if (!opts) return null;
    return { q: `All ${total} students at a school answered a survey about three after-school activities.<br>• ${X_} students did ${X}.<br>• ${zOnly} students did only ${Z}.<br>• ${yz} students did ${Y} and ${Z} but not ${X}.<br>• ${all3} students did all three.<br>• ${Y_} students did ${Y} altogether.<br>• ${more1} students did more than one activity.<br>• ${X_ - Z_} more students did ${X} than ${Z}.<br>How many students did <b>none</b> of the activities?`, opts, a,
      exp: `Draw three overlapping circles and fill from the middle out.<br>${Z} altogether = ${X_} − ${X_ - Z_} = ${Z_}.<br>More than one: ${more1} = ${all3} (all three) + ${yz} (${Y}&${Z} only) + ${X}&${Y} only + ${X}&${Z} only, so those two add to ${xy + xz}.<br>${Z}: ${Z_} = ${zOnly} + ${yz} + ${all3} + ${X}&${Z} only → ${X}&${Z} only = ${xz}, so ${X}&${Y} only = ${xy}.<br>${Y} only = ${Y_} − ${xy} − ${yz} − ${all3} = ${yOnly}. ${X} only = ${X_} − ${xy} − ${xz} − ${all3} = ${xOnly}.<br>At least one activity: ${xOnly} + ${yOnly} + ${zOnly} + ${xy} + ${xz} + ${yz} + ${all3} = ${any}.<br>None: ${total} − ${any} = <b>${none}</b>.` };
  } },
];

export default visualMaths;
