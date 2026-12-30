const search = document.querySelector('#search');
const detail = document.querySelector('#detail');
const categories = ['All categories', ...new Set(circuits.map(circuit => circuit.group))];
const statuses = [
  { key: 'all', text: 'All' },
  { key: 'supported', text: 'Available' },
  { key: 'unsupported', text: 'Unavailable' },
];

let category = categories[0];
let status = 'all';

function matchesStatus(circuit, key) {
  return key === 'all' || Boolean(circuit.file) === (key === 'supported');
}

function filterButton(text, count, pressed, kind, value) {
  return `<button type="button" class="${kind}" data-value="${value}" aria-pressed="${pressed}"><span>${text}</span><span>${count}</span></button>`;
}

function downloadLink(circuit) {
  return circuit.file
    ? `<a class="download" href="downloads/${circuit.file}" download>Download ↓</a>`
    : '<span class="unavailable">No package</span>';
}

function performanceBlock(circuit) {
  const result = circuit.performance;
  if (!result) return '<p class="no-metrics">No simulation data</p>';
  return `<dl class="metrics" aria-label="Simulation results">
    ${result.values.map(([name, value]) => `<div><dt>${name}</dt><dd>${value}</dd></div>`).join('')}
  </dl><p class="conditions">Simulation · ${result.condition}</p>`;
}

function card(circuit) {
  const statusLabel = circuit.file ? 'Available' : 'Unavailable';
  return `<article class="card ${circuit.file ? 'supported' : ''}">
    <button class="figure" type="button" data-open="${circuit.id}" aria-label="Open ${circuit.title} schematic">
      <img src="${circuit.diagram.image}" alt="${circuit.title} schematic" loading="lazy">
      <span class="ribbon">${statusLabel}</span>
    </button>
    <div class="card-body">
      <h2><button type="button" data-open="${circuit.id}">${circuit.title}</button></h2>
      <div class="eng">${circuit.group}</div>
      ${performanceBlock(circuit)}
      <div class="tags">${circuit.tags.map(tag => `<span>${tag}</span>`).join('')}</div>
      <div class="card-actions">${downloadLink(circuit)}<span class="source">Schematic</span></div>
    </div>
  </article>`;
}

function updateGallery() {
  const words = search.value.trim().toLowerCase().split(/\s+/).filter(Boolean);
  const searched = circuits.filter(circuit => {
    const searchable = [circuit.title, circuit.group, circuit.detail, circuit.diagram.note, ...((circuit.performance?.values ?? []).flat()), ...circuit.tags].join(' ').toLowerCase();
    return words.every(word => searchable.includes(word));
  });
  const hasCategory = (circuit, name) => name === categories[0] || circuit.group === name;
  const visible = searched.filter(circuit => hasCategory(circuit, category) && matchesStatus(circuit, status));
  const categoryButtons = document.querySelector('#categories');
  const statusButtons = document.querySelector('#statuses');
  const focused = document.activeElement.closest('[data-value]');
  const focusedValue = focused?.dataset.value;
  const focusParent = focused?.parentElement;

  categoryButtons.innerHTML = categories.map(name => {
    const count = searched.filter(circuit => hasCategory(circuit, name) && matchesStatus(circuit, status)).length;
    return filterButton(name, count, category === name, 'category', name);
  }).join('');
  statusButtons.innerHTML = statuses.map(option => {
    const count = searched.filter(circuit => hasCategory(circuit, category) && matchesStatus(circuit, option.key)).length;
    return filterButton(option.text, count, status === option.key, 'chip', option.key);
  }).join('');

  document.querySelector('#cards').innerHTML = visible.map(card).join('');
  document.querySelector('#result-count').textContent = `${visible.length} ${visible.length === 1 ? 'circuit' : 'circuits'}`;
  document.querySelector('#empty').hidden = visible.length > 0;
  if (focusedValue) {
    [...focusParent.children].find(button => button.dataset.value === focusedValue)?.focus();
  }
}

