/* 02 works: an engineering bench to explore, category picks, a wall of draggable prints, and a project sheet.
   Projects are Dhruv's own; figures come from the project reports. */
(() => {
'use strict';
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const gearPath = (window.V2 && V2.gearPath) || (() => '');

const CATS = {
  design: { name: 'Design', thing: 'The screen', note: 'CAD models, mechanisms and CAM' },
  automation: { name: 'Automation', thing: 'The robot arm', note: 'Robot cells, grippers and inspection' },
  programming: { name: 'Programming', thing: 'The laptop', note: 'Code, sensing and embedded devices' },
  simulation: { name: 'Simulation', thing: 'The test rig', note: 'FEA, forming and fatigue' },
  contact: { name: 'Contact', thing: 'The phone', note: 'Say hello, I reply fast' },
};
const ORDER = ['design', 'automation', 'programming', 'simulation', 'contact'];
// img: a still for the print and sheet; video: plays on the sheet when there is one
const M = '../assets/high-res/';
const PROJECTS = [
  { cat: 'automation', title: 'Smart gripper and robot cell simulation', year: '2026', where: 'TU Clausthal · Design for Industry 4.0',
    tools: 'Siemens NX, NX MCD, ABB GoFa, Python, XGBoost', result: '12,212 production cycles analysed',
    img: M + 'gripper-cell.webp', video: M + 'gripper-cell.mp4', more: [M + 'gripper-mechanism.webp'],
    sum: 'A motor-driven three-jaw scroll gripper for cylindrical parts, taken from concept evaluation and CAD assembly through virtual commissioning of a robot cell and analysis of its production data.',
    how: 'The scroll and radial guides move the three jaws together so the part is always centred. An ABB GoFa pick-and-place cell was then built in Siemens NX MCD, with part detection, conveyor stop logic and condition-based gripping, transfer and placement. Models trained on a supplied dataset of 12,212 cycles then predicted energy use and warned of slowdowns, and were checked on random and on later, unseen cycles.',
    learned: 'A gripper is part of a whole system: jaws, robot motion, sensors and sequence logic all have to agree before the cell handles parts reliably.',
    stats: [['12,212', 'production cycles analysed'], ['0.92', 'energy-model R², random split'], ['0.50', 'energy-model R², later unseen cycles'], ['0.71', 'slowdown-warning F1']] },
  { cat: 'design', title: 'Automated spring insertion prototype', year: '2024', where: 'Elmex Controls · B.Tech project',
    tools: 'Solid Edge, pneumatics, guide rails', result: 'Roller-press concept for automatic insertion',
    img: M + 'spring-insertion.webp',
    sum: 'Mechanisms to automate spring insertion in electrical terminal links, refined from a punch-and-die approach to a guided roller press.',
    how: 'The final concept combines a spring feeder, pneumatic movement and guide rails that present the spring and position the terminal link. The link then travels beneath a roller that presses the spring into place. Treating the sequence as connected mechanisms made orientation, alignment and controlled movement the centre of the design.',
    learned: 'Breaking a short manual task into feed, align, move and seat showed that guidance and clearance matter as much as pressing force.',
    stats: [['2', 'pressing concepts compared'], ['4', 'sequence steps: feed, align, move, seat']] },
  { cat: 'simulation', title: 'Robotic bending with FEM springback correction', year: '2025', where: 'TU Clausthal · Intelligent Forming Systems',
    tools: 'Python, LS-DYNA, FEM', result: 'Graded 1.0 (6 ECTS)',
    sum: 'A Python tool that plans robotic sheet-metal bending and corrects for springback, with every predicted correction checked in a fresh FEM run.',
    how: 'The tool runs LS-DYNA simulations remotely, extracts the deformed sheet-edge geometry and measures how far it sits from the target. Inverse, forward and sensitivity models trained on the results predict a Z-axis correction, which a new simulation verifies and can refine. A graphical interface brings case selection, simulation, correction and result review into one workflow.',
    learned: 'A commanded bend position is not the final geometry after unloading, and a data-driven estimate is worth most when physics checks it.',
    stats: [['1.0', 'final grade, 6 ECTS'], ['3', 'models: inverse, forward, sensitivity'], ['FEM', 're-run to verify each correction']] },
  { cat: 'design', title: 'CAM process planning for a gearbox housing', year: '2025/26', where: 'TU Clausthal · Lab Digital Production',
    tools: 'Siemens NX CAM, Sinumerik, 3-axis milling', result: 'Graded 1.3',
    img: M + 'gearbox-cam.webp', video: M + 'gearbox-cam.mp4',
    sum: 'Milling toolpaths for a gearbox housing, planned and simulated on a three-axis vertical milling machine from an aluminium billet.',
    how: 'The part was first reviewed for manufacturability, and bores, mounting features and edges were adapted. Four workpiece orientations gave access to the different faces, and operations such as adaptive milling and floor facing were ordered into one practical process sequence and simulated in Siemens NX.',
    learned: 'Three-axis machining depends on access and setups: which faces can be reached decides the operations and their order.',
    stats: [['4', 'workpiece orientations'], ['207 × 205 × 191', 'mm aluminium billet'], ['1.3', 'grade']] },
  { cat: 'programming', title: 'Real-time fatigue damage assessment', year: '2025', where: 'TU Clausthal · Interdisciplinary Engineering Project',
    tools: 'Arduino Nano, embedded C++, Python', result: 'Within 0.2% of a Python reference',
    sum: 'An Arduino device that assesses fatigue damage while strain data arrives, so the analysis runs during a test instead of after it.',
    how: 'The device filters small signal fluctuations, finds turning points and applies rainflow counting to extract load cycles. With only 2 KB of RAM, the counting uses a bounded 60-entry stack instead of storing the signal. Counted cycles feed an S–N curve and Miner’s rule for accumulated damage, and results are logged to an SD card and compared with a Python reference.',
    learned: 'On a small device, signal handling and storage matter as much as the damage calculation, and every step needs checking before the final number is trusted.',
    stats: [['< 0.2%', 'cycle-count deviation from Python'], ['500 Hz', 'strain sampling rate'], ['2 KB', 'RAM, handled with a 60-entry stack']] },
  { cat: 'automation', title: 'Automated visual inspection of terminal links', year: '2024', where: 'Elmex Controls · Vadodara',
    tools: 'Machine vision, four cameras, acceptance ranges', result: 'Automatic OK / NOT OK on the line',
    img: M + 'inspection-bed-teal.webp',
    sum: 'A multi-camera inspection for electrical terminal links in an assembly environment that sorts each link as OK or NOT OK for separation on the line.',
    how: 'I configured reference images and feature checks across top, rear, left and right views to catch missing or misoriented components, bent current bars and moulding defects. Setting acceptance ranges and reviewing repeated runs separated real defects from normal variation between parts.',
    learned: 'Detecting a feature is only half of inspection: it also has to accept good parts, and production evidence is what tunes the checks.',
    stats: [['4', 'camera views'], ['OK / NOT OK', 'automatic classification']] },
  { cat: 'simulation', title: 'Copper alloy notch support modelling', year: '2026', where: 'TU Clausthal · Interdisciplinary Research Project',
    tools: 'FEA, DIN 50100, FKM guideline', result: 'Model R² 0.953, graded 1.0',
    sum: 'An FKM-compatible model that estimates how much notch support copper alloys give under cyclic loading, turned into a design chart and spreadsheet.',
    how: 'Fatigue tests on smooth and notched specimens were evaluated with the DIN 50100 staircase method, fatigue notch factors calculated, and stress concentrations checked with finite-element analysis. The model links notch support to tensile strength and the stress gradient at the notch, and the calibrated relationship became a chart for estimating the support factor from alloy strength and geometry.',
    learned: 'Peak elastic stress at a notch does not describe fatigue strength on its own; test data and FEA have to agree before a model can be calibrated.',
    stats: [['0.953', 'model R² (RMSE 0.033)'], ['4', 'copper-alloy groups, Rm 300–675 MPa'], ['0.104 / 864', 'calibrated aG / bG (MPa)']] },
];
const count = c => c === 'all' ? PROJECTS.length : PROJECTS.filter(p => p.cat === c).length;
const pad = n => String(n).padStart(2, '0');
$$('[data-count-of=projects]').forEach(b => { b.dataset.count = PROJECTS.length; });
$$('[data-count-of=tuc]').forEach(b => { b.textContent = PROJECTS.filter(p => p.where.startsWith('TU Clausthal')).length; });

/* a small code editor, drawn once and used on the laptop and on prints: real lines from the rainflow idea, coloured like an editor */
const CODE = [
  [['kw', 'import'], ['', ' numpy '], ['kw', 'as'], ['', ' np']],
  [['kw', 'def'], ['fn', ' rainflow'], ['', '(x):']],
  [['', '  '], ['kw', 'for'], ['', ' p '], ['kw', 'in'], ['fn', ' peaks'], ['', '(x):']],
  [['', '    stack.'], ['fn', 'append'], ['', '(p)']],
  [['', '  '], ['kw', 'return'], ['st', ' damage']],
];
const INK = { kw: '#fa862b', fn: '#7fd1c7', st: '#e8c36a', '': '#e6eeee' };
const editor = (x, y, w, h, fs) => {
  const top = fs * 1.5, lh = (h - top) / 5.7;
  return `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="2" fill="#10282c"/><rect x="${x}" y="${y}" width="${w}" height="${top}" rx="2" fill="#24494e"/>
  ${['#aa4211', '#d9a441', '#56a08f'].map((c, i) => `<circle cx="${x + fs * (.8 + i * .75)}" cy="${y + top / 2}" r="${fs * .24}" fill="${c}"/>`).join('')}
  <text x="${x + w / 2}" y="${y + top * .7}" fill="#c9d8d8" font-size="${fs * .8}" text-anchor="middle" font-family="ui-monospace,Consolas,monospace">fatigue.py</text>
  <g font-family="ui-monospace,Consolas,Menlo,monospace" font-size="${fs}" font-weight="600">${CODE.map((l, i) => { const ly = y + top + lh * (i + 1);
    return `<text x="${x + fs * .55}" y="${ly}" fill="#5f8586">${i + 1}</text><text class="code-ln" style="--l:${i}" x="${x + fs * 1.7}" y="${ly}" xml:space="preserve">${l.map(([k, t]) => `<tspan fill="${INK[k]}">${t}</tspan>`).join('')}</text>`; }).join('')}</g>
  <rect class="code-cur" x="${x + fs * 11.2}" y="${y + top + lh * 5 - fs * .85}" width="${fs * .55}" height="${fs}" fill="#fa862b"/>`;
};

/* ---------- covers: a small drawing per category, for projects without a photo ---------- */
const COVER = {
  design: `<svg viewBox="0 0 160 120" preserveAspectRatio="xMidYMid slice"><rect width="160" height="120" fill="#1f4a50"/>
    <path d="M0 0H160M0 12H160M0 24H160M0 36H160M0 48H160M0 60H160M0 72H160M0 84H160M0 96H160M0 108H160M12 0V120M24 0V120M36 0V120M48 0V120M60 0V120M72 0V120M84 0V120M96 0V120M108 0V120M120 0V120M132 0V120M144 0V120" stroke="#2f646b" stroke-width=".6"/>
    <g fill="none" stroke="#d3e6e4" stroke-width="1.4"><path d="M46 78l34-18 34 18-34 18z"/><path d="M46 78v-24l34-18 34 18v24"/><path d="M46 54l34 18 34-18M80 72v24"/><ellipse cx="80" cy="45" rx="10" ry="5"/></g>
    <path d="M40 104h80M40 100v8M120 100v8" stroke="#fa862b" stroke-width="1"/><text x="80" y="101" fill="#fa862b" font-size="6" text-anchor="middle" font-family="monospace">207 mm</text></svg>`,
  automation: `<svg viewBox="0 0 160 120" preserveAspectRatio="xMidYMid slice"><rect width="160" height="120" fill="#e9edec"/>
    <rect x="0" y="96" width="160" height="24" fill="#dbe1e0"/><rect x="50" y="88" width="40" height="10" rx="2" fill="#193c41"/>
    <path d="M70 88L58 52L104 34" fill="none" stroke="#315d64" stroke-width="10" stroke-linecap="round" stroke-linejoin="round"/>
    <circle cx="70" cy="88" r="7" fill="#193c41"/><circle cx="58" cy="52" r="6" fill="#193c41"/><circle cx="104" cy="34" r="5" fill="#193c41"/>
    <path d="M104 38v10M98 48h12M98 48v8M110 48v8" stroke="#193c41" stroke-width="3" fill="none"/><rect x="96" y="80" width="20" height="16" fill="#fa862b"/></svg>`,
  simulation: `<svg viewBox="0 0 160 120" preserveAspectRatio="xMidYMid slice"><defs><linearGradient id="fea" x1="0" x2="1">
    <stop offset="0" stop-color="#193c41"/><stop offset=".3" stop-color="#315d64"/><stop offset=".55" stop-color="#d9a441"/><stop offset=".8" stop-color="#fa862b"/><stop offset="1" stop-color="#aa4211"/></linearGradient></defs>
    <rect width="160" height="120" fill="#ffffff"/><path d="M16 78C40 78 52 40 80 40s40 38 64 38v14H16z" fill="url(#fea)"/>
    <path d="M16 78C40 78 52 40 80 40s40 38 64 38" fill="none" stroke="#193c41" stroke-width="1"/>
    <path d="M28 92V72M44 92V60M60 92V47M76 92V41M92 92V43M108 92V55M124 92V69M140 92V78" stroke="#fff" stroke-opacity=".35" stroke-width=".8"/>
    <path d="M16 100h128" stroke="#193c41" stroke-width="2"/><path d="M80 18v16M74 28l6 6 6-6" stroke="#aa4211" stroke-width="2" fill="none"/></svg>`,
  programming: `<svg viewBox="0 0 160 120" preserveAspectRatio="xMidYMid slice"><rect width="160" height="120" fill="#d3e6e4"/>${editor(12, 14, 136, 92, 8.6)}</svg>`,
};

/* ---------- the bench: drawn as one SVG; five things on it are doors into the works ---------- */
const desk = $('#desk'), deskWrap = $('.desk-wrap');
// touch wording on screens without hover, mouse wording again from the first real mouse move
// (embedded viewers and touch laptops report no hover even with a mouse)
{ const t = $('.desk-ask b', deskWrap), mouse = t.textContent;
  if (!matchMedia('(hover: hover)').matches) t.textContent = 'Tap the things on my bench to take a peek';
  addEventListener('pointermove', e => { if (e.pointerType === 'mouse') t.textContent = mouse; }, { passive: true }); }
const ping = (x, y) => `<circle cx="${x}" cy="${y}" r="7" fill="var(--rust)" opacity=".35" class="d-ping"/><circle cx="${x}" cy="${y}" r="5" fill="var(--rust)"/>`;
const hot = (cat, label, hit, body, px, py) =>
  `<g class="hot" data-cat="${cat}" tabindex="0" role="button" aria-label="${label}" data-cursor="${cat === 'contact' ? 'Say hi' : 'Peek'}">
    <rect x="${hit[0]}" y="${hit[1]}" width="${hit[2]}" height="${hit[3]}" fill="transparent"/>${body}${ping(px, py)}</g>`;
const today = new Date(), first = new Date(today.getFullYear(), today.getMonth(), 1).getDay();
const month = today.toLocaleString('en', { month: 'short' });
let cal = '';
for (let i = 0; i < 35; i++) {
  const day = i - ((first + 6) % 7) + 1, x = 72 + (i % 7) * 15, y = 96 + Math.floor(i / 7) * 14;
  const isToday = day === today.getDate();
  cal += `<rect x="${x}" y="${y}" width="11" height="10" rx="1.5" fill="${isToday ? 'var(--rust)' : day > 0 && day <= new Date(today.getFullYear(), today.getMonth() + 1, 0).getDate() ? '#e9edec' : 'transparent'}" ${isToday ? 'class="d-today"' : ''}/>`;
}
desk.innerHTML = `<svg viewBox="0 0 1200 530" role="img" aria-label="My engineering bench. Five things on it open my works.">
<defs>
  <linearGradient id="beam" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffd9a8" stop-opacity=".75"/><stop offset="1" stop-color="#ffd9a8" stop-opacity="0"/></linearGradient>
  <linearGradient id="benchTop" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3a6a70"/><stop offset="1" stop-color="#193c41"/></linearGradient>
</defs>
<!-- wall decor -->
<rect x="20" y="18" width="1160" height="382" rx="18" fill="#eef1f1" opacity=".55"/>
<g>
  <rect x="62" y="52" width="118" height="128" rx="6" fill="#fff" stroke="#dde3e2"/>
  <rect x="62" y="52" width="118" height="30" rx="6" fill="var(--deep)"/><rect x="62" y="74" width="118" height="8" fill="var(--deep)"/>
  <text x="121" y="72" fill="#fff" font-size="13" font-weight="700" text-anchor="middle" font-family="Inter,sans-serif" letter-spacing="3">${month} ${today.getFullYear()}</text>
  <circle cx="84" cy="52" r="3.5" fill="#c6ccd0"/><circle cx="158" cy="52" r="3.5" fill="#c6ccd0"/>
  <g opacity=".95">${cal}</g>
</g>
<g transform="translate(530 52)">
  <rect width="190" height="150" rx="6" fill="#e9edec"/>
  <g fill="#c9d2d1">${Array.from({ length: 48 }, (_, i) => `<circle cx="${16 + (i % 8) * 23}" cy="${16 + Math.floor(i / 8) * 23}" r="2.6"/>`).join('')}</g>
  <path d="M38 34c-8 0-12 8-8 14l-10 46a5 5 0 0 0 10 2l10-46c7-1 11-8 8-14l-6 4-4-2v-6z" fill="var(--teal)"/>
  <rect x="70" y="30" width="16" height="96" rx="2" fill="var(--gold)"/><path d="M70 42h7M70 54h5M70 66h7M70 78h5M70 90h7M70 102h5M70 114h7" stroke="var(--deep)" stroke-width="1.4"/>
  <path d="M112 30h30v10h-10v70h-10v-70h-10z" fill="var(--deep)"/>
  <circle cx="165" cy="60" r="12" fill="none" stroke="var(--rust)" stroke-width="5"/><path d="M165 72v40" stroke="var(--rust)" stroke-width="5" stroke-linecap="round"/>
</g>
<g transform="translate(1090 98)">
  <circle r="48" fill="#fff" stroke="var(--deep)" stroke-width="5"/>
  ${Array.from({ length: 12 }, (_, i) => `<path d="M0-40v${i % 3 ? 5 : 9}" stroke="var(--deep)" stroke-width="${i % 3 ? 1.6 : 3}" transform="rotate(${i * 30})"/>`).join('')}
  <path class="c-h" d="M0 4v-24" stroke="var(--deep)" stroke-width="4.5" stroke-linecap="round"/>
  <path class="c-m" d="M0 5v-34" stroke="var(--deep)" stroke-width="3" stroke-linecap="round"/>
  <path class="c-s" d="M0 8v-38" stroke="var(--rust)" stroke-width="1.6" stroke-linecap="round"/><circle r="3.5" fill="var(--rust)"/>
</g>
<g>
  <rect x="930" y="226" width="240" height="10" rx="2" fill="var(--teal)"/><path d="M950 236l14 20M1150 236l-14 20" stroke="var(--teal)" stroke-width="5"/>
  <rect x="948" y="160" width="16" height="66" fill="var(--rust)"/><rect x="966" y="170" width="14" height="56" fill="var(--deep)"/><rect x="982" y="150" width="18" height="76" fill="var(--gold)"/>
  <rect x="1003" y="176" width="40" height="12" rx="2" fill="var(--steel)" transform="rotate(-12 1003 188)"/>
  <g class="d-plant"><path d="M1110 226h40l-6-34h-28z" fill="var(--rust)"/>
    <path d="M1130 192c-2-20-14-30-28-34 6 14 14 26 28 34zM1130 192c2-22 12-36 26-42-2 16-10 32-26 42zM1130 192c-1-18 2-32 2-46 4 14 4 30-2 46z" fill="var(--teal)"/></g>
</g>
<!-- desk lamp -->
<g>
  <path class="d-beam" d="M196 248L120 400H420L262 248z" fill="url(#beam)"/>
  <ellipse cx="80" cy="398" rx="40" ry="7" fill="var(--deep)"/>
  <path d="M80 394L118 262L220 228" fill="none" stroke="var(--deep)" stroke-width="8" stroke-linecap="round" stroke-linejoin="round"/>
  <circle cx="118" cy="262" r="8" fill="var(--rust)"/>
  <path d="M206 214l54 20-14 22-58-8z" fill="var(--deep)"/><ellipse cx="228" cy="252" rx="26" ry="6" fill="#ffe3b8" transform="rotate(14 228 252)"/>
</g>
<!-- bench -->
<rect x="20" y="400" width="1160" height="20" rx="3" fill="url(#benchTop)"/>
<rect x="20" y="418" width="1160" height="6" fill="#102b2f" opacity=".5"/>
<path d="M60 424v96M1140 424v96M60 500h1080" stroke="var(--deep)" stroke-width="12"/>
<rect x="430" y="424" width="300" height="44" rx="3" fill="#24494e"/><rect x="560" y="440" width="40" height="7" rx="3.5" fill="#c6ccd0"/>
<!-- mug -->
<g>
  <path class="steam" d="M180 360c-6-8 6-14 0-22" fill="none" stroke="var(--steel)" stroke-width="2.4" stroke-linecap="round" opacity=".7"/>
  <path class="steam s2" d="M194 362c-6-8 6-14 0-22" fill="none" stroke="var(--steel)" stroke-width="2.4" stroke-linecap="round" opacity=".7"/>
  <path d="M168 368h38v26a6 6 0 0 1-6 6h-26a6 6 0 0 1-6-6z" fill="var(--rust)"/><path d="M206 374h6a8 8 0 0 1 0 16h-6" fill="none" stroke="var(--rust)" stroke-width="5"/>
  <text x="187" y="389" fill="#fff" font-size="9" font-weight="800" text-anchor="middle" font-family="Inter,sans-serif">DB</text>
</g>
${hot('design', 'The screen: see my design works', [228, 170, 272, 232], `
  <rect x="318" y="390" width="92" height="10" rx="3" fill="var(--deep)"/><rect x="357" y="336" width="14" height="56" fill="var(--deep)"/>
  <rect x="234" y="176" width="260" height="164" rx="10" fill="var(--deep)"/>
  <rect x="246" y="188" width="236" height="140" rx="3" fill="#eef5f4"/>
  <g stroke="#cfe0de" stroke-width=".8">${Array.from({ length: 11 }, (_, i) => `<path d="M${246 + i * 23.6} 188v140"/>`).join('')}${Array.from({ length: 6 }, (_, i) => `<path d="M246 ${188 + i * 28}h236"/>`).join('')}</g>
  <g fill="none" stroke="var(--teal)" stroke-width="2"><path d="M318 290l46-24 46 24-46 24z"/><path d="M318 290v-34l46-24 46 24v34"/><path d="M318 256l46 24 46-24M364 280v34"/><ellipse cx="364" cy="244" rx="13" ry="6.5" stroke="var(--rust)"/></g>
  <path d="M300 318h128M300 313v10M428 313v10" stroke="var(--rust)" stroke-width="1.2"/>
  <rect x="252" y="194" width="40" height="6" rx="2" fill="var(--deep)" opacity=".55"/><rect x="452" y="194" width="22" height="6" rx="2" fill="var(--rust)" opacity=".7"/>
  <rect class="scr-dim" x="246" y="188" width="236" height="140" rx="3" fill="var(--deep)" opacity=".18"/>
  <rect class="d-flash" x="246" y="188" width="236" height="140" rx="3" fill="#fff" opacity="0"/>`, 488, 182)}
${hot('programming', 'The laptop: see my programming works', [508, 262, 196, 140], `
  <rect x="534" y="272" width="148" height="104" rx="7" fill="var(--deep)"/>
  ${editor(543, 281, 130, 86, 8.3)}
  <path d="M514 376h188l-12 24H526z" fill="#2a5258"/><rect x="584" y="386" width="48" height="5" rx="2.5" fill="#193c41"/>
  <rect class="d-flash" x="543" y="281" width="130" height="86" rx="2" fill="#fff" opacity="0"/>`, 680, 276)}
${hot('automation', 'The robot arm: see my automation works', [730, 222, 172, 180], `
  <rect x="842" y="370" width="38" height="30" rx="2" fill="var(--orange)"/><path d="M842 382h38" stroke="#fff" stroke-opacity=".5" stroke-width="2"/>
  <rect x="764" y="390" width="84" height="10" rx="2" fill="var(--deep)"/>
  <path d="M780 392a26 26 0 0 1 52 0z" fill="var(--deep)"/>
  <g class="d-arm1">
    <path d="M806 384L770 300" stroke="var(--teal)" stroke-width="22" stroke-linecap="round"/>
    <g class="d-arm2">
      <path d="M770 300L858 262" stroke="var(--teal)" stroke-width="17" stroke-linecap="round"/>
      <circle cx="858" cy="262" r="9" fill="var(--deep)"/>
      <path d="M858 270v16M846 286h24M846 286v14M870 286v14" fill="none" stroke="var(--deep)" stroke-width="5" stroke-linecap="round"/>
    </g>
    <circle cx="770" cy="300" r="13" fill="var(--deep)"/><circle cx="770" cy="300" r="4" fill="var(--orange)"/>
  </g>
  <circle cx="806" cy="384" r="14" fill="var(--deep)"/><circle class="d-led" cx="830" cy="396" r="3" fill="#56e39f"/>`, 884, 238)}
${hot('simulation', 'The test rig: see my simulation works', [922, 270, 182, 132], `
  <rect x="930" y="282" width="168" height="118" rx="4" fill="none" stroke="var(--deep)" stroke-width="6"/>
  <path class="d-gear" d="${gearPath(978, 338, 36, 12, 6)}" fill="var(--rust)"/>
  <path class="d-gear rev" d="${gearPath(1036, 322, 24, 8, 5)}" fill="var(--gold)"/>
  <circle cx="978" cy="338" r="8" fill="var(--deep)"/><circle cx="1036" cy="322" r="6" fill="var(--deep)"/>
  <rect x="1030" y="354" width="62" height="40" rx="3" fill="var(--deep)"/>
  <path class="d-scope" d="M1034 376q6-14 12 0t12 0 12 0 12 0 8 0" fill="none" stroke="#56e39f" stroke-width="2"/>`, 1096, 284)}
${hot('contact', 'The phone: go to contact', [1110, 300, 62, 102], `
  <rect x="1118" y="392" width="48" height="8" rx="3" fill="var(--deep)"/>
  <g class="d-phone"><rect x="1124" y="324" width="36" height="68" rx="7" fill="var(--deep)"/><rect x="1128" y="332" width="28" height="50" rx="3" fill="#d3e6e4"/>
  <path d="M1132 342h20v10h-11l-5 4v-4h-4z" fill="var(--rust)"/><rect x="1132" y="360" width="20" height="3" rx="1.5" fill="var(--steel)"/><rect x="1132" y="366" width="14" height="3" rx="1.5" fill="var(--steel)"/></g>`, 1164, 318)}
</svg>`;

const svg = $('svg', desk), hots = $$('.hot', svg);
const peek = document.createElement('div'); peek.className = 'peek'; peek.setAttribute('aria-hidden', 'true'); desk.appendChild(peek);

// the clock keeps real time, but only while the bench is on screen
const hands = { h: $('.c-h', svg), m: $('.c-m', svg), s: $('.c-s', svg) };
function tick() {
  const d = new Date(), s = d.getSeconds(), m = d.getMinutes() + s / 60, h = (d.getHours() % 12) + m / 60;
  hands.h.setAttribute('transform', `rotate(${h * 30})`); hands.m.setAttribute('transform', `rotate(${m * 6})`); hands.s.setAttribute('transform', `rotate(${s * 6})`);
}
tick();
let clock = 0, nudger = 0, nudgeI = 0;
const poke = () => { if (desk.classList.contains('poked')) return; desk.classList.add('poked'); clearInterval(nudger); nudger = 0; };
new IntersectionObserver(([e]) => {
  clearInterval(clock); clearInterval(nudger); clock = nudger = 0;
  desk.classList.toggle('paused', !e.isIntersecting);
  if (!e.isIntersecting) return;
  clock = setInterval(tick, 1000); tick();
  // until someone touches the bench, each thing on it gives a little wiggle in turn
  if (!desk.classList.contains('poked')) nudger = setInterval(() => {
    const h = hots[nudgeI++ % hots.length]; h.classList.remove('nudge'); void h.getBoundingClientRect(); h.classList.add('nudge');
    setTimeout(() => h.classList.remove('nudge'), 750);
  }, 1400);
}, { threshold: .2 }).observe(desk);

// the peek card shows the real projects of that category: photo if there is one, else its drawing
const thumbs = c => PROJECTS.filter(p => p.cat === c).slice(0, 3)
  .map(p => `<i>${p.img ? `<img src="${p.img}" alt="">` : COVER[p.cat]}</i>`).join('');
function showPeek(h) {
  const c = h.dataset.cat, info = CATS[c], n = count(c);
  peek.innerHTML = c === 'contact'
    ? `<b>${info.name}</b><span>${info.note}</span><span class="go">Click to say hello →</span>`
    : `<b>${info.name}</b><span>${n} ${n === 1 ? 'project' : 'projects'} · ${info.note}</span><span class="pk-th">${thumbs(c)}</span><span class="pk-list">${PROJECTS.filter(p => p.cat === c).map(p => `<em>${p.title}</em>`).join('')}</span><span class="go">Click to see them ↓</span>`;
  const dr = desk.getBoundingClientRect(), r = h.getBoundingClientRect(), pw = peek.offsetWidth, ph = peek.offsetHeight;
  let x = r.left - dr.left + r.width / 2 - pw / 2, y = r.top - dr.top - ph - 14;
  x = Math.max(0, Math.min(dr.width - pw, x));
  if (y < -40) y = r.bottom - dr.top + 10;
  peek.style.left = x + 'px'; peek.style.top = y + 'px';
  peek.classList.add('show');
}
const hidePeek = () => peek.classList.remove('show');
hots.forEach(h => {
  h.addEventListener('pointerenter', e => { poke(); if (e.pointerType === 'mouse') showPeek(h); });
  h.addEventListener('pointerleave', hidePeek);
  h.addEventListener('focus', () => { poke(); showPeek(h); });
  h.addEventListener('blur', hidePeek);
  h.addEventListener('click', () => choose(h.dataset.cat, true));
  h.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); choose(h.dataset.cat, true); } });
});

