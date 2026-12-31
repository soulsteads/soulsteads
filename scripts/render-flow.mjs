// Run with Node, Python 3.11 + bpy 4.5, Lato, librsvg, FFmpeg and gifsicle.
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('../', import.meta.url));
const tiles = [
  ['Messaging', 'agent-messaging', 'ice', '#81ccff', 186, 311, 142, 460],
  ['Harness', 'agent-harness', 'jade', '#77f4ce', 710, 311, 172],
  ['Model Router', 'model-router', 'gold', '#ffcc77', 1254, 117, 130, 1068],
  ['Workboard', 'agent-workboard', 'iris', '#c3a7ff', 1254, 311, 130, 1068],
  ['Gateway', 'agent-gateway', 'aqua', '#70e6ec', 1254, 505, 130, 1083],
  ['Agent Manager', 'agent-manager', 'jade', '#87e3c6', 186, 117, 130, 349],
  ['Skillstore', 'agent-skillstore', 'rose', '#ffabce', 186, 505, 130, 345],
].map(([name, key, skin, color, x, y, size, labelX]) => {
  const svg = readFileSync(join(root, 'docs/assets/product-marks', key + '.svg'), 'utf8');
  // Keep the original 32 × 32 viewBox and every stroke. The 3D shell replaces only the background.
  const glyph = svg.match(/<g .*<\/g>/s)?.[0];
  if (!glyph || !svg.includes('viewBox="0 0 32 32"')) throw Error('Unexpected mark: ' + key);
  return { name, skin, color, x, y, size, glyph, labelX };
});

const [messaging, harness, router, board, gateway, manager, skills] = tiles;
const beats = [
  [
    manager,
    'Open chat',
    '',
    'Open Messaging from Agent Manager',
    'In Applications, choose Messaging and sign in to your workspace.',
    48,
  ],
  [
    messaging,
    'Question',
    '',
    'Messaging passes your question to Harness',
    'Harness runs your agent and keeps track of the conversation.',
    44,
  ],
  [
    skills,
    'Checklist',
    '',
    'Harness uses your Skillstore checklist',
    'The skill you installed tells the agent what to check before shipping.',
    50,
  ],
  [
    router,
    'What to check?',
    'Tasks + build',
    'Model Router sends the question to your model',
    'The model suggests checking open tasks and the latest build.',
    60,
  ],
  [
    board,
    'Open tasks?',
    '2 reviews left',
    'Harness checks Workboard',
    'It finds two tasks still waiting for review.',
    56,
  ],
  [
    gateway,
    'Build status?',
    'Build passed',
    'Harness checks the build through Gateway',
    'Your access rules let the agent read the result. The build passed.',
    56,
  ],
  [
    router,
    'Both results',
    'Reply ready',
    'The model puts the results together',
    'Harness asks for a summary through Model Router.',
    56,
  ],
  [
    messaging,
    'Reply',
    '',
    'Messaging delivers the answer',
    'Ask a follow-up in chat or assign reviewers in Workboard.',
    72,
  ],
];
const fps = 16;
const duration = beats.map((beat) => beat.at(-1));
const total = duration.reduce((sum, frames) => sum + frames, 0);
const clamp = (x) => Math.min(1, Math.max(0, x));
const smooth = (x) => clamp(x) ** 2 * (3 - 2 * clamp(x));
const text = (x, y, size, fill, weight, copy, anchor = 'start') =>
  `<text x="${x}" y="${y}" text-anchor="${anchor}" font-family="Lato,sans-serif" font-size="${size}" font-weight="${weight}" fill="${fill}">${copy}</text>`;
const mint = '#83f7d5';
const white = '#f5f9ff';

function background() {
  let dots = '';
  for (let y = 18; y < 625; y += 32) {
    for (let x = 16; x < 1440; x += 32) dots += `<circle cx="${x}" cy="${y}" r="1.3"/>`;
  }
  return `<defs>
    <radialGradient id="night" cx="44%" cy="44%" r="70%">
      <stop stop-color="#102742"/><stop offset=".64" stop-color="#0a172b"/><stop offset="1" stop-color="#060e1d"/>
    </radialGradient>
    <linearGradient id="reply" x2="1" y2=".6"><stop stop-color="#123d42"/><stop offset="1" stop-color="#0a2832"/></linearGradient>
    <linearGradient id="ask" x2="1" y2=".8"><stop stop-color="#163d65"/><stop offset="1" stop-color="#102748"/></linearGradient>
    ${tiles.map(({ color }, i) => `<radialGradient id="a${i}"><stop stop-color="${color}"/><stop offset="1" stop-color="${color}" stop-opacity="0"/></radialGradient>`).join('')}
  </defs>
  <rect width="1440" height="810" fill="url(#night)"/>
  <g fill="#6690ba" opacity=".22">${dots}</g>`;
}