function resultsTable(headings,rows) {
  return `<div class="comparison-scroll"><table class="research-table"><thead><tr>${headings.map(h=>`<th scope="col">${h}</th>`).join('')}</tr></thead><tbody>${rows.map(row=>`<tr>${row.map(value=>`<td>${value}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;
}

function showDetail(circuit) {
  const previous = circuit.previousStudy;
  const diagram = circuit.diagram;
  document.querySelector('#detail-body').innerHTML = `
    <h2 id="detail-title">${circuit.title}</h2>
    <p class="eng">${circuit.group} · ${circuit.file ? 'Available' : 'Unavailable'}</p>
    <img src="${diagram.image}" alt="${circuit.title} schematic">
    <p>${diagram.note}</p>
    <p>Diagram · ${diagram.credit}</p>
    ${circuit.detail ? `<p>${circuit.detail}</p>` : ""}
    ${circuit.performance ? `<div class="detail-performance">${performanceBlock(circuit)}<p>${circuit.performance.source}</p></div>` : ""}
      ${circuit.checks ? `<section class="research-detail"><h3>Selected design targets</h3>${resultsTable(['Metric','Target','Verified'],circuit.checks)}</section>` : ''}
      ${circuit.development ? circuit.development.map(section => `<section class="research-detail"><h3>${section.title}</h3><p>${section.text}</p></section>`).join('') : ''}
      ${circuit.comparison ? `<section class="research-detail"><h3>${circuit.comparison.title}</h3>${resultsTable(circuit.comparison.headings,circuit.comparison.rows)}<p>${circuit.comparison.note}</p></section>` : ''}
      ${previous ? `<details class="research-detail"><summary>Earlier v015 study · separate test conditions</summary><p>${previous.source}</p>${previous.development.map(d=>`<h3>${d.title}</h3><p>${d.text}</p>`).join('')}${resultsTable(previous.comparison.headings,previous.comparison.rows)}<p>${previous.comparison.note}</p><a href="downloads/cmota-v015.zip" download>Earlier v015 archive ↓</a></details>` : ''}
      ${circuit.file ? `<section class="research-detail"><h3>Complete package · ${circuit.file.endsWith('OA2.zip') ? 'Stage 2 + OA2' : 'OA1'}</h3><p>Includes design scripts, schematic and symbol generation, export checks and a native Virtuoso example. Open native/OA25_MMRF in a separate project for each package. The example and published results come from earlier runs. Verify your own design before reuse.</p></section>` : ''}
      ${downloadLink(circuit)}`;
  detail.setAttribute('aria-labelledby', 'detail-title');
  detail.showModal();
  detail.scrollTop = 0;
}

function updateSection() {
  const sections = [...document.querySelectorAll('main > section')];
  const active = sections.find(section => '#' + section.id === (location.hash === '#virtuoso' ? '#quickstart' : location.hash)) || sections[0];
  sections.forEach(section => { section.hidden = section !== active; });
  window.scrollTo(0,0);
  document.querySelectorAll('.top nav a').forEach(link => {
    if (link.hash === '#' + active.id) link.setAttribute('aria-current', 'page');
    else link.removeAttribute('aria-current');
  });
}

search.addEventListener('input', updateGallery);
document.querySelector('#categories').addEventListener('click', event => {
  const button = event.target.closest('button');
  if (!button) return;
  category = button.dataset.value;
  updateGallery();
});
document.querySelector('#statuses').addEventListener('click', event => {
  const button = event.target.closest('button');
  if (!button) return;
  status = button.dataset.value;
  updateGallery();
});
document.querySelector('#reset').addEventListener('click', () => {
  search.value = '';
  category = categories[0];
  status = 'all';
  updateGallery();
  search.focus();
});
document.querySelector('#cards').addEventListener('click', event => {
  const button = event.target.closest('[data-open]');
  if (button) showDetail(circuits.find(circuit => circuit.id === button.dataset.open));
});
detail.addEventListener('click', event => {
  if (event.target === detail) {
    const box = detail.getBoundingClientRect();
    if (event.clientX < box.left || event.clientX > box.right || event.clientY < box.top || event.clientY > box.bottom) detail.close();
  }
});
window.addEventListener('hashchange', updateSection);

const delivered = circuits.filter(circuit => circuit.file).length;
document.querySelector('#am-count').textContent = circuits.length;
document.querySelector('#am-packages').textContent = delivered;
document.querySelector('#overview').innerHTML = `<span><b>${circuits.length}</b>Circuits</span><span><b>${delivered}</b>Packages</span>`;
updateSection();
updateGallery();




for (const prefix of ['', 'oa-']) document.getElementById(prefix+'copy').addEventListener('click', async () => {
  const request = document.getElementById(prefix+'request');
  const feedback = document.getElementById(prefix+'feedback');
  try {
    await navigator.clipboard.writeText(request.textContent);
    feedback.textContent = 'Prompt copied.';
  } catch {
    window.getSelection().selectAllChildren(request);
    feedback.textContent = 'Prompt selected. Copy it with Ctrl+C or ⌘C.';
  }
});

// Render every frame from the playhead so seeking and replay are deterministic.
function initTour() {
  const tour = document.querySelector('.tour');
  const el = id => document.getElementById(id);
  const title = el('quick-title').textContent;
  const millerChapters = [...tour.querySelectorAll('[data-at]')];
  const millerActions = [
    [0, 'Install VLink, then run the TEDbrain setup command in your terminal.'],
    [5, 'Check Virtuoso, your process library and Spectre before starting.'],
    [10, 'Search the Gallery for “Miller”.'],
    [13, 'Choose the SMIC180 two-stage OTA and download the complete OA2 package.'],
    [17, 'Keep the ZIP intact or extract it to a folder your agent can read.'],
    [22, 'Attach the package and specify the process, load and operating point.'],
    [27, 'Add the four targets and ask for the schematic, dimensions and results.'],
    [32, 'The agent reads the design rules and sizes the transistors.'],
    [36, 'Run AC and transient analyses on the same design.'],
    [40, 'Compare each simulated value against its target.'],
    [47, 'All four targets pass in this example. Verify other corners separately.'],
    [50, 'Ready to start? Download the package and copy the example below.']
  ];
  const oaActions = [
    [0,'This replay uses the archived five-transistor OA1 Bridge package.'],
    [3,'Extract the ZIP and open its root folder.'],
    [6,'Connect Virtuoso Bridge and check SSH and SCP access.'],
    [9,'Leave the Virtuoso session idle. Check the PDK and simulator.'],
    [12,'Choose a fresh cell name and output directory.'],
    [15,'Run the delivery script with the example specification.'],
    [20,'The sizing script evaluates three candidates.'],
    [23,'Confirm the selected design with a finer Spectre run.'],
    [26,'Read the validated netlist and save the external bias voltage.'],
    [30,'Open the generated schematic. Follow the signal path from VIP and VIN.',[31,54,56,12]],
    [34,'Check M1 and M2, the NMOS input pair. Each is 38.4 / 0.8 µm.',[42,54,33,12]],
    [38,'M3 and M4 form the PMOS mirror. The right branch drives VOUT.',[42,31,34,10]],
    [42,'M5 sets the tail current. Its gate connects to the external VBN pin.',[44,73,19,10]],
    [46,'Open the usage cell. It contains one instance of the new symbol.',[40,35,41,45]],
    [50,'Connect VIP to the positive input and VIN to the negative input.',[26,44,27,22]],
    [54,'Connect VDD and VSS. Drive VBN from the testbench at 0.57 V.',[36,72,23,8]],
    [58,'Connect VOUT to the 2.4 pF load on the testbench.',[72,51,24,8]],
    [62,'Export the parent cell with si and trace instance I0 to the OTA.'],
    [65,'Check all six pins and five transistors, then rerun Spectre.'],
    [67,'Gain remains above the 32 dB target.'],
    [69,'Unity-gain frequency shifts slightly with junction geometry.'],
    [71,'Phase margin clears the 55° minimum.'],
    [73,'Power stays below the 180 µW limit.'],
    [75,'Settling takes 26.45 ns for the reference step.'],
    [77,'Review all 14 margins in report.json before using this cell.'],
    [80,'Download the example or adapt the prompt to your own specifications.']
  ];
  const oaChapters = [...tour.querySelectorAll('[data-oa]')];
  const clock = t => Math.floor(t/60)+':'+String(Math.floor(t%60)).padStart(2,'0');
  let oa, actions, chapters, scenes, duration;
  function selectTrack(){
    const next = location.hash==='#virtuoso';
    if(el('quickstart').hidden || next===oa) return;
    oa=next;
    actions=oa?oaActions:millerActions;
    duration=actions.at(-1)[0];
    el('seek').max=duration;
    chapters=oa?oaChapters:millerChapters;
    [...oaChapters,...millerChapters].forEach(c=>c.hidden=!chapters.includes(c));
    tour.querySelectorAll('.scene').forEach(c=>c.hidden=true);
    scenes=[...tour.querySelectorAll(oa?'.scene.oa':'.scene:not(.oa)')];
    el('quick-title').textContent=oa?'Create a schematic and symbol in Virtuoso':title;
    el('oa-guide').hidden=!oa;
    el('miller-guide').hidden=oa;
    document.querySelectorAll('.tracks a').forEach(a=>a.setAttribute('aria-current',a.hash===location.hash?'page':'false'));
    time=0;
    playing=!reduced;
  }
  const targets = ['≥ 70 dB','≥ 8.5 MHz','≥ 64°','≤ 205 µW'];
  const data = circuits.find(c => c.id === 'miller').performance.values;
  el('comparison').innerHTML = '<div><b>Metric</b><b>Target</b><b>Simulated</b></div>' +
    data.map(([name,value],i)=>'<div data-show="'+(41+i*1.5)+'"><span>'+name+'</span><span>'+targets[i]+'</span><b>'+value+' ✓</b></div>').join('');
  const cues = [...tour.querySelectorAll('[data-show]')];
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let time=0, playing=!reduced, frame=0, last=0;
  const chapter = () => chapters.findLastIndex(c=>time>=Number(c.dataset.at ?? c.dataset.oa));
  const partial = (s,start,length) => s.slice(0,Math.floor(s.length*Math.max(0,Math.min(1,(time-start)/length))));
  function draw() {
    const scene = (oa?[15,30,46,62,80,Infinity]:[10,22,32,40,50,Infinity]).findIndex(end=>time<end);
    scenes.forEach((s,i)=>s.hidden=i!==scene);
    chapters.forEach((c,i)=>c.setAttribute('aria-pressed',String(i===chapter())));
    cues.forEach(c=>c.style.visibility=time>=Number(c.dataset.show)?'visible':'hidden');
    const action=actions.findLast(([t])=>t<=time);
    if(oa){
      el('pointer').style.display='none';
      el('oa-run').textContent=partial('$ python oa/deliver.py … --cell OTA5_OA1 --spec example.json …',15,4);
      if(action[2]){
        const [x,y,w,h]=action[2];
        const box=scenes[scene].querySelector('.capture span');
        const progress=Math.min(1,(time-action[0])*2);
        box.style.cssText='left:'+x+'%;top:'+y+'%;width:'+w+'%;height:'+h+'%;transform:scale('+(1.15-progress*.15)+')';
      }
    } else {
    el('command').textContent=partial('vlink setup tedbrain',0.4,3.2);
    el('query').textContent=partial('Miller',10,1.8);
    el('typing').textContent=partial(el('request').textContent,22.5,8);
    el('mockDownload').classList.toggle('clicked',time>=16.5);
    el('sendDemo').classList.toggle('clicked',time>=31);
    const pointer=el('pointer');
    pointer.style.display=scene===1 || scene===2 && time>29?'block':'none';
    el('pointer').style.visibility=scene===1&&time<12?'hidden':'visible';
    const aim=scene===1?el('mockDownload'):el('sendDemo');
    if(pointer.style.display==='block'){
      const rect=aim.getBoundingClientRect(),area=pointer.parentElement.getBoundingClientRect();
      const t=Math.max(0,Math.min(1,(time-(scene===1?13:29))/1.9));
      pointer.style.left=(area.width*.21*(1-t)+(rect.left-area.left+rect.width*.7)*t)+'px';
      pointer.style.top=(area.height*.15*(1-t)+(rect.top-area.top+rect.height*.6)*t)+'px';
      pointer.style.transform=time>=16.5&&time<17||time>=31&&time<31.4?'scale(.7)':'none';
    }
    }
    el('caption').textContent=action[1];
    el('time').textContent=clock(time)+' / '+clock(duration);
    el('seek').value=time;
    el('play').textContent=time===duration?'Replay':playing?'Pause':'Play';
  }
  function tick(now){
    if(last) time=Math.min(duration,time+(now-last)*Number(el('speed').value)/1000);
    last=now;
    if(time>=duration) playing=false;
    draw();
    if(playing) frame=requestAnimationFrame(tick);
  }
  function sync(){
    cancelAnimationFrame(frame);
    last=0;
    if(el('quickstart').hidden || document.hidden) return;
    selectTrack();
    draw();
    if(playing) frame=requestAnimationFrame(tick);
  }
  function jump(t,run=playing){time=t;playing=run&&time<duration;sync()}
  [...millerChapters,...oaChapters].forEach(c=>c.onclick=()=>jump(Number(c.dataset.at ?? c.dataset.oa),true));
  el('play').onclick=()=>jump(time===duration?0:time,!playing);
  el('replay').onclick=()=>jump(0,true);
  el('chapterReplay').onclick=()=>chapters[chapter()].click();
  el('seek').oninput=e=>jump(Number(e.target.value),false);
  el('prev').onclick=()=>jump(actions.filter(([t])=>t<time-.1).at(-1)?.[0]??0,false);
  el('next').onclick=()=>jump(actions.find(([t])=>t>time+.01)?.[0]??duration,false);
  el('expand').onclick=async()=>{
    if(document.fullscreenElement) return document.exitFullscreen();
    if(tour.requestFullscreen && !tour.classList.contains('expanded')){
      try {await tour.requestFullscreen();return} catch {}
    }
    tour.classList.toggle('expanded');
    sync();
  };
  async function leave(id){
    jump(time,false);
    if(document.fullscreenElement) await document.exitFullscreen();
    tour.classList.remove('expanded');
    el(id).focus({preventScroll:true});
    el(id).scrollIntoView({block:'start'});
  }
  el('skip').onclick=()=>leave(oa?'oa-setup':'setup');
  el('oa-use').onclick=()=>leave('oa-prompt');
  el('usePrompt').onclick=()=>leave('prompt');
  document.addEventListener('keydown',e=>{if(e.key==='Escape')tour.classList.remove('expanded')});
  window.addEventListener('hashchange',()=>{tour.classList.remove('expanded');sync()});
  document.addEventListener('fullscreenchange',sync);
  window.addEventListener('resize',sync);
  document.addEventListener('visibilitychange',sync);
  sync();
}
initTour();

// Count one document load across all three hash routes, excluding local previews.
if (location.origin === 'https://wangslad.github.io' && location.pathname.startsWith('/analog-methods-site/')) {
  const slot = document.querySelector('#site-views');
  const badge = new Image();
  badge.alt = 'Total site views';
  badge.title = 'Site views since tracking began · Hits.sh';
  badge.referrerPolicy = 'no-referrer';
  badge.height = 20;
  badge.onload = () => {
    slot.append(badge);
    slot.hidden = false;
  };
  badge.src = 'https://hits.sh/wangslad.github.io/analog-methods-site.svg?style=flat-square&label=Site%20views&labelColor=172b38&color=b43f1a';
}