/* ---------- picks: the pill row above, and the numbered list under the bench ---------- */
const pick = $('.pick'), legend = $('.desk-legend'), allBtn = $('.desk-all');
pick.innerHTML = ['all', 'design', 'simulation', 'programming', 'automation'].map(c =>
  `<button class="pk${c === 'all' ? ' on' : ''}" type="button" role="tab" aria-selected="${c === 'all'}" data-cat="${c}"><i>${pad(count(c))}</i>${c === 'all' ? 'All works' : CATS[c].name}</button>`).join('');
legend.innerHTML = ORDER.map((c, i) => `<button type="button" data-cat="${c}"><i>${i + 1}</i>${CATS[c].thing} · ${c}</button>`).join('');
$('em', allBtn).textContent = `(${PROJECTS.length})`;
$$('button', pick).forEach(b => b.addEventListener('click', () => choose(b.dataset.cat, false)));
$$('button', legend).forEach(b => {
  b.addEventListener('click', () => choose(b.dataset.cat, true));
  const h = hots.find(x => x.dataset.cat === b.dataset.cat);
  b.addEventListener('pointerenter', e => { poke(); h.classList.add('hl'); if (e.pointerType === 'mouse') showPeek(h); });
  b.addEventListener('pointerleave', () => { h.classList.remove('hl'); hidePeek(); });
});
allBtn.addEventListener('click', () => choose('all', true));

