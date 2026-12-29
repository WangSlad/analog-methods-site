const search = document.querySelector('#search');
const detail = document.querySelector('#detail');
const categories = ['全部分类', ...new Set(circuits.map(circuit => circuit.group))];
const statuses = [
  { key: 'all', text: '全部电路' },
  { key: 'supported', text: '已支持' },
  { key: 'unsupported', text: '未支持' },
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
    ? `<a class="download" href="downloads/${circuit.file}" download>下载方法包 ↓</a>`
    : '<span class="unavailable">暂无方法包</span>';
}

function performanceBlock(circuit) {
  const result = circuit.performance;
  if (!result) return '<p class="no-metrics">暂无仿真数据</p>';
  return `<dl class="metrics" aria-label="方法包仿真指标">
    ${result.values.map(([name, value]) => `<div><dt>${name}</dt><dd>${value}</dd></div>`).join('')}
  </dl><p class="conditions">仿真 · ${result.condition}</p>`;
}

function card(circuit) {
  const statusLabel = circuit.file ? '已支持' : '未支持';
  return `<article class="card ${circuit.file ? 'supported' : ''}">
    <button class="figure" type="button" data-open="${circuit.id}" aria-label="放大查看${circuit.title}电路图">
      <img src="${circuit.diagram.image}" alt="${circuit.title}电路图" loading="lazy">
      <span class="ribbon">${statusLabel}</span>
    </button>
    <div class="card-body">
      <h2><button type="button" data-open="${circuit.id}">${circuit.title}</button></h2>
      <div class="eng">${circuit.english}</div>
      ${performanceBlock(circuit)}
      <div class="tags">${circuit.tags.map(tag => `<span>${tag}</span>`).join('')}</div>
      <div class="card-actions">${downloadLink(circuit)}<span class="source">核心电路图</span></div>
    </div>
  </article>`;
}

function updateGallery() {
  const words = search.value.trim().toLowerCase().split(/\s+/).filter(Boolean);
  const searched = circuits.filter(circuit => {
    const searchable = [circuit.title, circuit.english, circuit.group, circuit.detail, circuit.diagram.note, ...((circuit.performance?.values ?? []).flat()), ...circuit.tags].join(' ').toLowerCase();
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
  document.querySelector('#result-count').textContent = `${visible.length} 种电路`;
  document.querySelector('#empty').hidden = visible.length > 0;
  if (focusedValue) {
    [...focusParent.children].find(button => button.dataset.value === focusedValue)?.focus();
  }
}

function showDetail(circuit) {
  const diagram = circuit.diagram;
  document.querySelector('#detail-body').innerHTML = `
    <h2 id="detail-title">${circuit.title}</h2>
    <p class="eng">${circuit.english} · ${circuit.file ? '已支持' : '未支持'}</p>
    <img src="${diagram.image}" alt="${circuit.title}电路图">
    <p>${diagram.note}</p>
    <p>图源　${diagram.credit}</p>
    ${circuit.detail ? `<p>${circuit.detail}</p>` : ""}
    ${circuit.performance ? `<div class="detail-performance">${performanceBlock(circuit)}<p>${circuit.performance.source}</p></div>` : ""}
    ${downloadLink(circuit)}`;
  detail.setAttribute('aria-labelledby', 'detail-title');
  detail.showModal();
}

function updateSection() {
  const sections = [...document.querySelectorAll('main > section')];
  const active = sections.find(section => '#' + section.id === location.hash) || sections[0];
  sections.forEach(section => { section.hidden = section !== active; });
  const about = active.id === 'about';
  document.body.classList.toggle('about-page', about);
  document.documentElement.lang = about ? 'en' : 'zh-CN';
  const nav = document.querySelector('.top nav');
  nav.setAttribute('aria-label', about ? 'Main navigation' : '主导航');
  nav.querySelector('[href="#gallery"]').textContent = about ? 'Circuits' : '电路目录';
  nav.querySelector('[href="#about"]').textContent = about ? 'About' : '项目说明';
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
document.querySelector('#overview').innerHTML = `<span><b>${circuits.length}</b>电路结构</span><span><b>${delivered}</b>方法包</span>`;
updateSection();
updateGallery();




document.querySelector('#copy').addEventListener('click', async () => {
  const request = document.querySelector('#request');
  const feedback = document.querySelector('#feedback');
  try {
    await navigator.clipboard.writeText(request.textContent);
    feedback.textContent = '示例已复制。';
  } catch {
    window.getSelection().selectAllChildren(request);
    feedback.textContent = '已选中示例，手动复制即可。';
  }
});