// Sample each connection by arc length so the arrow stays on its light trail.
// Only the application link goes to Messaging. The agent runs in Harness.
function rail(end) {
  const start = end === manager ? messaging : harness;
  const points = [];
  let length = 0;
  for (let j = 0; j <= 200; j++) {
    const t = j / 200;
    const x = end === manager ? start.x + 210 * Math.sin(t * Math.PI) : start.x + (end.x - start.x) * t;
    const bend = end === manager ? smooth(t / 0.8) : smooth(t / 0.73);
    const y = start.y + (end.y - start.y) * bend;
    if (j) length += Math.hypot(x - points[j - 1].x, y - points[j - 1].y);
    points.push({ x, y, length });
  }
  const line = points.map(({ x, y }) => x.toFixed(2) + ',' + y.toFixed(2)).join(' ');
  const at = (f) => {
    const d = length * clamp(f);
    const k = Math.max(
      1,
      points.findIndex((p) => p.length >= d),
    );
    const a = points[k - 1],
      b = points[k],
      u = (d - a.length) / (b.length - a.length);
    return [a.x + (b.x - a.x) * u, a.y + (b.y - a.y) * u, (Math.atan2(b.y - a.y, b.x - a.x) * 180) / Math.PI];
  };
  return { line, length, at, start, end };
}
const rails = [manager, messaging, skills, router, board, gateway].map(rail);
const back = background();

function frame(step, t, n) {
  const [active, query, answer, title, description] = beats[step];
  const final = step === beats.length - 1;
  const inbound = answer ? t >= 0.5 : !final;
  const phase = answer ? (t * 2) % 1 : final ? t * 1.85 : t;
  const travel = smooth((phase - 0.04) / 0.82);
  const hub = active === manager ? messaging : harness;
  const receiver = inbound ? hub : active;
  const color = final ? mint : active.color;
  const delivered = smooth((travel - 0.65) / 0.35);
  const fade = final ? 1 - smooth((t - 0.91) / 0.09) : 1;
  let svg = `<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" width="1440" height="810">${back}`;

  for (const { line, at, length, start, end } of rails) {
    const selected = active === end;
    const completed = beats.slice(0, step).findLast(([tool]) => tool === end);
    const dye = selected ? color : end.color;
    svg += `<g fill="none" stroke-linecap="round">
      <polyline points="${line}" stroke="#030d1e" stroke-width="13"/>
      <polyline points="${line}" stroke="#304361" stroke-width="5"/>
      <polyline points="${line}" stroke="${dye}" stroke-width="3" opacity="${selected ? 0.68 : completed ? 0.42 : 0.08}"/>
      </g>`;
    const from = (start.size * 0.51) / length,
      to = 1 - (end.size * 0.46) / length;
    if (selected) {
      const f = from + (to - from) * (inbound ? 1 - travel : travel);
      const [x, y, angle] = at(f);
      const span = length * (inbound ? 1 - f : f);
      const dash = inbound ? '0 ' + length * f + ' ' + span + ' ' + length : span + ' ' + length;
      svg += `<polyline points="${line}" stroke="${dye}" stroke-width="12" fill="none" opacity=".14" stroke-dasharray="${dash}"/>
        <polyline points="${line}" stroke="${dye}" stroke-width="5" fill="none" stroke-dasharray="${dash}"/>
        <g transform="translate(${x} ${y}) rotate(${angle + (inbound ? 180 : 0)})">
          <circle r="40" fill="url(#a${tiles.indexOf(end)})" opacity=".8"/>
          <path d="M-24 -8L-15 0 -24 8 M-8 -10L4 0 -8 10" stroke="white" stroke-width="6" stroke-linecap="round" stroke-linejoin="round" fill="none"/>
        </g>`;
    }
    const payload = selected ? (inbound && answer ? answer : query) : completed?.[2];
    if (payload) {
      const labelY = end.y + (end === skills || end === gateway ? 46 : -23);
      const left = !selected || inbound ? end.x > start.x : end.x < start.x;
      const arrow = end === manager ? payload + '  ↘' : left ? '←  ' + payload : payload + '  →';
      svg += `<g opacity="${selected ? 1 : fade * 0.86}">${text(end.labelX, labelY, 27, dye, 800, arrow, 'middle')}</g>`;
    }
  }
  tiles.forEach((tile, i) => {
    const { name, skin, color: tint, x, y, size, glyph } = tile;
    const pair = tile === hub || tile === active;
    const strength = !pair ? 0 : tile === receiver ? delivered : 1 - delivered;
    const w = size + strength * 7;
    const r = size * 0.605;
    svg += `<g transform="translate(${x} ${y})">
      <circle r="${w * 1.26}" fill="url(#a${i})" opacity="${0.076 + strength * 0.27}"/>`;
    if (tile === harness) {
      svg += `<circle r="121" stroke="#63ffcf" opacity=".22" stroke-width="2" fill="none"/>
        <circle r="121" stroke="${mint}" opacity=".78" stroke-width="3" stroke-dasharray="46 334.13" stroke-linecap="round" fill="none" transform="rotate(${(n * 720) / total})"/>`;
    }
    svg += `<rect x="${-w * 0.42}" y="${-w * 0.34}" width="${w * 0.84}" height="${w * 0.84}" rx="${w * 0.21}" fill="#010714" opacity=".8"/>
      <rect x="${-w * 0.433}" y="${-w * 0.448}" width="${w * 0.866}" height="${w * 0.866}" rx="${w * 0.22}" stroke="${tint}" fill="none" stroke-width="3" opacity="${0.25 + strength * 0.65}"/>
      <image x="${-w / 2}" y="${-w / 2}" width="${w}" height="${w}" xlink:href="${skin}.png"/>
      <g transform="scale(${w * 0.027}) translate(-16 -16)">${glyph}</g>
      ${text(0, tile === harness ? 164 : r + 23, 34, pair ? white : '#d5e3f5', 800, name, 'middle')}</g>`;
  });

  svg += `<path d="M513 56H907Q937 56 937 86V136Q937 166 907 166H548L499 199L510 166Q483 166 483 136V86Q483 56 513 56Z" fill="url(#ask)" stroke="#3e79aa" stroke-width="2"/>
    ${text(710, 125, 42, white, 800, 'Can we ship today?', 'middle')}`;
  const waiting = smooth((n - duration[0] - 24) / 8) * (final ? 1 - smooth((t - 0.3) / 0.12) : 1);
  if (waiting > 0) {
    svg += `<g opacity="${waiting}">
      <rect x="634" y="516" width="152" height="76" rx="37" fill="url(#reply)" stroke="#389387" stroke-width="2"/>`;
    for (let i = 0; i < 3; i++) {
      const h = Math.max(0, Math.sin((n / fps) * 5.5 - i * 0.8));
      svg += `<circle cx="${676 + i * 34}" cy="${557 - 11 * h}" r="9" fill="${mint}" opacity="${0.42 + 0.58 * h}"/>`;
    }
    svg += '</g>';
  }
  if (final) {
    const show = smooth((t - 0.38) / 0.13) * fade;
    svg += `<g opacity="${show}" transform="translate(0 ${12 * (1 - show)})">
      <path d="M473 513H555L536 480L606 513H947Q975 513 975 541V602Q975 630 947 630H473Q445 630 445 602V541Q445 513 473 513Z" fill="url(#reply)" stroke="#4bab94" stroke-width="2"/>
      ${text(710, 559, 32, mint, 800, 'Not yet. The build passed,', 'middle')}
      ${text(710, 601, 32, white, 700, 'but two tasks still need review.', 'middle')}</g>`;
  }
  svg += `<rect y="650" width="1440" height="160" fill="#0b192b"/>`;
  for (let j = 0; j < beats.length; j++) {
    const width = 1440 / beats.length,
      x = j * width;
    svg += `<rect x="${x}" y="650" width="${width - 5}" height="5" fill="#263850"/>
      <rect x="${x}" y="650" width="${(width - 5) * (j < step ? 1 : j === step ? t : 0)}" height="5" fill="${mint}"/>`;
  }
  svg += `<circle cx="93" cy="731" r="41" fill="#132940" stroke="${color}" stroke-width="2"/>
    ${text(93, 743, 33, color, 900, '0' + (step + 1), 'middle')}
    ${text(170, 722, 40, white, 900, title)}
    ${text(170, 771, 31, '#bfcee2', 500, description)}</svg>`;
  return svg;
}