let current = 'all';
function choose(cat, scroll) {
  poke(); hidePeek();
  if (cat === 'contact') {
    const ph = hots.find(h => h.dataset.cat === 'contact'); ph.classList.add('on'); setTimeout(() => ph.classList.remove('on'), 1100);
    setTimeout(() => $('#contact').scrollIntoView({ behavior: 'smooth' }), 450);
    return;
  }
  current = cat;
  hots.forEach(h => h.classList.toggle('on', h.dataset.cat === cat));
  $$('button', legend).forEach(b => b.classList.toggle('on', b.dataset.cat === cat));
  $$('button', pick).forEach(b => { const on = b.dataset.cat === cat; b.classList.toggle('on', on); b.setAttribute('aria-selected', on); });
  $('.gt').setAttribute('aria-label', cat === 'all' ? 'All works' : CATS[cat].name + ' works');
  filter();
  if (scroll) setTimeout(() => $('#wallHead').scrollIntoView({ behavior: 'smooth', block: 'start' }), 380);
}

/* ---------- the wall: pinned prints, scattered like on a studio board; drag them, tidy them, open them ---------- */
const wall = $('#wall');
let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
const items = PROJECTS.map((p, i) => {
  const b = document.createElement('button');
  b.type = 'button'; b.className = 'print pre'; b.dataset.cat = p.cat; b.dataset.cursor = 'Open';
  b.setAttribute('aria-label', `${p.title}, ${p.cat}. Open project`);
  b.innerHTML = `<span class="p-in"><span class="pin"></span><span class="p-img"><i>${p.img ? `<img src="${p.img}" alt="" loading="lazy" draggable="false">` : COVER[p.cat]}</i></span><span class="p-cap">${p.title}<em>${CATS[p.cat].name} · ${p.year}</em></span></span>`;
  wall.appendChild(b);
  return { p, i, el: b, jx: rnd() * 2 - 1, jy: rnd() * 2 - 1, r: (rnd() * 2 - 1) * 5 };
});
let z = 10;
function layout() {
  const W = wall.clientWidth, cols = W > 1100 ? 4 : W > 700 ? 3 : 2, cell = W / cols, cw = Math.round(cell * (cols === 2 ? .92 : .84));
  const tidy = wall.classList.contains('tidy');
  const vis = items.filter(it => current === 'all' || it.p.cat === current);
  items.forEach(it => { it.el.style.width = cw + 'px'; });
  const ch = items[0].el.offsetHeight || cw;
  const rowH = ch + (cols === 2 ? 26 : 46);
  vis.forEach((it, k) => {
    const c = k % cols, rw = Math.floor(k / cols);
    const x = c * cell + (cell - cw) / 2 + (tidy ? 0 : it.jx * cell * .05);
    const y = rw * rowH + 14 + (tidy ? 0 : it.jy * 12 + (c % 2 ? 22 : 0));
    it.el.style.setProperty('--x', x.toFixed(1) + 'px'); it.el.style.setProperty('--y', y.toFixed(1) + 'px');
    it.el.style.setProperty('--r', (tidy ? 0 : it.r).toFixed(2) + 'deg'); it.el.style.setProperty('--k', k * 60 + 'ms');
    it.el.style.zIndex = k + 1; it.el.classList.remove('gone'); it.el.tabIndex = 0; it.el.removeAttribute('aria-hidden');
  });
  items.filter(it => !vis.includes(it)).forEach((it, k) => {
    it.el.style.setProperty('--k', k * 40 + 'ms'); it.el.classList.add('gone'); it.el.tabIndex = -1; it.el.setAttribute('aria-hidden', 'true');
  });
  wall.style.height = (Math.ceil(vis.length / cols) * rowH + 50) + 'px';
}
const filter = layout;
layout();
let rz; addEventListener('resize', () => { clearTimeout(rz); rz = setTimeout(layout, 120); });
// prints drop onto the wall the first time it scrolls into view
new IntersectionObserver(([e], o) => {
  if (!e.isIntersecting) return; o.disconnect();
  items.forEach(it => it.el.classList.remove('pre'));
}, { threshold: .12 }).observe(wall);

