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
// sim: a scene in sims.js, plays on the print and leads the sheet; video: the same for filmed projects; img: a still;
// also: a second scene below the lead; proof: the original CAD views and
// screenshots, and figures with the report they come from (scan: a light beam over a recreated picture; page: a paper page, read by scrolling)
const M = '../assets/high-res/', O = M + 'originals/';
const PROJECTS = [
  { cat: 'automation', id: 'gripper', title: 'Smart gripper and robot cell simulation', year: '2026', where: 'TU Clausthal · Design for Industry 4.0',
    tools: 'Siemens NX, NX MCD, ABB GoFa, Python, XGBoost', result: '12,212 production cycles analysed',
    img: M + 'gripper-cell.webp', video: M + 'gripper-cell.mp4', also: ['analytics', 'What the production data showed'],
    proof: { pics: [[M + 'gripper-cell.webp', 'Robot cell in Siemens NX MCD'], [O + 'gripper-exploded.webp', 'Exploded gripper assembly on the robot flange'], [M + 'gripper-mechanism.webp', 'Scroll plate and three jaws in CAD'], [O + 'gripper-sequence.webp', 'Operation sequence in NX MCD'], [O + 'gripper-energy.webp', 'Energy model, predicted against actual'], [O + 'gripper-features.webp', 'What drives the energy prediction']],
      rows: [['Dataset', '12,212 cycles, 10 gripper units, 35 variables'], ['Energy model', 'R² 0.92 on random cycles, 0.50 on later cycles, 0.62 on unseen units'], ['Cycle-time model', 'mean error 0.32 s on later cycles'], ['Slowdown warning', 'F1 0.75 on later cycles: precision 0.77, recall 0.73'], ['Fault detection', '2 of 2 faults found on two held-out grippers, recall 0.89, no false alarms']],
      src: 'Design for Industry 4.0, data analytics report' },
    sum: 'A motor-driven three-jaw scroll gripper for cylindrical parts, taken from a problem statement and 26 requirements through concept selection and CAD to virtual commissioning of a robot cell and analysis of its production data.',
    how: 'The scroll and radial guides move the three jaws together so the part is always centred. An ABB GoFa pick-and-place cell was then built in Siemens NX MCD, with part detection, conveyor stop logic and condition-based gripping, transfer and placement. Models trained on a supplied dataset of 12,212 cycles then predicted energy use and warned of slowdowns, and were checked on random and on later, unseen cycles.',
    learned: 'A gripper is part of a whole system: jaws, robot motion, sensors and sequence logic all have to agree before the cell handles parts reliably.',
    stats: [['12,212', 'production cycles analysed'], ['0.92', 'energy-model R², random split'], ['0.50', 'energy-model R², later unseen cycles'], ['0.75', 'slowdown-warning F1, later cycles']],
    steps: { title: 'Systematic design: from problem statement to final concept', src: 'Design for Industry 4.0, deliverables 1 and 2 and the final report', list: [
      ['Problem statement', 'Grip cylinders of different sizes, materials and surfaces. Three existing grippers and the customer needs were analysed first.'],
      ['Requirements', '26 in the final list, each traced to its source and marked as fixed, minimum or desired.'],
      ['Function structure', 'What the gripper has to do in four modes: calibration, standby, working and power loss.'],
      ['Idea trees', 'Five sub-functions, each expanded into four possible solutions.'],
      ['Morphological box', 'All 20 solutions in one table, combined into two complete concepts.'],
      ['Concept evaluation', 'Both concepts compared against the requirements. The three-jaw scroll gripper was selected and built in CAD.']] } },
  { cat: 'design', id: 'assembly', title: 'Automated spring insertion prototype', sim: 'spring', year: '2024', where: 'Elmex Controls · B.Tech project',
    tools: 'Solid Edge, pneumatics, guide rails', result: 'Roller-press concept for automatic insertion',
    img: M + 'spring-insertion.webp',
    proof: { pics: [[M + 'spring-insertion.webp', 'Final concept: spring feeder, guide rails and roller'], [O + 'spring-feeder.webp', 'Final concept from the feeder side'], [O + 'spring-roller.webp', 'Roller press with guide rails'], [O + 'spring-pneumatic.webp', 'Punch and die, pneumatic version'], [O + 'spring-punch.webp', 'First idea: manual punch and die']],
      rows: [['Version 1', 'punch and die with a manual toggle'], ['Version 2', 'the same press driven by a pneumatic cylinder'], ['Final concept', 'guided roller press with an automatic spring feeder']],
      src: 'B.Tech final-year project report, chapter 4' },
    sum: 'Mechanisms to automate spring insertion in electrical terminal links, refined from a punch-and-die approach to a guided roller press.',
    how: 'The final concept combines a spring feeder, pneumatic movement and guide rails that present the spring and position the terminal link. The link then travels beneath a roller that presses the spring into place. Treating the sequence as connected mechanisms made orientation, alignment and controlled movement the centre of the design.',
    learned: 'Breaking a short manual task into feed, align, move and seat showed that guidance and clearance matter as much as pressing force.',
    stats: [['2', 'pressing concepts compared'], ['4', 'sequence steps: feed, align, move, seat']] },
  { cat: 'simulation', id: 'ifs', title: 'Robotic bending with FEM springback correction', sim: 'bending', year: '2025', where: 'TU Clausthal · Intelligent Forming Systems',
    tools: 'Python, LS-DYNA, FEM', result: 'Graded 1.0 (6 ECTS)',
    proof: { rows: [['LS-DYNA runs', '459: 144 baseline and 315 with a correction applied'], ['Kept after quality checks', '453 runs over 141 sheet geometries'], ['Forward model', 'mean error 0.45 mm in sheet offset, cross-validated'], ['Inverse model', 'mean error 1.13 mm in the Z correction, cross-validated'], ['Limit', 'trained and checked on simulations, not yet on a physical robot']],
      src: 'Intelligent Forming Systems project record' },
    sum: 'A Python tool that plans robotic sheet-metal bending and corrects for springback, with every predicted correction checked in a fresh FEM run.',
    how: 'The tool runs LS-DYNA simulations remotely, extracts the deformed sheet-edge geometry and measures how far it sits from the target. Inverse, forward and sensitivity models trained on the results predict a Z-axis correction, which a new simulation verifies and can refine. A graphical interface brings case selection, simulation, correction and result review into one workflow.',
    learned: 'A commanded bend position is not the final geometry after unloading, and a data-driven estimate is worth most when physics checks it.',
    stats: [['1.0', 'final grade, 6 ECTS'], ['3', 'models: inverse, forward, sensitivity'], ['FEM', 're-run to verify each correction']] },
  { cat: 'design', id: 'cam', title: 'CAM process planning for a gearbox housing', year: '2025/26', where: 'TU Clausthal · Lab Digital Production',
    tools: 'Siemens NX CAM, Sinumerik, 3-axis milling', result: 'Graded 1.3',
    img: M + 'gearbox-cam.webp', video: M + 'gearbox-cam.mp4',
    proof: { pics: [[M + 'gearbox-cam.webp', 'Milling simulation in Siemens NX'], [O + 'gearbox-setups.webp', 'Four orientations on the machine table'], [O + 'gearbox-table.webp', 'The setups from the front'], [O + 'gearbox-housing.webp', 'Gearbox housing, CAD model'], [O + 'gearbox-section.webp', 'Section through the housing']],
      rows: [['Tools', '40 mm face mill, 12 mm and 4 mm end mills, 5 mm spot and twist drills'], ['Changes for machining', 'bearing bores cleared for a full 360° toolpath, all mounting holes set to 5 mm, 2.5 mm edge blends'], ['Known limit', 'one shaft bore stays misaligned in the model and is documented in the report']],
      src: 'CAM simulation report' },
    sum: 'Milling toolpaths for a gearbox housing, planned and simulated on a three-axis vertical milling machine from an aluminium billet.',
    how: 'The part was first reviewed for manufacturability, and bores, mounting features and edges were adapted. Four workpiece orientations gave access to the different faces, and operations such as adaptive milling and floor facing were ordered into one practical process sequence and simulated in Siemens NX.',
    learned: 'Three-axis machining depends on access and setups: which faces can be reached decides the operations and their order.',
    stats: [['4', 'workpiece orientations'], ['207 × 205 × 191', 'mm aluminium billet'], ['1.3', 'grade']] },
  { cat: 'programming', id: 'iep', title: 'Real-time fatigue damage assessment', sim: 'fatigue', year: '2025', where: 'TU Clausthal · Interdisciplinary Engineering Project',
    tools: 'Arduino Nano, embedded C++, Python', result: 'Within 0.2% of a Python reference',
    proof: { rows: [['Controller', 'ATmega328P on an Arduino Nano, 16 MHz, 2 KB RAM'], ['Verification run', '5,911 cycles counted, less than 0.2% away from Python'], ['Highest stress found', '176 MPa'], ['Counting method', 'rainflow to ASTM E1049-85, 60-entry stack'], ['Files on the SD card', 'RFC.CSV with the counted cycles, REP.TXT with the summary and SAFE / FAIL status']],
      src: 'Interdisciplinary Engineering Project record' },
    sum: 'An Arduino device that assesses fatigue damage while strain data arrives, so the analysis runs during a test instead of after it.',
    how: 'The device filters small signal fluctuations, finds turning points and applies rainflow counting to extract load cycles. With only 2 KB of RAM, the counting uses a bounded 60-entry stack instead of storing the signal. Counted cycles feed an S–N curve and Miner’s rule for accumulated damage, and results are logged to an SD card and compared with a Python reference.',
    learned: 'On a small device, signal handling and storage matter as much as the damage calculation, and every step needs checking before the final number is trusted.',
    stats: [['< 0.2%', 'cycle-count deviation from Python'], ['500 Hz', 'strain sampling rate'], ['2 KB', 'RAM, handled with a 60-entry stack']] },
  { cat: 'automation', id: 'elmex', title: 'Automated visual inspection of terminal links', sim: 'inspect', year: '2024', where: 'Elmex Controls · Vadodara',
    tools: 'Machine vision, four cameras, acceptance ranges', result: 'Automatic OK / NOT OK on the line',
    proof: { pics: [[M + 'inspection-bed-teal.webp', 'Recreation of the inspection station, not a photo. Photography was not permitted.']], scan: true,
      rows: [['Products programmed', '3 terminal-link types'], ['Checks set up', '48 across the top and front cameras'], ['What they look for', 'missing spring clamps and push pins, wrong pin orientation, bent or missing current bars, short moulding'], ['First inspection run', '8,000 links in eight batches']],
      src: 'B.Tech final-year project report, chapter 3' },
    sum: 'A multi-camera inspection for electrical terminal links in an assembly environment that sorts each link as OK or NOT OK for separation on the line.',
    how: 'I configured reference images and feature checks across top, rear, left and right views to catch missing or misoriented components, bent current bars and moulding defects. Setting acceptance ranges and reviewing repeated runs separated real defects from normal variation between parts.',
    learned: 'Detecting a feature is only half of inspection: it also has to accept good parts, and production evidence is what tunes the checks.',
    stats: [['4', 'camera views'], ['OK / NOT OK', 'automatic classification']] },
  { cat: 'simulation', id: 'irp', title: 'Copper alloy notch support modelling', sim: 'copper', year: '2026', where: 'TU Clausthal · Interdisciplinary Research Project',
    tools: 'FEA, DIN 50100, FKM guideline', result: 'Preliminary model, R² 0.953 on four points; graded 1.0',
    proof: { pics: [[O + 'copper-paper-page1.webp', 'First page of the unpublished student project paper, TU Clausthal']], page: true,
      rows: [['Specimens', 'four, notched and smooth, Rm 300–675 MPa'], ['Endurance limits', 'DIN 50100 staircase tests'], ['Preliminary four-point fit', 'aG 0.104, bG 864 MPa, R² 0.953, RMSE 0.033'], ['Comparison', 'six historical points support the trend']],
      src: 'student project paper, unpublished; results are preliminary' },
    sum: 'An FKM-compatible model that estimates how much notch support copper alloys give under cyclic loading, turned into a design chart and spreadsheet.',
    how: 'Fatigue tests on smooth and notched specimens were evaluated with the DIN 50100 staircase method, fatigue notch factors calculated, and stress concentrations checked with finite-element analysis. The model links notch support to tensile strength and the stress gradient at the notch, and the calibrated relationship became a chart for estimating the support factor from alloy strength and geometry.',
    learned: 'Peak elastic stress at a notch does not describe fatigue strength on its own; test data and FEA have to agree before a model can be calibrated.',
    stats: [['0.953', 'preliminary model R², fitted to four points'], ['4', 'copper-alloy groups, Rm 300–675 MPa'], ['0.104 / 864', 'preliminary aG / bG (MPa)']] },
];
const count = c => c === 'all' ? PROJECTS.length : PROJECTS.filter(p => p.cat === c).length;
const pad = n => String(n).padStart(2, '0');
$$('[data-count-of=projects]').forEach(b => { b.dataset.count = PROJECTS.length; });
$$('[data-count-of=tuc]').forEach(b => { b.textContent = PROJECTS.filter(p => p.where.startsWith('TU Clausthal')).length; });

