// Run with Node, Python 3.11 + bpy 4.5, Lato, librsvg, FFmpeg and gifsicle.
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const here = fileURLToPath(new URL('.', import.meta.url));
const products = ['Manager', 'Home', 'Skillstore', 'Messaging', 'Harness', 'Model Router', 'Forge', 'Workboard', 'Gateway'];
const scenes = [
  [3, 'You ask in chat', '“What’s left before we can ship?”'],
  [1, 'Home supplies context', 'Your agent starts with the project instructions you saved.'],
  [2, 'Skillstore adds a skill', 'You can install a reviewed checklist for release day.'],
  [5, 'Harness asks the model', 'Router forwards the request to the model you chose.'],
  [7, 'The agent checks the board', 'Workboard shows two open tasks and who owns them.'],
  [8, 'The agent checks a build', 'Gateway permits only the external actions you approved.'],
  [3, 'You get the answer', '“The build passed. Two tasks still need review.”'],
  [6, 'Repeat it tomorrow', 'Forge can schedule a daily check, even without chat.'],
  [0, 'See where it runs', 'Manager shows the agents and services you registered.'],
];
const mint = '#82ffe1';
const text = (x,y,size,fill,weight,copy,anchor='start') =>
  `<text x="${x}" y="${y}" text-anchor="${anchor}" font-family="Lato, sans-serif" font-size="${size}" font-weight="${weight}" fill="${fill}">${copy}</text>`;

function frame(step, progress) {
  const [active, title, subtitle] = scenes[step];
  let svg = `<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" width="1200" height="760">
    <defs>
      <radialGradient id="glow"><stop stop-color="white"/><stop offset=".22" stop-color="${mint}"/>
      <stop offset="1" stop-color="#00efc0" stop-opacity="0"/></radialGradient>
    </defs>
    <image width="1200" height="760" xlink:href="scene-${active}.png"/>
    <rect width="1200" height="65" fill="#071426"/>
    ${text(43,44,32,'#f4fbff',900,'How your assistant works')}
    ${text(1157,42,20,mint,700,'ONE EXAMPLE WORKFLOW','end')}`;
  // The rail endpoints are projected through the orthographic camera in flow-scene.py.
  const dx = (active%3 - 1)*372, dy = (Math.floor(active/3)-1)*185;
  for (let tail=8; tail>=0; tail--) {
    const t = (progress*2 - tail*.016 + 1)%1;
    const u = [3,4,5,6].includes(step) ? t : 1-t;
    const f = .20 + .62*u;
    const bend = active === 1 ? 149.6 : active === 7 ? -149.6 : 0;
    const x = 600+dx*f + bend*Math.sin(Math.PI*f), y = 340+dy*f;
    svg += `<circle cx="${x}" cy="${y}" r="${7-tail*.65}" fill="white" opacity="${1-tail*.11}"/>`;
    if (!tail) svg += `<circle cx="${x}" cy="${y}" r="28" fill="url(#glow)"/>`;
  }
  products.forEach((name,i) => {
    const x=228+i%3*372, y=233+Math.floor(i/3)*185;
    const on = i === active, w=name.length*15+44;
    svg += `<rect x="${x-w/2}" y="${y-20}" width="${w}" height="40" rx="13" fill="${on ? mint : '#061326'}" stroke="${on ? '#ccfff1' : '#346081'}" stroke-width="1.8"/>
      ${text(x,y+9,25,on ? '#072531':'#f2f9ff',900,name,'middle')}`;
  });
  svg += `<rect y="639" width="1200" height="121" fill="#071426"/>
    <path d="M0 639H1200" stroke="#427596" stroke-width="2"/>
    ${text(42,686,32,mint,900,title)}
    ${text(42,731,28,'#f5f8ff',500,subtitle)}`;
  scenes.forEach((_,i) => {
    svg += `<rect x="${904+i*28}" y="670" width="21" height="7" rx="3" fill="${i <= step ? mint : '#31546c'}"/>`;
  });
  return svg + '</svg>';
}

const temp = mkdtempSync(join(tmpdir(), 'soulsteads-flow-'));
try {
  execFileSync('python3', [join(here,'flow-scene.py'),temp], {stdio:'inherit'});
  const frames = 30;
  for (let i = 0; i < scenes.length*frames; i++) {
    const path = join(temp, 'frame.svg');
    writeFileSync(path, frame(Math.floor(i/frames), i%frames/frames));
    execFileSync('rsvg-convert', ['-o',join(temp,i+'.png'),path]);
  }
  execFileSync('ffmpeg', ['-v','error','-y','-framerate','10','-i',join(temp,'%d.png'),
    '-filter_complex','split[a][b];[a]palettegen[p];[b][p]paletteuse=dither=none:diff_mode=rectangle',
    '-loop','0',join(temp,'flow.gif')]);
  execFileSync('gifsicle', ['-O3',join(temp,'flow.gif'),'-o',join(here,'../assets/assistant-flow.gif')]);
} finally {
  rmSync(temp, {recursive:true, force:true});
}