const shuffle = $('.shuffle');
shuffle.addEventListener('click', () => {
  const t = wall.classList.toggle('tidy');
  shuffle.textContent = t ? 'Scatter again' : 'Tidy up';
  if (!t) items.forEach(it => { it.jx = rnd() * 2 - 1; it.jy = rnd() * 2 - 1; it.r = (rnd() * 2 - 1) * 5; });
  layout();
});

// drag with a mouse or pen; on touch the page scrolls and a tap opens the print
let dragged = false;
items.forEach(it => {
  const el = it.el;
  el.addEventListener('pointerdown', e => {
    if (e.pointerType === 'touch' || e.button !== 0) return;
    const sx = e.clientX, sy = e.clientY, x0 = parseFloat(el.style.getPropertyValue('--x')), y0 = parseFloat(el.style.getPropertyValue('--y'));
    let moved = false;
    el.setPointerCapture(e.pointerId);
    const mv = ev => {
      const dx = ev.clientX - sx, dy = ev.clientY - sy;
      if (!moved && Math.hypot(dx, dy) < 6) return;
      if (!moved) { moved = true; el.classList.add('drag'); el.style.zIndex = 100 + (++z); }
      el.style.setProperty('--x', (x0 + dx) + 'px'); el.style.setProperty('--y', (y0 + dy) + 'px');
    };
    const up = () => {
      el.removeEventListener('pointermove', mv); el.removeEventListener('pointerup', up); el.removeEventListener('pointercancel', up);
      if (moved) { el.classList.remove('drag'); dragged = true; setTimeout(() => dragged = false, 0); }
    };
    el.addEventListener('pointermove', mv); el.addEventListener('pointerup', up); el.addEventListener('pointercancel', up);
  });
  el.addEventListener('click', () => { if (!dragged) open(it.i, el); });
});