/* a small code editor, shown on the bench laptop: real lines from the rainflow idea, coloured like an editor */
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

/* ---------- the bench: drawn as one SVG; five things on it are doors into the works ---------- */
const PHONE = document.documentElement.classList.contains('phone');
const desk = $('#desk'), deskWrap = $('.desk-wrap');
// touch wording on screens without hover, mouse wording again from the first real mouse move
// (embedded viewers and touch laptops report no hover even with a mouse)
{ const t = $('.desk-ask b', deskWrap), mouse = t.textContent;
  if (!matchMedia('(hover: hover)').matches) t.textContent = PHONE ? 'Pick a topic above, or tap something on my bench' : 'Tap the things on my bench to take a peek';
  addEventListener('pointermove', e => { if (e.pointerType === 'mouse' && !PHONE) t.textContent = mouse; }, { passive: true }); }
const ping = (x, y) => `<circle cx="${x}" cy="${y}" r="7" fill="var(--rust)" opacity=".35" class="d-ping"/><circle cx="${x}" cy="${y}" r="5" fill="var(--rust)"/>`;
const hot = (cat, label, hit, body, px, py) =>
  `<g class="hot" data-cat="${cat}" tabindex="0" role="button" aria-label="${label}" data-cursor="${cat === 'contact' ? 'Say hi' : 'Peek'}">
    <rect x="${hit[0]}" y="${hit[1]}" width="${hit[2]}" height="${hit[3]}" fill="transparent"/>${body}${ping(px, py)}</g>`;