const preview = process.argv[2];
const temp = preview || mkdtempSync(join(tmpdir(), 'soulsteads-flow-'));
try {
  if (!preview) execFileSync('python3', [join(root, 'scripts/flow-scene.py'), temp], { stdio: 'inherit' });
  let n = 0;
  for (let s = 0; s < beats.length; s++) {
    for (let i = 0; i < duration[s]; i++, n++) {
      if (preview && i !== Math.floor(duration[s] * (s === beats.length - 1 ? 0.7 : 0.26))) continue;
      const path = join(temp, 'frame.svg');
      writeFileSync(path, frame(s, i / duration[s], n));
      execFileSync('rsvg-convert', ['-o', join(temp, (preview ? 'step-' + s : n) + '.png'), path]);
    }
  }
  if (!preview) {
    execFileSync('ffmpeg', [
      '-v',
      'error',
      '-y',
      '-framerate',
      String(fps),
      '-i',
      join(temp, '%d.png'),
      '-filter_complex',
      'split[a][b];[a]palettegen[p];[b][p]paletteuse=dither=none:diff_mode=rectangle',
      '-loop',
      '0',
      join(temp, 'flow.gif'),
    ]);
    const optimized = join(temp, 'optimized.gif');
    execFileSync('gifsicle', ['-O3', join(temp, 'flow.gif'), '-o', optimized]);
    execFileSync('gifsicle', ['-O3', '--lossy=20', optimized, '-o', join(root, 'assets/assistant-flow.gif')]);
  }
} finally {
  if (!preview) rmSync(temp, { recursive: true, force: true });
}