/* ---------- the project sheet: slides up over the page ---------- */
const ov = $('#ov'), ovIn = $('#ovIn'), ovX = $('.ov-x', ov);
let opener = null;
function fill(i) {
  const p = PROJECTS[i], n = (i + 1) % PROJECTS.length;
  ovIn.innerHTML = `<div>
      <span class="secnum" aria-hidden="true">${pad(i + 1)}</span>
      <p class="lbl">${CATS[p.cat].name}</p>
      <h2 id="ovTitle">${p.title}</h2>
      <p class="ov-sum">${p.sum}</p>
      <div class="meta"><span>Year</span><b>${p.year}</b><span>Where</span><b>${p.where}</b><span>Tools</span><b>${p.tools}</b><span>Result</span><b>${p.result}</b></div>
      <p>${p.how}</p>
      <p class="ov-learn"><span>What I learned</span>${p.learned}</p>
      <button class="btn ghost ov-next" type="button">Next project →</button>
    </div>
    <div class="ov-gal">
      <figure class="ov-hero">${p.video ? `<video src="${p.video}" poster="${p.img}" muted loop playsinline autoplay preload="metadata"></video>`
        : p.img ? `<img src="${p.img}" alt="${p.title}">` : `<i>${COVER[p.cat]}</i>`}</figure>
      <div class="ov-stats">${p.stats.map(([v, l]) => `<div><b>${v}</b><span>${l}</span></div>`).join('')}</div>
      ${(p.more || []).map(m => `<figure class="ov-more"><img src="${m}" alt="" loading="lazy"></figure>`).join('')}
    </div>`;
  ov.setAttribute('aria-labelledby', 'ovTitle'); ov.removeAttribute('aria-label');
  $('.ov-next', ovIn).addEventListener('click', () => {
    ov.scrollTo({ top: 0, behavior: 'smooth' });
    $$('.ov-in>*', ov).forEach(el => el.animate([{ opacity: 0, transform: 'translateY(24px)' }, { opacity: 1, transform: 'none' }], { duration: 700, easing: 'cubic-bezier(.16,1,.3,1)' }));
    fill(n);
  });
}
function open(i, from) {
  opener = from; fill(i);
  ov.setAttribute('aria-hidden', 'false'); ov.classList.add('open'); ov.scrollTop = 0;
  document.documentElement.style.overflow = 'hidden';
  setTimeout(() => ovX.focus({ preventScroll: true }), 400);
}
function close() {
  if (!ov.classList.contains('open')) return;
  ov.classList.remove('open'); ov.setAttribute('aria-hidden', 'true');
  $$('video', ovIn).forEach(v => v.pause());
  document.documentElement.style.overflow = '';
  if (opener) opener.focus({ preventScroll: true });
}
ovX.addEventListener('click', close);
addEventListener('keydown', e => {
  if (!ov.classList.contains('open')) return;
  if (e.key === 'Escape') close();
  if (e.key === 'Tab') { // keep focus inside the sheet
    const f = $$('button,a[href]', ov), a = f[0], b = f[f.length - 1];
    if (e.shiftKey && document.activeElement === a) { e.preventDefault(); b.focus(); }
    else if (!e.shiftKey && document.activeElement === b) { e.preventDefault(); a.focus(); }
  }
});
})();