// the calendar shows the visitor's own date: every day numbered, today in rust
const txt = (x, y, s, size, fill, extra = '') => `<text x="${x}" y="${y}" font-size="${size}" fill="${fill}" text-anchor="middle" font-family="Inter,sans-serif" ${extra}>${s}</text>`;
function calendar(d) {
  const Y = d.getFullYear(), M0 = d.getMonth(), lead = (new Date(Y, M0, 1).getDay() + 6) % 7, days = new Date(Y, M0 + 1, 0).getDate(), name = o => d.toLocaleDateString('en-GB', o);
  return `<rect x="42" y="40" width="166" height="170" rx="8" fill="#fff" stroke="#dde3e2"/><path d="M42 78V48a8 8 0 0 1 8-8h150a8 8 0 0 1 8 8v30z" fill="var(--deep)"/>
    <circle cx="74" cy="40" r="4" fill="#c6ccd0"/><circle cx="176" cy="40" r="4" fill="#c6ccd0"/>
    ${txt(125, 57, name({ weekday: 'long', day: 'numeric' }), 13.5, '#fff', 'font-weight="700"')}${txt(125, 71.5, name({ month: 'long', year: 'numeric' }), 10.5, '#c9dcdc', 'font-weight="500"')}
    ${['M', 'T', 'W', 'T', 'F', 'S', 'S'].map((w, i) => txt(59 + i * 22, 93, w, 10, 'var(--label)', 'font-weight="700"')).join('')}
    ${Array.from({ length: days }, (_, i) => { const c = (lead + i) % 7, x = 59 + c * 22, y = 110 + Math.floor((lead + i) / 7) * 17.8, on = i + 1 === d.getDate();
      return (on ? `<circle class="d-today" cx="${x}" cy="${y - 3.8}" r="9.6" fill="var(--rust)"/>` : '') + txt(x, y, i + 1, 10.5, on ? '#fff' : c > 4 ? 'var(--label)' : 'var(--deep)', `font-weight="${on ? 800 : 500}"`); }).join('')}`;
}
// hand tools on the pegboard; each hangs from its own peg and swings when pointed at. Points are relative to the peg.
const spanner = (len, w, c) => `<circle cy="4" r="${w}" fill="none" stroke="${c}" stroke-width="${w * .62}"/><path d="M0 ${w + 6}V${len - 10}" stroke="${c}" stroke-width="${w * .85}"/><path d="M${-w * 1.1} ${len + w * .9}L${-w * 1.35} ${len - 2}Q0 ${len - w * 2.6} ${w * 1.35} ${len - 2}L${w * 1.1} ${len + w * .9}H${w * .55}V${len + 1}H${-w * .55}V${len + w * .9}z" fill="${c}"/>`;
const driver = (c, tip) => `<rect x="-6.5" y="-3" width="13" height="46" rx="5.5" fill="${c}"/><path d="M-2.6 4v32M2.6 4v32" stroke="#fff" stroke-opacity=".35" stroke-width="1.6"/><rect x="-3.5" y="42" width="7" height="7" fill="var(--deep)"/><path d="M0 49v42" stroke="var(--steel)" stroke-width="4"/><path d="${tip}" fill="var(--deep)"/>`;
const TOOLS = [
  [28, 26, `<rect x="-4" y="4" width="8" height="106" rx="3" fill="var(--rust)"/><rect x="-4.6" y="72" width="9.2" height="38" rx="4" fill="var(--deep)"/><path d="M-5-9H13V6H-5C-12 5-17 8-21 14-21 2-14-9-5-9z" fill="var(--steel)"/><rect x="13" y="-10" width="7" height="18" rx="2" fill="var(--deep)"/>`],
  [66, 26, spanner(104, 9, 'var(--teal)')], [92, 26, spanner(82, 7.4, 'var(--steel)')], [115, 26, spanner(62, 6, 'var(--teal)')],
  [140, 26, driver('var(--gold)', 'M-2.4 88h4.8l.8 9h-6.4z')], [162, 26, driver('var(--rust)', 'M-2.4 88h4.8L0 98z')],
  [193, 26, `<g fill="none" stroke-linecap="round"><path d="M4 24C16 44 14 72 9 100" stroke="var(--orange)" stroke-width="8"/><path d="M-4 24C-16 44-14 72-9 100" stroke="var(--orange)" stroke-width="8"/></g><path d="M-9 30L-3-6h2l1 20 1-20h2l6 36-9 6z" fill="var(--deep)"/><circle cy="24" r="4.5" fill="#c6ccd0"/>`],
  [232, 22, `<rect x="-6" y="0" width="12" height="118" rx="1.5" fill="#fff" stroke="var(--steel)" stroke-width="1.4"/><path d="${Array.from({ length: 17 }, (_, i) => `M6 ${32 + i * 5}h${i % 5 ? -4 : -7.5}`).join('')}" stroke="var(--deep)" stroke-width="1"/><path d="M-6 0H6V12H-10L-24 6-6 2zM-6 12h-3l-15 1 8 7h10z" fill="var(--deep)"/><path d="M6 1l12 3-4 5H6z" fill="var(--deep)"/><rect x="-10" y="16" width="20" height="24" rx="3" fill="var(--teal)"/><rect x="-7" y="20" width="14" height="9" rx="1.5" fill="#cfe9df"/><circle cx="0" cy="34.5" r="2.2" fill="var(--orange)"/>`],
  [262, 26, `<path d="M0-4V84H34" fill="none" stroke="var(--steel)" stroke-width="7"/><rect x="-7" y="-8" width="14" height="60" rx="2" fill="var(--rust)"/><circle cy="4" r="2.4" fill="#fff"/><circle cy="40" r="2.4" fill="#fff"/><path d="M8 80.5v5M14 80.5v5M20 80.5v5M26 80.5v5" stroke="var(--deep)" stroke-width="1"/>`],
  [308, 26, `<circle cy="16" r="19" fill="var(--gold)"/><rect x="-19" y="16" width="38" height="19" rx="4" fill="var(--gold)"/><circle cy="16" r="11.5" fill="var(--deep)"/><circle cy="16" r="4" fill="var(--gold)"/><path d="M19 32h12v6" fill="none" stroke="#fff" stroke-width="4"/><path d="M31 30v9" stroke="var(--deep)" stroke-width="2.4"/>`],
  [296, 82, `<path d="M0 0v44q0 6 6 6h4" stroke="var(--deep)" stroke-width="5"/><path d="M12 0v34q0 5 5 5h4" stroke="var(--teal)" stroke-width="4"/><path d="M23 0v24q0 4 4 4h4" stroke="var(--steel)" stroke-width="3.2"/>`],
].map(([x, y, body]) => `<g transform="translate(${x} ${y})"><g class="d-tool" fill="none">${body}</g><circle cy="-1" r="2.6" fill="#fff" stroke="#9fb0b2" stroke-width="1.2"/></g>`).join('');
// a cut piece of obsidian: dark glass in the desk's teal, each facet catching the light differently
const OBSIDIAN = [['160 339 174 349 164 356 150 352', '#7fa5a6'], ['160 339 150 352 138 354 144 343', '#4f7d80'], ['174 349 180 367 168 374 164 356', '#2f5a5f'], ['150 352 164 356 168 374 154 379 143 370 138 354', '#1c4247'], ['138 354 143 370 133 368', '#5d8a8c'], ['143 370 154 379 147 383 133 368', '#274f54'], ['168 374 180 367 172 381', '#44706f'], ['154 379 168 374 172 381 160 384 147 383', '#122f33']]
  .map(([p, c]) => `<polygon points="${p}" fill="${c}" stroke="${c}" stroke-width=".5"/>`).join('') + '<path d="M160 339L150 352 164 356 174 349M150 352L138 354 143 370M164 356L168 374" fill="none" stroke="#dcebea" stroke-opacity=".55" stroke-width=".7"/>';
