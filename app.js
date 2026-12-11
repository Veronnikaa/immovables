const projects = [
  { id: 'p1', name: 'ЖК «Северный парк»', city: 'Казань', buildings: [
    { id: 'b1', name: 'Корпус 1', apts: [
      { id:'A-101', rooms:1, floor:2, area:38, price:5200000, status:'Свободна' },
      { id:'A-102', rooms:2, floor:5, area:54, price:7100000, status:'Бронь' },
      { id:'A-103', rooms:3, floor:9, area:76, price:9800000, status:'Продана' }]},
    { id: 'b2', name: 'Корпус 2', apts: [
      { id:'A-201', rooms:1, floor:3, area:41, price:5600000, status:'Свободна' },
      { id:'A-202', rooms:2, floor:7, area:58, price:7600000, status:'Свободна' }]}]},
  { id: 'p2', name: 'Квартал «Лига»', city: 'Казань', buildings: [
    { id: 'b3', name: 'Корпус A', apts: [
      { id:'L-011', rooms:2, floor:4, area:62, price:8400000, status:'Продана' },
      { id:'L-012', rooms:3, floor:10, area:82, price:11200000, status:'Свободна' }]},
    { id: 'b4', name: 'Корпус B', apts: [
      { id:'L-021', rooms:1, floor:1, area:36, price:4900000, status:'Бронь' },
      { id:'L-022', rooms:2, floor:6, area:57, price:7900000, status:'Свободна' }]}]},
  { id: 'p3', name: 'Дом на Набережной', city: 'Казань', buildings: [
    { id: 'b5', name: 'Корпус 1', apts: [
      { id:'N-301', rooms:3, floor:8, area:88, price:13500000, status:'Свободна' },
      { id:'N-302', rooms:2, floor:12, area:64, price:10200000, status:'Продана' }]}]}
];
const state = { project: 'all', building: 'all', status: 'all' }, $ = (id) => document.getElementById(id);
const fmt = (n) => n.toLocaleString('ru-RU') + ' ₽';
const allApts = () => projects.flatMap(p => p.buildings.flatMap(b => b.apts.map(a => ({ ...a, project: p.name, projectId: p.id, building: b.name, buildingId: b.id }))));
function setStats() {
  const a = allApts();
  $('statObjects').textContent = projects.length;
  $('statBuildings').textContent = projects.reduce((s, p) => s + p.buildings.length, 0);
  $('statFree').textContent = a.filter(x => x.status === 'Свободна').length;
  $('statSold').textContent = a.filter(x => x.status === 'Продана').length;
  $('todayDate').textContent = new Date().toLocaleDateString('ru-RU', { day: 'numeric', month: 'long', year: 'numeric' });
}
function renderProjects() {
  $('objectsGrid').innerHTML = projects.map(p => {
    const a = p.buildings.flatMap(b => b.apts), sold = a.filter(x => x.status === 'Продана').length;
    const pct = Math.round(sold / a.length * 100), sel = state.project === p.id ? 'selected' : '';
    return `<div class="object-card ${sel}" data-id="${p.id}">
      <div class="object-top"><div><p class="object-name">${p.name}</p><div class="object-loc">${p.city} · ${p.buildings.length} корпуса</div></div><span class="object-badge live">В продаже</span></div>
      <div class="object-meta"><div class="meta"><strong>${a.length}</strong>квартир</div><div class="meta"><strong>${a.filter(x=>x.status==='Свободна').length}</strong>свободно</div><div class="meta"><strong>${sold}</strong>продано</div></div>
      <div class="progress"><div class="progress-bar" style="width:${pct}%"></div></div>
      <div class="progress-label"><span>Продажи</span><span>${pct}%</span></div></div>`;
  }).join('');
  document.querySelectorAll('.object-card').forEach(card => card.onclick = () => {
    state.project = state.project === card.dataset.id ? 'all' : card.dataset.id; state.building = 'all'; syncFilters(); render();
  });
}
function syncFilters() {
  $('filterObject').innerHTML = '<option value="all">Все объекты</option>' + projects.map(p => `<option value="${p.id}">${p.name}</option>`).join('');
  $('filterObject').value = state.project;
  const p = projects.find(x => x.id === state.project), bld = p ? p.buildings : projects.flatMap(x => x.buildings);
  $('filterBuilding').innerHTML = '<option value="all">Все корпуса</option>' + bld.map(b => `<option value="${b.id}">${b.name}${p ? '' : ' · ' + projects.find(pr => pr.buildings.some(x=>x.id===b.id)).name}</option>`).join('');
  if (![...$('filterBuilding').options].some(o => o.value === state.building)) state.building = 'all';
  $('filterBuilding').value = state.building; $('filterStatus').value = state.status;
}
function renderTable() {
  const list = allApts().filter(a => (state.project === 'all' || a.projectId === state.project) && (state.building === 'all' || a.buildingId === state.building) && (state.status === 'all' || a.status === state.status));
  const cls = s => s === 'Свободна' ? 'free' : s === 'Бронь' ? 'reserve' : 'sold';
  $('apartmentsBody').innerHTML = list.map(a => `<tr>
    <td><div class="apt-name">${a.id}</div><div class="apt-sub">${a.rooms}-комн.</div></td>
    <td>${a.project}</td><td>${a.building}</td><td>${a.floor}</td><td>${a.area} м²</td>
    <td class="price">${fmt(a.price)}</td><td><span class="status ${cls(a.status)}">${a.status}</span></td>
    <td><button class="btn" data-action="${a.id}" ${a.status !== 'Свободна' ? 'disabled' : ''}>${a.status === 'Свободна' ? 'Забронировать' : 'Недоступно'}</button></td></tr>`).join('')
    || '<tr><td colspan="8" style="padding:28px;text-align:center;color:#888">Нет квартир по выбранным фильтрам</td></tr>';
  $('tableFoot').textContent = `Показано квартир: ${list.length} из ${allApts().length}`;
  $('tableSubtitle').textContent = state.project === 'all' ? 'Все квартиры по выбранным фильтрам.' : 'Объект: ' + projects.find(p => p.id === state.project).name;
  document.querySelectorAll('[data-action]').forEach(btn => btn.onclick = () => {
    for (const p of projects) for (const b of p.buildings) for (const a of b.apts) if (a.id === btn.dataset.action) a.status = 'Бронь';
    setStats(); renderProjects(); renderTable();
  });
}
function render() { renderProjects(); renderTable(); }
$('filterObject').onchange = e => { state.project = e.target.value; state.building = 'all'; syncFilters(); render(); };
$('filterBuilding').onchange = e => { state.building = e.target.value; renderTable(); renderProjects(); };
$('filterStatus').onchange = e => { state.status = e.target.value; renderTable(); };
document.querySelectorAll('.nav-item').forEach(btn => btn.onclick = () => {
  document.querySelectorAll('.nav-item').forEach(b => b.classList.remove('active')); btn.classList.add('active');
  const v = btn.dataset.view, panels = document.querySelectorAll('.panel');
  document.querySelector('.stats').style.display = v === 'apartments' ? 'none' : '';
  panels[0].style.display = v === 'apartments' ? 'none' : ''; panels[1].style.display = v === 'objects' ? 'none' : '';
}); setStats(); syncFilters(); render();