const SCR = { x: 240, y: 142, w: 256, h: 172 }; // the monitor's screen
desk.innerHTML = `<svg viewBox="0 0 1200 530" role="img" aria-label="My engineering bench. Five things on it open my works.">
<defs>
  <linearGradient id="beam" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffd9a8" stop-opacity=".75"/><stop offset="1" stop-color="#ffd9a8" stop-opacity="0"/></linearGradient>
  <linearGradient id="benchTop" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3a6a70"/><stop offset="1" stop-color="#193c41"/></linearGradient>
</defs>
<!-- wall decor -->
<rect x="20" y="18" width="1160" height="382" rx="18" fill="#eef1f1" opacity=".55"/>
<g class="d-cal"></g>
<g transform="translate(526 40)">
  <rect width="346" height="164" rx="8" fill="#e3e9ea" stroke="#d2dbdd"/>
  <g fill="#c6d0d2">${Array.from({ length: 119 }, (_, i) => `<circle cx="${13 + (i % 17) * 20}" cy="${12 + Math.floor(i / 17) * 23}" r="2.2"/>`).join('')}</g>
  ${TOOLS}
</g>
<g transform="translate(1040 78) scale(1.12)">
  <circle r="54" fill="#fff" stroke="var(--deep)" stroke-width="6"/>
  ${Array.from({ length: 60 }, (_, i) => i % 5 ? `<path d="M0-48.5v3" stroke="#9fb0b2" stroke-width="1" transform="rotate(${i * 6})"/>` : i % 15 ? `<path d="M0-48.5v7" stroke="var(--deep)" stroke-width="2" transform="rotate(${i * 6})"/>` : '').join('')}
  ${[['12', 0, -34], ['3', 40, 5], ['6', 0, 45], ['9', -40, 5]].map(([n, x, y]) => txt(x, y, n, 14, 'var(--deep)', 'font-weight="700"')).join('')}
  <path class="c-h" d="M0 6v-28" stroke="var(--deep)" stroke-width="5" stroke-linecap="round"/>
  <path class="c-m" d="M0 7v-44" stroke="var(--deep)" stroke-width="3.2" stroke-linecap="round"/>
  <path class="c-s" d="M0 11v-54" stroke="var(--rust)" stroke-width="1.7" stroke-linecap="round"/><circle r="4" fill="var(--rust)"/>
</g>
<g>
  <rect x="930" y="226" width="240" height="10" rx="2" fill="var(--teal)"/><path d="M950 236l14 20M1150 236l-14 20" stroke="var(--teal)" stroke-width="5"/>
  <rect x="948" y="160" width="16" height="66" fill="var(--rust)"/><rect x="966" y="170" width="14" height="56" fill="var(--deep)"/><rect x="982" y="150" width="18" height="76" fill="var(--gold)"/>
  <rect x="1011" y="182" width="11" height="44" rx="1" fill="var(--steel)" transform="rotate(-14 1011 226)"/>
  <g class="d-plant"><path d="M1121 226h40l-6-34h-28z" fill="var(--rust)"/>
    <path d="M1141 192c-2-20-14-30-28-34 6 14 14 26 28 34zM1141 192c2-22 12-36 26-42-2 16-10 32-26 42zM1141 192c-1-18 2-32 2-46 4 14 4 30-2 46z" fill="var(--teal)"/></g>
</g>
<!-- desk lamp -->
<g transform="translate(-28 0)">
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
<!-- mug: my monogram on a cut obsidian crystal -->
<g class="d-mug">
  <path class="steam" d="M150 326c-7-9 7-15 0-25" fill="none" stroke="var(--steel)" stroke-width="2.6" stroke-linecap="round"/>
  <path class="steam s2" d="M166 328c-7-9 7-15 0-25" fill="none" stroke="var(--steel)" stroke-width="2.6" stroke-linecap="round"/>
  <ellipse cx="158" cy="398.5" rx="42" ry="4" fill="#102b2f" opacity=".22"/>
  <path d="M190 348h7a16 16 0 0 1 0 33h-9" fill="none" stroke="#c9d3d6" stroke-width="8"/><path d="M190 347h7a16 16 0 0 1 0 33h-9" fill="none" stroke="#fff" stroke-width="5"/>
  <path d="M124 334h68v52q0 13-13 13h-42q-13 0-13-13z" fill="#fff" stroke="#cbd5d8" stroke-width="1.2"/>
  <path d="M179 335h12.400v51q0 12-12.400 12.400z" fill="#dfe6e8"/><path d="M124.600 386q0 12.400 12.400 12.400h42q12.400 0 12.400-12.400v-1H124.600z" fill="var(--rust)"/>
  <ellipse cx="158" cy="334" rx="34" ry="6.500" fill="#fff" stroke="#cbd5d8" stroke-width="1.2"/><ellipse cx="158" cy="334.600" rx="29.500" ry="4.600" fill="#5a3420"/><ellipse cx="150" cy="334" rx="11" ry="1.700" fill="#8a5a3a"/>
  <g transform="translate(156 360.500) scale(.76) translate(-156.500 -361.500)">${OBSIDIAN}<text x="156" y="369" fill="#fff" font-size="17.5" font-weight="900" text-anchor="middle" font-family="Inter,sans-serif" letter-spacing="-.5">DB</text></g>
</g>
${hot('design', 'The screen: see my design works', [224, 124, 288, 278], `
  <rect x="318" y="390" width="100" height="10" rx="3" fill="var(--deep)"/><rect x="359" y="326" width="18" height="66" fill="var(--deep)"/>
  <rect x="228" y="130" width="280" height="200" rx="11" fill="var(--deep)"/><circle cx="368" cy="322.5" r="2.200" fill="#56e39f"/>
  <clipPath id="scr"><rect x="${SCR.x}" y="${SCR.y}" width="${SCR.w}" height="${SCR.h}" rx="4"/></clipPath>
  <g clip-path="url(#scr)"><rect x="${SCR.x}" y="${SCR.y}" width="${SCR.w}" height="${SCR.h}" fill="#eaf2f2"/><g class="cad"></g>
    <rect x="${SCR.x}" y="${SCR.y}" width="${SCR.w}" height="18" fill="#24494e"/><text x="${SCR.x + 8}" y="${SCR.y + 12.500}" font-size="9.5" font-weight="600" fill="#e6eeee" font-family="Inter,sans-serif">Bearing bracket</text>
    <g fill="none" stroke="#a9c6c5" stroke-width="1.400" transform="translate(${SCR.x + SCR.w - 92} ${SCR.y + 4})"><rect x="0" y="1" width="9" height="8"/><circle cx="23" cy="5" r="4.5"/><path d="M36 9l5-8 5 8z"/><path d="M55 9V1h8M55 9h8V1" /><path d="M72 5h10M77 0v10"/></g></g>
  <rect class="d-flash" x="${SCR.x}" y="${SCR.y}" width="${SCR.w}" height="${SCR.h}" rx="4" fill="#fff" opacity="0"/>`, 504, 136)}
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

V2Sims.cad($('.cad', svg), SCR);

// clock and calendar run on the visitor's own time, while the bench is on screen
const hands = { h: $('.c-h', svg), m: $('.c-m', svg), s: $('.c-s', svg) }, calBox = $('.d-cal', svg);
let shownDay = '';
function tick() {
  const d = new Date(), day = d.toDateString();
  if (day !== shownDay) { shownDay = day; calBox.innerHTML = calendar(d); }
  const s = d.getSeconds(), m = d.getMinutes() + s / 60, h = (d.getHours() % 12) + m / 60;
  hands.h.setAttribute('transform', `rotate(${h * 30})`); hands.m.setAttribute('transform', `rotate(${m * 6})`); hands.s.setAttribute('transform', `rotate(${s * 6})`);
}
tick();
let clock = 0, nudger = 0, nudgeI = 0;
const poke = () => { if (desk.classList.contains('poked')) return; desk.classList.add('poked'); clearInterval(nudger); nudger = 0; };
new IntersectionObserver(([e]) => {
  clearTimeout(clock); clearInterval(nudger); clock = nudger = 0;
  desk.classList.toggle('paused', !e.isIntersecting);
  if (!e.isIntersecting) return;
  const beat = () => { tick(); clock = setTimeout(beat, 1000 - Date.now() % 1000); }; beat(); // moves right on the second
  // until someone touches the bench, each thing on it gives a little wiggle in turn
  if (!desk.classList.contains('poked')) nudger = setInterval(() => {
    const h = hots[nudgeI++ % hots.length]; h.classList.remove('nudge'); void h.getBoundingClientRect(); h.classList.add('nudge');
    setTimeout(() => h.classList.remove('nudge'), 750);
  }, 1400);
}, { threshold: .2 }).observe(desk);

// the peek card shows the real projects of that category: a photo, or the project's own scene playing
const thumbs = c => PROJECTS.filter(p => p.cat === c).slice(0, 3)
  .map(p => p.sim ? `<i data-sim="${p.sim}"></i>` : `<i><img src="${p.img}" alt=""></i>`).join('');
const play = (root, compact) => $$('[data-sim]', root).forEach(b => V2Sims.mount(b, b.dataset.sim, compact));
function showPeek(h) {
  const c = h.dataset.cat, info = CATS[c], n = count(c);
  peek.innerHTML = c === 'contact'
    ? `<b>${info.name}</b><span>${info.note}</span><span class="go">Click to say hello →</span>`
    : `<b>${info.name}</b><span>${n} ${n === 1 ? 'project' : 'projects'} · ${info.note}</span><span class="pk-th">${thumbs(c)}</span><span class="pk-list">${PROJECTS.filter(p => p.cat === c).map(p => `<em>${p.title}</em>`).join('')}</span><span class="go">Click to see them ↓</span>`;
  play(peek, true);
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
  h.addEventListener('focus', () => { poke(); if (!PHONE) showPeek(h); });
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
$$('button', pick).forEach(b => b.addEventListener('click', () => choose(b.dataset.cat, PHONE))); // on phones the bench answers, then the page glides to the works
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
  if (scroll) setTimeout(() => $('#wallHead').scrollIntoView({ behavior: 'smooth', block: 'start' }), PHONE ? 800 : 380);
}

/* ---------- the wall: pinned prints, scattered like on a studio board; drag them, tidy them, open them ---------- */
const wall = $('#wall');
let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
const items = PROJECTS.map((p, i) => {
  const b = document.createElement('button');
  b.type = 'button'; b.className = 'print pre'; b.dataset.cat = p.cat; b.dataset.cursor = 'Open';
  b.setAttribute('aria-label', `${p.title}, ${p.cat}. Open project`);
  b.innerHTML = `<span class="p-in"><span class="pin"></span><span class="p-img">${p.sim ? `<i data-sim="${p.sim}"></i>` : `<i><video src="${p.video}" poster="${p.img}" muted loop playsinline preload="none"></video></i>${p.also ? `<i class="p-also" data-sim="${p.also[0]}"></i>` : ''}`}</span><span class="p-cap">${p.title}<em>${CATS[p.cat].name} · ${p.year}</em><span class="p-more p-proof">Details &amp; proof →</span></span></span>`;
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
play(wall, true);
// filmed projects play on their prints while those are on screen and no sheet covers them
{ const seen = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) e.target.play().catch(() => {}); else e.target.pause(); }), { threshold: .25 });
  $$('video', wall).forEach(v => seen.observe(v)); }
const filter = layout;
layout();
let rz, lastW = innerWidth; addEventListener('resize', () => { if (innerWidth === lastW) return; lastW = innerWidth; clearTimeout(rz); rz = setTimeout(layout, 120); });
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
  el.addEventListener('click', e => { if (!dragged) open(it.i, el, !!e.target.closest('.p-proof')); });
});

/* ---------- the project sheet: slides up over the page ---------- */
const ov = $('#ov'), ovIn = $('#ovIn'), ovX = $('.ov-x', ov);
let opener = null;
// one picture, as large as the screen allows; arrows step through the project's set
const big = document.createElement('dialog'); big.className = 'big'; document.body.append(big);
function enlarge(pics, k, page) {
  const show = d => {
    k = (k + d + pics.length) % pics.length;
    $('img', big).src = pics[k][0]; $('img', big).alt = pics[k][1]; $('p', big).textContent = pics[k][1] + (pics.length > 1 ? ` (${k + 1} of ${pics.length})` : '');
  };
  big.classList.toggle('page', !!page);
  big.innerHTML = '<span tabindex="-1"><img alt=""></span><div><button type="button" aria-label="Previous image">←</button><p></p><button type="button" aria-label="Next image">→</button><button type="button" class="big-x">Close</button></div>';
  const [prev, next, x] = $$('button', big);
  prev.onclick = () => show(-1); next.onclick = () => show(1); x.onclick = () => big.close();
  big.onclick = e => { if (e.target === big) big.close(); };
  big.onkeydown = e => { e.stopPropagation(); if (e.key === 'ArrowLeft') show(-1); if (e.key === 'ArrowRight') show(1); };
  prev.hidden = next.hidden = pics.length < 2;
  show(0); big.showModal(); (page ? $('span', big) : pics.length > 1 ? next : x).focus();
}
const hint = n => PHONE ? V2Sims.hint(n).replace(/^Move/, 'Slide a finger') : V2Sims.hint(n);
function fill(i, real) {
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
      ${p.proof ? `<div class="ov-view" role="group" aria-label="What to show"><button type="button" aria-pressed="true">Animation</button><button type="button" aria-pressed="false">Proof of work</button></div>` : ''}
      <div class="ov-anim">
        <figure class="ov-hero">${p.sim ? `<i data-sim="${p.sim}"></i>` : `<video src="${p.video}" poster="${p.img}" muted loop playsinline autoplay preload="metadata"></video>`}</figure>
        ${p.sim ? `<p class="ov-hint">${hint(p.sim)}</p>` : ''}
      </div>
      ${p.proof ? `<div class="ov-proof" hidden>${p.proof.pics ? `<div class="ov-pics${p.proof.pics.length === 1 ? ' one' : ''}${p.proof.page ? ' page' : ''}">${p.proof.pics.map(([f, c], k) => `<figure><button type="button" data-k="${k}" data-cursor="Enlarge" aria-label="Enlarge: ${c}"><img src="${f}" alt="${c}" loading="lazy">${p.proof.scan ? '<span class="scan"></span>' : ''}</button><figcaption>${c}</figcaption></figure>`).join('')}</div>` : ''}
        <dl class="ov-rec">${p.proof.rows.map(([k, v]) => `<div><dt>${k}</dt><dd>${v}</dd></div>`).join('')}</dl><p class="ov-hint">Source: ${p.proof.src}.</p></div>` : ''}
      <div class="ov-stats">${p.stats.map(([v, l]) => `<div><b>${v}</b><span>${l}</span></div>`).join('')}</div>
      ${p.steps ? `<h3 class="ov-sub">${p.steps.title}</h3><ol class="ov-steps">${p.steps.list.map(([h, t]) => `<li><b>${h}</b><span>${t}</span></li>`).join('')}</ol><p class="ov-hint">Source: ${p.steps.src}.</p>` : ''}
      ${p.also ? `<h3 class="ov-sub">${p.also[1]}</h3><figure class="ov-hero"><i data-sim="${p.also[0]}"></i></figure><p class="ov-hint">${hint(p.also[0])}</p>` : ''}
    </div>`;
  play(ovIn, false);
  const [bAnim, bReal] = $$('.ov-view button', ovIn);
  if (bReal) {
    const show = real => {
      $('.ov-anim', ovIn).hidden = real; $('.ov-proof', ovIn).hidden = !real; bAnim.setAttribute('aria-pressed', !real); bReal.setAttribute('aria-pressed', real);
      const v = $('.ov-anim video', ovIn); if (v) real ? v.pause() : v.play().catch(() => {});
    };
    bAnim.addEventListener('click', () => show(false)); bReal.addEventListener('click', () => show(true));
    $$('.ov-pics button', ovIn).forEach(b => b.addEventListener('click', () => enlarge(p.proof.pics, +b.dataset.k, p.proof.page)));
    if (real) show(true); // opened from a proof link
  }
  ov.setAttribute('aria-labelledby', 'ovTitle'); ov.removeAttribute('aria-label');
  $('.ov-next', ovIn).addEventListener('click', () => {
    ov.scrollTo({ top: 0, behavior: 'smooth' });
    $$('.ov-in>*', ov).forEach(el => el.animate([{ opacity: 0, transform: 'translateY(24px)' }, { opacity: 1, transform: 'none' }], { duration: 700, easing: 'cubic-bezier(.16,1,.3,1)' }));
    fill(n);
  });
}
function open(i, from, real) {
  opener = from; fill(i, real);
  ov.setAttribute('aria-hidden', 'false'); ov.classList.add('open'); ov.scrollTop = 0;
  document.documentElement.style.overflow = 'hidden';
  if (PHONE && !history.state?.sheet) history.pushState({ sheet: true }, ''); // the phone's Back closes the sheet, not the site
  setTimeout(() => ovX.focus({ preventScroll: true }), 400);
}
function close() {
  if (!ov.classList.contains('open')) return;
  if (history.state?.sheet) { history.back(); return; }
  ov.classList.remove('open'); ov.setAttribute('aria-hidden', 'true');
  $$('video', ovIn).forEach(v => v.pause());
  document.documentElement.style.overflow = '';
  if (opener) opener.focus({ preventScroll: true });
}
ovX.addEventListener('click', close);
addEventListener('popstate', () => { if (!history.state?.sheet) close(); });
// a link straight to one project, such as #project-ifs
const linked = () => { const i = PROJECTS.findIndex(p => '#project-' + p.id === location.hash); if (i < 0) return; $('#work').scrollIntoView({ behavior: 'instant' }); open(i, null); };
addEventListener('hashchange', linked); linked();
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
