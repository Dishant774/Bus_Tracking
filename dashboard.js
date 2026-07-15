/* ══════════════════════════════════════════
   TrackMyBus — dashboard.js
   Full dashboard: tracking, routes, schedule,
   admin, analytics, real-time simulation
   ══════════════════════════════════════════ */
'use strict';

/* ═══════════════════════════════════════════
   0.  UTILITIES
═══════════════════════════════════════════ */
function getData(key, fallback) {
  try { const r = localStorage.getItem(`tmb-${key}`); return r ? JSON.parse(r) : fallback; }
  catch { return fallback; }
}
function saveData(key, val) {
  try { localStorage.setItem(`tmb-${key}`, JSON.stringify(val)); } catch {}
}
function toast(msg, type = 'info') {
  if (typeof showToast === 'function') { showToast(msg, type); return; }
  const el = document.getElementById('toast');
  if (!el) return;
  el.textContent = msg;
  el.classList.add('show');
  clearTimeout(el._t);
  el._t = setTimeout(() => el.classList.remove('show'), 3200);
}
function statusBadge(s) {
  const map = { 'on-time':['on-time','✓ On Time'], delayed:['delayed','⏱ Delayed'], arrived:['arrived','✔ Arrived'], active:['on-time','● Active'], inactive:['delayed','○ Inactive'], maintenance:['arrived','🔧 Maint.'] };
  const [cls, label] = map[s] || ['on-time', s];
  return `<span class="status ${cls}">${label}</span>`;
}
function occClass(pct) { return pct < 50 ? 'occ-low' : pct < 80 ? 'occ-mid' : 'occ-high'; }
function occLabel(pct) { return pct < 50 ? 'Comfortable' : pct < 80 ? 'Moderate' : 'Full'; }
function formatTime(date) { return date.toLocaleTimeString('en-IN', { hour:'2-digit', minute:'2-digit' }); }
function escapeHtml(s) { const d = document.createElement('div'); d.appendChild(document.createTextNode(s)); return d.innerHTML; }

/* ═══════════════════════════════════════════
   1.  SEED DATA
═══════════════════════════════════════════ */
const SEED_ROUTES = [
  { id:1, name:'Route 1A', from:'Ambala',     to:'Chandigarh', distance:48,  duration:75,  fare:40,  stops:['Ambala City','Zirakpur','Chandigarh ISBT'] },
  { id:2, name:'Route 7B', from:'Ambala',     to:'Delhi',      distance:198, duration:210, fare:120, stops:['Ambala','Panipat','Sonipat','Delhi ISBT'] },
  { id:3, name:'Route 3C', from:'Chandigarh', to:'Ludhiana',   distance:96,  duration:120, fare:65,  stops:['Chandigarh','Morinda','Ropar','Ludhiana'] },
  { id:4, name:'Route 5D', from:'Ludhiana',   to:'Amritsar',   distance:76,  duration:90,  fare:55,  stops:['Ludhiana','Phillaur','Jalandhar','Amritsar'] },
  { id:5, name:'Route 9E', from:'Delhi',      to:'Dehradun',   distance:302, duration:330, fare:180, stops:['Delhi','Meerut','Muzaffarnagar','Roorkee','Dehradun'] },
  { id:6, name:'Route 2F', from:'Patiala',    to:'Chandigarh', distance:64,  duration:85,  fare:45,  stops:['Patiala','Rajpura','Chandigarh ISBT'] },
];
const SEED_BUSES = [
  { id:'HR01AB1234', driver:'Suresh Kumar',   route:'Route 1A', capacity:52, occupied:38, contact:'+91 98765 11111', status:'on-time', location:'Near Zirakpur',     eta:6  },
  { id:'PB02CD5678', driver:'Amarjit Singh',  route:'Route 7B', capacity:60, occupied:55, contact:'+91 98765 22222', status:'delayed', location:'Panipat Bypass',    eta:22 },
  { id:'HR03EF9012', driver:'Ramesh Yadav',   route:'Route 3C', capacity:45, occupied:18, contact:'+91 98765 33333', status:'on-time', location:'Near Ropar',        eta:14 },
  { id:'PB04GH3456', driver:'Gurpreet Singh', route:'Route 5D', capacity:52, occupied:40, contact:'+91 98765 44444', status:'on-time', location:'Jalandhar Station', eta:9  },
  { id:'HR05IJ7890', driver:'Deepak Verma',   route:'Route 9E', capacity:50, occupied:48, contact:'+91 98765 55555', status:'delayed', location:'Muzaffarnagar',     eta:40 },
  { id:'PB06KL2345', driver:'Harpreet Kaur',  route:'Route 2F', capacity:45, occupied:12, contact:'+91 98765 66666', status:'on-time', location:'Rajpura',           eta:11 },
];
const SEED_SCHEDULE = [
  { bus:'HR01AB1234', route:'Route 1A', driver:'Suresh Kumar',   dep:'07:30', arr:'08:45', status:'on-time' },
  { bus:'PB02CD5678', route:'Route 7B', driver:'Amarjit Singh',  dep:'08:00', arr:'11:30', status:'delayed' },
  { bus:'HR03EF9012', route:'Route 3C', driver:'Ramesh Yadav',   dep:'09:15', arr:'11:15', status:'on-time' },
  { bus:'PB04GH3456', route:'Route 5D', driver:'Gurpreet Singh', dep:'10:00', arr:'11:30', status:'on-time' },
  { bus:'HR05IJ7890', route:'Route 9E', driver:'Deepak Verma',   dep:'06:00', arr:'11:30', status:'delayed' },
  { bus:'PB06KL2345', route:'Route 2F', driver:'Harpreet Kaur',  dep:'11:00', arr:'12:25', status:'arrived' },
  { bus:'HR01AB1234', route:'Route 1A', driver:'Suresh Kumar',   dep:'13:00', arr:'14:15', status:'on-time' },
  { bus:'PB02CD5678', route:'Route 7B', driver:'Amarjit Singh',  dep:'14:30', arr:'18:00', status:'on-time' },
];
const SEED_USERS = [
  { name:'Arjun Kumar',  email:'arjun@example.com',  role:'Admin', joined:'2024-01-10' },
  { name:'Priya Sharma', email:'priya@example.com',  role:'User',  joined:'2024-03-22' },
  { name:'Rahul Mehta',  email:'rahul@example.com',  role:'User',  joined:'2024-05-08' },
  { name:'Neha Gupta',   email:'neha@example.com',   role:'User',  joined:'2024-07-15' },
];
const LIVE_LOCATIONS = [
  'Near Zirakpur Toll','Ambala Bus Stand','Panipat Bypass','Karnal NH-44',
  'Ropar Junction','Morinda Market','Phillaur Bridge','Jalandhar City Bus Stand',
  'Meerut Cantonment','Muzaffarnagar Depot','Rajpura Crossing','Chandigarh ISBT',
  'Delhi Gate','Sonipat Flyover','Kurukshetra Chowk','Patiala Bus Stand',
];

/* ═══════════════════════════════════════════
   2.  SVG MAP STATE  (bus positions)
═══════════════════════════════════════════ */
const busState = {
  'HR01AB1234': { x:110, y:200, dx:1.1,  dy:0.4 },
  'PB02CD5678': { x:400, y:130, dx:-0.9, dy:0.7 },
  'HR03EF9012': { x:250, y:310, dx:0.6,  dy:-0.8 },
  'PB04GH3456': { x:560, y:250, dx:-1.1, dy:0.5 },
  'HR05IJ7890': { x:330, y:410, dx:0.8,  dy:-0.6 },
  'PB06KL2345': { x:170, y:85,  dx:1.4,  dy:0.3 },
};
let mapAnimId  = null;
let mapScale   = 1;

/* ═══════════════════════════════════════════
   3.  SIDEBAR & VIEW ROUTER
═══════════════════════════════════════════ */
function initSidebar() {
  const sidebar = document.getElementById('sidebar');
  const toggle  = document.getElementById('sidebarToggle');
  const main    = document.getElementById('dashMain');
  if (!sidebar || !toggle) return;
  let collapsed = false;

  toggle.addEventListener('click', () => {
    if (window.innerWidth <= 768) {
      sidebar.classList.toggle('mob-open');
    } else {
      collapsed = !collapsed;
      sidebar.classList.toggle('collapsed', collapsed);
      main?.classList.toggle('expanded', collapsed);
    }
  });
  // Close on outside click (mobile)
  document.addEventListener('click', e => {
    if (window.innerWidth <= 768 && sidebar.classList.contains('mob-open') &&
        !sidebar.contains(e.target) && e.target !== toggle && !toggle.contains(e.target)) {
      sidebar.classList.remove('mob-open');
    }
  });
}

const viewInited = {};
function switchView(name) {
  document.querySelectorAll('.view').forEach(v => v.classList.remove('active'));
  const el = document.getElementById(`view-${name}`);
  if (el) el.classList.add('active');

  // Update sidebar & mobile nav highlights
  document.querySelectorAll('[data-view]').forEach(l => {
    l.classList.toggle('active', l.getAttribute('data-view') === name);
  });
  // Close mobile sidebar
  document.getElementById('sidebar')?.classList.remove('mob-open');

  // Lazy init each view
  if (!viewInited[name]) {
    viewInited[name] = true;
    if (name === 'tracking') initTrackingView();
    if (name === 'routes')   { renderRoutesTable(); initRoutesForm(); }
    if (name === 'schedule') { initScheduleView(); renderScheduleTable(); }
    if (name === 'admin')    initAdmin();
    if (name === 'favorites') renderFavorites();
  } else {
    // Re-render on revisit
    if (name === 'favorites') renderFavorites();
  }
}

function initViewSwitcher() {
  document.querySelectorAll('[data-view]').forEach(link => {
    link.addEventListener('click', e => {
      e.preventDefault();
      switchView(link.getAttribute('data-view'));
    });
  });
}

/* ═══════════════════════════════════════════
   4.  OVERVIEW
═══════════════════════════════════════════ */
function initOverview() {
  // Greeting
  const hour = new Date().getHours();
  const greetEl = document.getElementById('greeting');
  if (greetEl) greetEl.textContent = hour < 12 ? 'Morning' : hour < 17 ? 'Afternoon' : 'Evening';

  // Live clock
  const dtEl = document.getElementById('currentDateTime');
  const tick = () => {
    if (dtEl) dtEl.textContent = new Date().toLocaleString('en-IN', {
      weekday:'long', year:'numeric', month:'long', day:'numeric',
      hour:'2-digit', minute:'2-digit', second:'2-digit'
    });
  };
  tick();
  setInterval(tick, 1000);

  // Stat counters
  document.querySelectorAll('.count[data-target]').forEach(el => {
    const target = +el.getAttribute('data-target');
    let cur = 0;
    const step = Math.max(1, Math.floor(target / 60));
    const go = () => { cur = Math.min(cur + step, target); el.textContent = cur.toLocaleString('en-IN'); if (cur < target) requestAnimationFrame(go); };
    go();
  });

  renderBusCards();
  document.getElementById('refreshBuses')?.addEventListener('click', () => {
    simulateBusTick();
    renderBusCards();
    toast('Bus data refreshed!', 'success');
  });
  initQuickSearch();
}

function renderBusCards() {
  const list  = document.getElementById('busList');
  if (!list) return;
  const buses = getData('buses', SEED_BUSES);
  list.innerHTML = buses.map((b, i) => {
    const pct = Math.round((b.occupied / b.capacity) * 100);
    return `
    <div class="bus-card" style="animation-delay:${i * 55}ms" data-busid="${b.id}">
      <div class="bus-card-top">
        <span class="bus-number">${b.id}</span>
        ${statusBadge(b.status)}
      </div>
      <div class="bus-card-body">
        <div class="bus-info-row"><i class="fas fa-user-tie"></i><span>${escapeHtml(b.driver)}</span></div>
        <div class="bus-info-row"><i class="fas fa-route"></i><span>${escapeHtml(b.route)}</span></div>
        <div class="bus-info-row"><i class="fas fa-location-dot"></i><span>${escapeHtml(b.location)}</span></div>
        <div class="bus-info-row"><i class="fas fa-phone"></i><span>${escapeHtml(b.contact)}</span></div>
        <div style="margin-top:.4rem">
          <div style="display:flex;justify-content:space-between;font-size:.75rem;color:var(--clr-muted);margin-bottom:.3rem">
            <span>Occupancy <em style="color:var(--clr-text)">(${occLabel(pct)})</em></span>
            <span>${b.occupied}/${b.capacity} — ${pct}%</span>
          </div>
          <div class="occupancy-bar"><div class="occupancy-fill ${occClass(pct)}" style="width:${pct}%"></div></div>
        </div>
      </div>
      <div class="bus-card-footer">
        <span class="eta-tag">ETA: <strong>${b.eta} min</strong></span>
        <button class="btn btn-ghost btn-sm" onclick="switchView('tracking');setTimeout(()=>highlightTrackingItem('${b.id}'),400)">
          <i class="fas fa-map-location-dot"></i> Track
        </button>
      </div>
    </div>`;
  }).join('');
}

/* ─── Quick Search ─── */
function initQuickSearch() {
  const btn = document.getElementById('qsSearch');
  const fromIn = document.getElementById('qsFrom');
  const toIn   = document.getElementById('qsTo');
  if (!btn) return;

  // Swap button
  document.querySelector('.swap-icon')?.addEventListener('click', () => {
    const tmp = fromIn.value; fromIn.value = toIn.value; toIn.value = tmp;
  });

  btn.addEventListener('click', runQuickSearch);
  [fromIn, toIn].forEach(el => el?.addEventListener('keydown', e => { if (e.key === 'Enter') runQuickSearch(); }));
}

function runQuickSearch() {
  const from    = document.getElementById('qsFrom')?.value.trim().toLowerCase();
  const to      = document.getElementById('qsTo')?.value.trim().toLowerCase();
  const results = document.getElementById('qsResults');
  if (!results) return;
  if (!from && !to) { toast('Enter a starting point or destination', 'warning'); return; }
  const routes = getData('routes', SEED_ROUTES);
  const found  = routes.filter(r =>
    (!from || r.from.toLowerCase().includes(from) || r.stops.some(s => s.toLowerCase().includes(from))) &&
    (!to   || r.to.toLowerCase().includes(to)     || r.stops.some(s => s.toLowerCase().includes(to)))
  );
  results.innerHTML = found.length
    ? found.map(r => `
        <div class="qs-result-item">
          <div>
            <strong style="color:var(--clr-accent2)">${r.name}</strong>
            <span style="color:var(--clr-muted);margin:0 .4rem">|</span>
            <span style="font-size:.88rem">${r.from} → ${r.to}</span>
            <div style="font-size:.75rem;color:var(--clr-muted);margin-top:.2rem">
              ${r.stops.length} stops · ${r.duration} min · ₹${r.fare}
            </div>
          </div>
          <button class="btn btn-primary btn-sm" onclick="switchView('tracking')">
            <i class="fas fa-location-dot"></i> Track
          </button>
        </div>`).join('')
    : `<p style="color:var(--clr-muted);font-size:.9rem;padding:.5rem 0">
         <i class="fas fa-circle-info"></i> No routes found. Try different cities.</p>`;
}

/* ═══════════════════════════════════════════
   5.  LIVE TRACKING & SVG MAP
═══════════════════════════════════════════ */
function initTrackingView() {
  buildMapSVG();
  renderTrackingList();
  startMapAnimation();

  document.getElementById('trackSearch')?.addEventListener('input', function () {
    renderTrackingList(this.value.toLowerCase());
  });
  document.getElementById('zoomIn')?.addEventListener('click',  () => { mapScale = Math.min(2.2, +(mapScale + 0.15).toFixed(2)); applyMapScale(); });
  document.getElementById('zoomOut')?.addEventListener('click', () => { mapScale = Math.max(0.5, +(mapScale - 0.15).toFixed(2)); applyMapScale(); });
  document.getElementById('centerMap')?.addEventListener('click', () => { mapScale = 1; applyMapScale(); toast('Map centered', 'info'); });
}
function applyMapScale() {
  const c = document.getElementById('mapCanvas');
  if (c) c.style.transform = `scale(${mapScale})`;
}

function buildMapSVG() {
  const canvas = document.getElementById('mapCanvas');
  if (!canvas) return;
  const buses = getData('buses', SEED_BUSES);

  canvas.innerHTML = `
  <svg id="mapSVG" viewBox="0 0 720 480" xmlns="http://www.w3.org/2000/svg" width="100%" height="100%" style="display:block">
    <defs>
      <pattern id="mapGrid" width="40" height="40" patternUnits="userSpaceOnUse">
        <path d="M40 0L0 0 0 40" fill="none" stroke="rgba(59,130,246,0.06)" stroke-width="1"/>
      </pattern>
      <filter id="glow" x="-50%" y="-50%" width="200%" height="200%">
        <feGaussianBlur stdDeviation="4" result="blur"/>
        <feMerge><feMergeNode in="blur"/><feMergeNode in="SourceGraphic"/></feMerge>
      </filter>
      <marker id="arrowBlue" markerWidth="6" markerHeight="6" refX="3" refY="3" orient="auto">
        <path d="M0,0 L6,3 L0,6 Z" fill="rgba(59,130,246,.5)"/>
      </marker>
    </defs>

    <!-- Background -->
    <rect width="720" height="480" fill="url(#mapGrid)"/>

    <!-- Main Roads -->
    <line x1="0" y1="240" x2="720" y2="240" class="map-road map-road-main"/>
    <line x1="360" y1="0" x2="360" y2="480" class="map-road map-road-main"/>
    <!-- Secondary roads -->
    <line x1="0"   y1="120" x2="720" y2="120" class="map-road"/>
    <line x1="0"   y1="360" x2="720" y2="360" class="map-road"/>
    <line x1="180" y1="0"   x2="180" y2="480" class="map-road"/>
    <line x1="540" y1="0"   x2="540" y2="480" class="map-road"/>
    <!-- Diagonal routes -->
    <line x1="0"   y1="0"   x2="360" y2="480" class="map-road"/>
    <line x1="360" y1="0"   x2="720" y2="480" class="map-road"/>
    <line x1="0"   y1="480" x2="300" y2="80"  class="map-road"/>

    <!-- Stop nodes -->
    ${[
      [180,120,'Ambala'],[360,120,'Zirakpur'],[540,120,'Chandigarh'],
      [180,240,'Panipat'],[360,240,'Sonipat'],[540,240,'Delhi'],
      [180,360,'Ludhiana'],[360,360,'Jalandhar'],[540,360,'Amritsar'],
      [90,200,'Patiala'],[630,300,'Roorkee'],
    ].map(([cx,cy,label]) => `
      <circle cx="${cx}" cy="${cy}" r="7" class="map-stop" filter="url(#glow)"/>
      <text x="${cx+10}" y="${cy-8}" fill="rgba(6,182,212,.75)" font-size="9" font-family="DM Sans,sans-serif">${label}</text>
    `).join('')}

    <!-- Bus markers -->
    ${Object.keys(busState).map(id => {
      const s   = busState[id];
      const bus = buses.find(b => b.id === id) || {};
      const isDelayed = bus.status === 'delayed';
      return `
      <g class="map-bus-icon" id="bus-${id}" transform="translate(${s.x},${s.y})"
         data-id="${id}" style="cursor:pointer" filter="url(#glow)">
        <circle r="16" class="map-bus-circle ${isDelayed ? 'delayed' : ''}" opacity=".9"/>
        <text class="map-bus-text" x="0" y="0">${id.slice(0,4)}</text>
        <circle r="20" fill="none" stroke="${isDelayed ? 'var(--clr-amber)' : 'var(--clr-green)'}" stroke-width="1.5" opacity=".4">
          <animate attributeName="r" values="16;24;16" dur="2s" repeatCount="indefinite"/>
          <animate attributeName="opacity" values=".4;0;.4" dur="2s" repeatCount="indefinite"/>
        </circle>
      </g>`;
    }).join('')}
  </svg>`;

  // Bus icon click → highlight list item
  document.querySelectorAll('.map-bus-icon').forEach(el => {
    el.addEventListener('click', () => {
      const id = el.getAttribute('data-id');
      highlightTrackingItem(id);
      const bus = getData('buses', SEED_BUSES).find(b => b.id === id);
      if (bus) toast(`${bus.id} — ${bus.route} — ETA: ${bus.eta} min`, 'info');
    });
  });
}

function startMapAnimation() {
  if (mapAnimId) cancelAnimationFrame(mapAnimId);
  const W = 720, H = 480;
  function frame() {
    Object.entries(busState).forEach(([id, s]) => {
      s.x += s.dx; s.y += s.dy;
      if (s.x < 16 || s.x > W - 16) { s.dx *= -1; s.x = Math.max(16, Math.min(W - 16, s.x)); }
      if (s.y < 16 || s.y > H - 16) { s.dy *= -1; s.y = Math.max(16, Math.min(H - 16, s.y)); }
      document.getElementById(`bus-${id}`)?.setAttribute('transform', `translate(${s.x.toFixed(1)},${s.y.toFixed(1)})`);
    });
    mapAnimId = requestAnimationFrame(frame);
  }
  mapAnimId = requestAnimationFrame(frame);
}

// Stop animation when view not visible (perf)
document.addEventListener('visibilitychange', () => {
  if (document.hidden) { cancelAnimationFrame(mapAnimId); }
  else if (document.getElementById('view-tracking')?.classList.contains('active')) startMapAnimation();
});

function renderTrackingList(filter = '') {
  const list  = document.getElementById('trackingList');
  if (!list) return;
  const buses = getData('buses', SEED_BUSES);
  const shown = filter
    ? buses.filter(b => b.id.toLowerCase().includes(filter) || b.route.toLowerCase().includes(filter) || b.location.toLowerCase().includes(filter) || b.driver.toLowerCase().includes(filter))
    : buses;

  list.innerHTML = shown.map(b => `
    <div class="tracking-item" id="ti-${b.id}" data-id="${b.id}">
      <div class="tracking-item-top">
        <span class="t-bus-num">${b.id}</span>
        ${statusBadge(b.status)}
      </div>
      <span class="t-route">${b.route} · <em style="color:var(--clr-muted)">${b.driver}</em></span>
      <span class="t-location"><i class="fas fa-location-dot"></i>${b.location}</span>
      <div style="display:flex;justify-content:space-between;font-size:.78rem;margin-top:.2rem">
        <span style="color:var(--clr-muted)">ETA: <strong style="color:var(--clr-green)">${b.eta} min</strong></span>
        <span style="color:var(--clr-muted)">${b.occupied}/${b.capacity} seated</span>
      </div>
    </div>`).join('') ||
    `<p style="padding:1.2rem;color:var(--clr-muted);font-size:.88rem;text-align:center">No buses match.</p>`;

  list.querySelectorAll('.tracking-item').forEach(el => {
    el.addEventListener('click', () => highlightTrackingItem(el.getAttribute('data-id')));
  });
}

function highlightTrackingItem(id) {
  document.querySelectorAll('.tracking-item').forEach(el => el.classList.remove('selected'));
  const item = document.getElementById(`ti-${id}`);
  if (item) { item.classList.add('selected'); item.scrollIntoView({ block:'nearest', behavior:'smooth' }); }

  // Pulse marker
  const marker = document.getElementById(`bus-${id}`);
  if (marker) {
    marker.style.filter = 'drop-shadow(0 0 20px gold) brightness(1.3)';
    setTimeout(() => marker.style.filter = '', 2000);
  }
}

/* ═══════════════════════════════════════════
   6.  ROUTES MANAGEMENT
═══════════════════════════════════════════ */
let editRouteId = null;

function renderRoutesTable() {
  const tbody  = document.getElementById('routesTableBody');
  if (!tbody) return;
  const routes = getData('routes', SEED_ROUTES);
  tbody.innerHTML = routes.map((r, i) => `
    <tr>
      <td>${i + 1}</td>
      <td><strong style="color:var(--clr-accent2)">${r.name}</strong></td>
      <td>${r.from} <span style="color:var(--clr-accent)">→</span> ${r.to}</td>
      <td>${r.distance} km</td>
      <td>${r.duration} min</td>
      <td>₹${r.fare}</td>
      <td style="font-size:.8rem;color:var(--clr-muted);max-width:180px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${r.stops.join(' · ')}</td>
      <td style="white-space:nowrap">
        <button class="action-btn edit"   onclick="editRoute(${r.id})"   title="Edit route"><i class="fas fa-pen-to-square"></i></button>
        <button class="action-btn delete" onclick="deleteRoute(${r.id})" title="Delete route"><i class="fas fa-trash-can"></i></button>
      </td>
    </tr>`).join('') ||
    `<tr><td colspan="8" class="empty-cell"><i class="fas fa-route" style="display:block;font-size:2rem;opacity:.3;margin-bottom:.5rem"></i>No routes yet. Add one above.</td></tr>`;

  populateRouteDropdowns();
}

function populateRouteDropdowns() {
  const routes = getData('routes', SEED_ROUTES);
  ['bfRoute','schedRouteFilter'].forEach(id => {
    const sel = document.getElementById(id);
    if (!sel) return;
    const hasAll = id === 'schedRouteFilter';
    sel.innerHTML = (hasAll ? '<option value="">All Routes</option>' : '<option value="">Select route</option>') +
      routes.map(r => `<option value="${r.name}">${r.name} — ${r.from} → ${r.to}</option>`).join('');
  });
}

function initRoutesForm() {
  document.getElementById('addRouteBtn')?.addEventListener('click', () => openRouteForm());
  document.getElementById('cancelRoute')?.addEventListener('click', () => {
    document.getElementById('routeFormCard').style.display = 'none';
    editRouteId = null;
  });
  document.getElementById('saveRoute')?.addEventListener('click', saveRoute);
}

function openRouteForm(route = null) {
  editRouteId = route?.id ?? null;
  document.getElementById('routeFormTitle').textContent = route ? 'Edit Route' : 'Add New Route';
  ['rfName','rfFrom','rfTo','rfDist','rfDur','rfFare'].forEach(id => {
    const map = { rfName:'name', rfFrom:'from', rfTo:'to', rfDist:'distance', rfDur:'duration', rfFare:'fare' };
    document.getElementById(id).value = route?.[map[id]] ?? '';
  });
  document.getElementById('rfStops').value = route?.stops.join(', ') ?? '';
  const card = document.getElementById('routeFormCard');
  card.style.display = 'block';
  setTimeout(() => card.scrollIntoView({ behavior:'smooth', block:'nearest' }), 50);
}

function saveRoute() {
  const vals = {
    name:     document.getElementById('rfName').value.trim(),
    from:     document.getElementById('rfFrom').value.trim(),
    to:       document.getElementById('rfTo').value.trim(),
    distance: +document.getElementById('rfDist').value,
    duration: +document.getElementById('rfDur').value,
    fare:     +document.getElementById('rfFare').value,
    stops:    document.getElementById('rfStops').value.split(',').map(s => s.trim()).filter(Boolean),
  };
  if (!vals.name || !vals.from || !vals.to || !vals.distance || !vals.duration || !vals.fare) {
    toast('Please fill all required fields', 'error'); return;
  }
  const routes = getData('routes', SEED_ROUTES);
  if (editRouteId) {
    const i = routes.findIndex(r => r.id === editRouteId);
    if (i > -1) routes[i] = { ...routes[i], ...vals };
    toast('Route updated successfully!', 'success');
  } else {
    routes.push({ id: Date.now(), ...vals });
    toast('New route added!', 'success');
  }
  saveData('routes', routes);
  document.getElementById('routeFormCard').style.display = 'none';
  editRouteId = null;
  renderRoutesTable();
}

function editRoute(id) {
  const routes = getData('routes', SEED_ROUTES);
  openRouteForm(routes.find(r => r.id === id) || null);
}

function deleteRoute(id) {
  if (!confirm('Delete this route? This cannot be undone.')) return;
  const routes = getData('routes', SEED_ROUTES).filter(r => r.id !== id);
  saveData('routes', routes);
  renderRoutesTable();
  toast('Route deleted.', 'warning');
}

/* ═══════════════════════════════════════════
   7.  SCHEDULE
═══════════════════════════════════════════ */
function initScheduleView() {
  const dateIn = document.getElementById('schedDate');
  if (dateIn) dateIn.value = new Date().toISOString().split('T')[0];
  populateRouteDropdowns();
  document.getElementById('schedFilter')?.addEventListener('click', () => {
    const route = document.getElementById('schedRouteFilter')?.value || '';
    renderScheduleTable(route);
    toast('Schedule filtered', 'info');
  });
}

function renderScheduleTable(routeFilter = '') {
  const tbody = document.getElementById('schedTableBody');
  if (!tbody) return;
  const buses = getData('buses', SEED_BUSES);
  const busMap = {};
  buses.forEach(b => { busMap[b.id] = b; });
  const data = routeFilter ? SEED_SCHEDULE.filter(s => s.route === routeFilter) : SEED_SCHEDULE;

  tbody.innerHTML = data.map(s => {
    const bus = busMap[s.bus] || {};
    const occ = bus.occupied != null ? Math.round((bus.occupied / bus.capacity) * 100) : 0;
    const occColor = occ > 80 ? 'var(--clr-red)' : occ > 50 ? 'var(--clr-amber)' : 'var(--clr-green)';
    return `
    <tr>
      <td><strong style="color:var(--clr-accent2)">${s.bus}</strong></td>
      <td>${s.route}</td>
      <td>${s.driver}</td>
      <td><i class="fas fa-arrow-right-from-bracket" style="color:var(--clr-green);margin-right:.3rem;font-size:.8rem"></i>${s.dep}</td>
      <td><i class="fas fa-arrow-right-to-bracket" style="color:var(--clr-accent);margin-right:.3rem;font-size:.8rem"></i>${s.arr}</td>
      <td>
        <div style="display:flex;align-items:center;gap:.5rem;min-width:80px">
          <div style="flex:1;height:5px;background:var(--clr-border);border-radius:4px;overflow:hidden">
            <div style="width:${occ}%;height:100%;background:${occColor};border-radius:4px;transition:width .5s"></div>
          </div>
          <span style="font-size:.75rem;color:var(--clr-muted)">${occ}%</span>
        </div>
      </td>
      <td>${statusBadge(s.status)}</td>
    </tr>`;
  }).join('') ||
  `<tr><td colspan="7" class="empty-cell">No schedules found for this filter.</td></tr>`;
}

/* ═══════════════════════════════════════════
   8.  ADMIN
═══════════════════════════════════════════ */
function initAdmin() {
  // Tabs
  document.querySelectorAll('.admin-tab').forEach(tab => {
    tab.addEventListener('click', () => {
      const key = tab.getAttribute('data-atab');
      document.querySelectorAll('.admin-tab').forEach(t => t.classList.remove('active'));
      document.querySelectorAll('.admin-tab-content').forEach(c => c.classList.remove('active'));
      tab.classList.add('active');
      document.getElementById(`atab-${key}`)?.classList.add('active');
    });
  });
  populateRouteDropdowns();
  renderBusTable();
  renderUsersTable();
  renderAnalytics();
  initBusForm();
}

/* ── Bus management ── */
let editBusId = null;
function renderBusTable() {
  const tbody = document.getElementById('busTableBody');
  if (!tbody) return;
  const buses = getData('buses', SEED_BUSES);
  tbody.innerHTML = buses.map(b => `
    <tr>
      <td><strong style="color:var(--clr-accent2)">${b.id}</strong></td>
      <td>${escapeHtml(b.driver)}</td>
      <td>${escapeHtml(b.route)}</td>
      <td>${b.capacity} seats</td>
      <td>${escapeHtml(b.contact)}</td>
      <td>${statusBadge(b.status)}</td>
      <td style="white-space:nowrap">
        <button class="action-btn edit"   onclick="adminEditBus('${b.id}')"   title="Edit"><i class="fas fa-pen-to-square"></i></button>
        <button class="action-btn delete" onclick="adminDeleteBus('${b.id}')" title="Delete"><i class="fas fa-trash-can"></i></button>
      </td>
    </tr>`).join('') ||
  `<tr><td colspan="7" class="empty-cell">No buses registered yet.</td></tr>`;
}

function initBusForm() {
  document.getElementById('addBusBtn')?.addEventListener('click',  () => openBusForm());
  document.getElementById('cancelBus')?.addEventListener('click',  () => {
    document.getElementById('busFormCard').style.display = 'none'; editBusId = null;
  });
  document.getElementById('saveBus')?.addEventListener('click', saveBus);
}

function openBusForm(bus = null) {
  editBusId = bus?.id ?? null;
  document.getElementById('bfNum').value     = bus?.id        ?? '';
  document.getElementById('bfDriver').value  = bus?.driver    ?? '';
  document.getElementById('bfRoute').value   = bus?.route     ?? '';
  document.getElementById('bfCap').value     = bus?.capacity  ?? '';
  document.getElementById('bfContact').value = bus?.contact   ?? '';
  document.getElementById('bfStatus').value  = bus?.status === 'on-time' ? 'Active' : bus?.status === 'delayed' ? 'Inactive' : 'Maintenance';
  const card = document.getElementById('busFormCard');
  card.style.display = 'block';
  setTimeout(() => card.scrollIntoView({ behavior:'smooth', block:'nearest' }), 50);
}

function saveBus() {
  const num     = document.getElementById('bfNum').value.trim().toUpperCase();
  const driver  = document.getElementById('bfDriver').value.trim();
  const route   = document.getElementById('bfRoute').value;
  const cap     = +document.getElementById('bfCap').value;
  const contact = document.getElementById('bfContact').value.trim();
  const statusRaw = document.getElementById('bfStatus').value;
  const status  = statusRaw === 'Active' ? 'on-time' : statusRaw === 'Inactive' ? 'delayed' : 'arrived';

  if (!num || !driver || !route || !cap) { toast('Please fill Bus No., Driver, Route & Capacity', 'error'); return; }

  const buses = getData('buses', SEED_BUSES);
  if (editBusId) {
    const i = buses.findIndex(b => b.id === editBusId);
    if (i > -1) buses[i] = { ...buses[i], id:num, driver, route, capacity:cap, contact, status };
    toast('Bus updated!', 'success');
  } else {
    if (buses.find(b => b.id === num)) { toast('Bus ID already exists', 'error'); return; }
    buses.push({ id:num, driver, route, capacity:cap, occupied:0, contact, status, location:'Depot', eta:0 });
    toast('Bus added to fleet!', 'success');
  }
  saveData('buses', buses);
  document.getElementById('busFormCard').style.display = 'none';
  editBusId = null;
  renderBusTable();
  renderBusCards();
  renderDonutChart(); // refresh analytics
}

function adminEditBus(id) {
  const buses = getData('buses', SEED_BUSES);
  openBusForm(buses.find(b => b.id === id) || null);
}
function adminDeleteBus(id) {
  if (!confirm(`Delete bus ${id}? This cannot be undone.`)) return;
  saveData('buses', getData('buses', SEED_BUSES).filter(b => b.id !== id));
  renderBusTable(); renderBusCards(); renderDonutChart();
  toast('Bus removed from fleet.', 'warning');
}

/* ── Users management ── */
function renderUsersTable() {
  const tbody = document.getElementById('usersTableBody');
  if (!tbody) return;
  const users = getData('users', SEED_USERS);
  tbody.innerHTML = users.map(u => {
    const initials = u.name.split(' ').map(n => n[0]).join('').slice(0, 2);
    return `
    <tr>
      <td><div style="display:flex;align-items:center;gap:.7rem">
        <div class="user-avatar" style="width:34px;height:34px;border-radius:50%;background:var(--gradient);color:#fff;display:flex;align-items:center;justify-content:center;font-size:.75rem;font-weight:700;flex-shrink:0">${initials}</div>
        <strong>${escapeHtml(u.name)}</strong>
      </div></td>
      <td style="color:var(--clr-muted)">${escapeHtml(u.email)}</td>
      <td><span class="pill ${u.role === 'Admin' ? '' : 'green'}" style="font-size:.72rem">${u.role}</span></td>
      <td style="color:var(--clr-muted)">${u.joined}</td>
      <td>
        <button class="action-btn delete" onclick="deleteUser('${escapeHtml(u.email)}')" title="Remove user"><i class="fas fa-trash-can"></i></button>
      </td>
    </tr>`;
  }).join('') ||
  `<tr><td colspan="5" class="empty-cell">No users found.</td></tr>`;
}

function deleteUser(email) {
  if (!confirm(`Remove user ${email}?`)) return;
  saveData('users', getData('users', SEED_USERS).filter(u => u.email !== email));
  renderUsersTable();
  toast('User removed.', 'warning');
}

/* ── Analytics ── */
function renderAnalytics() { renderDonutChart(); renderBarChart(); }

function renderDonutChart() {
  const container = document.getElementById('donutChart');
  if (!container) return;
  const buses   = getData('buses', SEED_BUSES);
  const onTime  = buses.filter(b => b.status === 'on-time').length;
  const delayed = buses.filter(b => b.status === 'delayed').length;
  const arrived = buses.filter(b => b.status === 'arrived').length;
  const total   = buses.length || 1;
  const R = 60, cx = 75, cy = 75, sw = 22;
  const circ = 2 * Math.PI * R;

  function arc(count, offsetDash, color) {
    const dash = (count / total) * circ;
    return `<circle cx="${cx}" cy="${cy}" r="${R}"
      fill="none" stroke="${color}" stroke-width="${sw}"
      stroke-dasharray="${dash.toFixed(2)} ${circ.toFixed(2)}"
      stroke-dashoffset="${(-offsetDash).toFixed(2)}"
      transform="rotate(-90 ${cx} ${cy})"
      style="transition:stroke-dasharray .7s ease"/>`;
  }
  const o1 = 0;
  const o2 = (onTime  / total) * circ;
  const o3 = o2 + (delayed / total) * circ;

  container.innerHTML = `
    <svg class="donut-svg" viewBox="0 0 150 150">
      <circle cx="${cx}" cy="${cy}" r="${R}" fill="none" stroke="var(--clr-border)" stroke-width="${sw}"/>
      ${arc(onTime, o1, 'var(--clr-green)')}
      ${arc(delayed,o2, 'var(--clr-amber)')}
      ${arc(arrived,o3,'var(--clr-accent)')}
      <text x="${cx}" y="${cy-9}"  text-anchor="middle" fill="var(--clr-text)"  font-size="20" font-weight="800" font-family="Syne,sans-serif">${total}</text>
      <text x="${cx}" y="${cy+9}" text-anchor="middle" fill="var(--clr-muted)" font-size="8.5" font-family="DM Sans,sans-serif">Total Buses</text>
    </svg>
    <div class="donut-legend">
      <div class="donut-legend-item"><span><span class="donut-legend-dot" style="background:var(--clr-green)"></span>On Time</span><strong>${onTime} (${Math.round(onTime/total*100)}%)</strong></div>
      <div class="donut-legend-item"><span><span class="donut-legend-dot" style="background:var(--clr-amber)"></span>Delayed</span><strong>${delayed} (${Math.round(delayed/total*100)}%)</strong></div>
      <div class="donut-legend-item"><span><span class="donut-legend-dot" style="background:var(--clr-accent)"></span>Arrived</span><strong>${arrived} (${Math.round(arrived/total*100)}%)</strong></div>
    </div>`;
}

function renderBarChart() {
  const container = document.getElementById('barChart');
  if (!container) return;
  const days   = ['Mon','Tue','Wed','Thu','Fri','Sat','Sun'];
  const values = [1820, 2140, 1950, 2310, 2640, 1380, 980];
  const maxVal = Math.max(...values);

  container.innerHTML = days.map((d, i) => {
    const pct = Math.round((values[i] / maxVal) * 100);
    const isToday = new Date().getDay() - 1 === i; // Mon=0
    return `
    <div class="bar-col">
      <div class="bar-fill ${isToday ? '' : ''}"
           style="height:${pct}%;${isToday ? 'opacity:1;box-shadow:0 0 15px rgba(59,130,246,.4)' : 'opacity:.7'}"
           data-val="${values[i].toLocaleString()} riders" title="${values[i].toLocaleString()} riders"></div>
      <span class="bar-label" style="${isToday ? 'color:var(--clr-accent2);font-weight:700' : ''}">${d}</span>
    </div>`;
  }).join('');

  // Animate bars in
  setTimeout(() => {
    container.querySelectorAll('.bar-fill').forEach((el, i) => {
      const h = el.style.height;
      el.style.height = '0';
      setTimeout(() => { el.style.transition = 'height .6s ease'; el.style.height = h; }, i * 80);
    });
  }, 100);
}

/* ═══════════════════════════════════════════
   9.  FAVOURITES
═══════════════════════════════════════════ */
function renderFavorites() {
  const grid  = document.getElementById('favList');
  const empty = document.getElementById('favEmpty');
  if (!grid) return;
  const favIds = getData('favs', []);
  const routes = getData('routes', SEED_ROUTES).filter(r => favIds.includes(r.id));

  if (!routes.length) {
    grid.innerHTML = '';
    if (empty) empty.style.display = 'block';
    return;
  }
  if (empty) empty.style.display = 'none';

  grid.innerHTML = routes.map(r => `
    <div class="route-card">
      <div class="route-card-header">
        <span class="route-number">${r.name}</span>
        <button class="fav-btn active" data-id="${r.id}" title="Remove from favourites">
          <i class="fas fa-star"></i>
        </button>
      </div>
      <div class="route-path" style="display:flex;align-items:center;gap:.5rem">
        <i class="fas fa-circle-dot" style="color:var(--clr-green);font-size:.6rem"></i>
        <span>${r.from}</span>
        <span style="flex:1;border-top:1.5px dashed var(--clr-border);margin:0 .3rem"></span>
        <i class="fas fa-location-dot" style="color:var(--clr-red);font-size:.8rem"></i>
        <span>${r.to}</span>
      </div>
      <div class="route-meta">
        <span><i class="fas fa-road"></i>${r.distance} km</span>
        <span><i class="fas fa-clock"></i>${r.duration} min</span>
        <span><i class="fas fa-indian-rupee-sign"></i>${r.fare}</span>
      </div>
      <div style="font-size:.76rem;color:var(--clr-muted)">${r.stops.length} stops: ${r.stops.join(' → ')}</div>
      <div style="display:flex;gap:.5rem;margin-top:.4rem">
        <button class="btn btn-ghost btn-sm" onclick="switchView('tracking')"><i class="fas fa-location-dot"></i> Track</button>
        <button class="btn btn-ghost btn-sm" onclick="switchView('schedule')"><i class="fas fa-calendar-days"></i> Schedule</button>
      </div>
    </div>`).join('');

  grid.querySelectorAll('.fav-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      const id  = +btn.getAttribute('data-id');
      const favs = getData('favs', []).filter(f => f !== id);
      saveData('favs', favs);
      renderFavorites();
      toast('Removed from favourites', 'info');
    });
  });
}

/* ═══════════════════════════════════════════
   10. NOTIFICATIONS
═══════════════════════════════════════════ */
const SEED_NOTIFS = [
  { icon:'fa-bus',                   text:'Bus HR01AB1234 is 3 minutes away from Zirakpur.', time:'Just now' },
  { icon:'fa-triangle-exclamation',  text:'Route 7B delayed ~15 min due to NH-44 traffic.', time:'5 min ago' },
  { icon:'fa-circle-check',          text:'Bus PB06KL2345 arrived at Chandigarh ISBT.',      time:'12 min ago' },
];
const LIVE_NOTIFS = [
  { icon:'fa-bus',           text:'Bus PB04GH3456 arriving at Jalandhar in 2 minutes.',   time:'Just now' },
  { icon:'fa-circle-info',   text:'Route 3C — light congestion near Morinda.',            time:'Just now' },
  { icon:'fa-circle-check',  text:'Bus HR03EF9012 departed Ropar — on schedule.',         time:'Just now' },
  { icon:'fa-triangle-exclamation', text:'Bus HR05IJ7890 delayed by 10 min on Route 9E.', time:'Just now' },
];
let liveNotifIdx = 0;

function initNotifications() {
  const btn   = document.getElementById('notifBtn');
  const panel = document.getElementById('notifPanel');
  const badge = document.querySelector('.notif-badge');

  function renderNotifs() {
    const list   = document.getElementById('notifList');
    const notifs = getData('notifs', SEED_NOTIFS);
    if (list) list.innerHTML = notifs.length
      ? notifs.map(n => `
          <div class="notif-item">
            <i class="fas ${n.icon}"></i>
            <div><p>${n.text}</p><span>${n.time}</span></div>
          </div>`).join('')
      : '<p style="padding:1.2rem;text-align:center;color:var(--clr-muted);font-size:.88rem">No notifications.</p>';
    if (badge) badge.textContent = notifs.length;
  }
  renderNotifs();

  btn?.addEventListener('click', e => { e.stopPropagation(); panel?.classList.toggle('open'); });
  document.addEventListener('click', e => { if (!panel?.contains(e.target) && e.target !== btn) panel?.classList.remove('open'); });

  document.getElementById('clearNotif')?.addEventListener('click', () => {
    saveData('notifs', []);
    renderNotifs();
    panel?.classList.remove('open');
    toast('All notifications cleared', 'info');
  });

  // Push live notifications every 30s
  setInterval(() => {
    const notifs = getData('notifs', SEED_NOTIFS);
    notifs.unshift(LIVE_NOTIFS[liveNotifIdx % LIVE_NOTIFS.length]);
    if (notifs.length > 10) notifs.pop();
    saveData('notifs', notifs);
    renderNotifs();
    liveNotifIdx++;
  }, 30000);
}

/* ═══════════════════════════════════════════
   11. GLOBAL SEARCH (topbar)
═══════════════════════════════════════════ */
function initGlobalSearch() {
  const input = document.getElementById('globalSearch');
  if (!input) return;
  input.addEventListener('keydown', e => {
    if (e.key !== 'Enter') return;
    const q = input.value.trim().toLowerCase();
    if (!q) return;
    const buses  = getData('buses',  SEED_BUSES);
    const routes = getData('routes', SEED_ROUTES);
    const busHit   = buses.find(b  => b.id.toLowerCase().includes(q) || b.driver.toLowerCase().includes(q) || b.route.toLowerCase().includes(q));
    const routeHit = routes.find(r => r.name.toLowerCase().includes(q) || r.from.toLowerCase().includes(q) || r.to.toLowerCase().includes(q));
    if (busHit) {
      switchView('tracking');
      setTimeout(() => { renderTrackingList(q); highlightTrackingItem(busHit.id); }, 300);
      toast(`Found bus: ${busHit.id}`, 'success');
    } else if (routeHit) {
      switchView('routes');
      toast(`Found route: ${routeHit.name}`, 'success');
    } else {
      toast('Nothing found — try a bus ID, driver name or city', 'warning');
    }
    input.value = '';
  });
}

/* ═══════════════════════════════════════════
   12. REAL-TIME BUS SIMULATION (10s tick)
═══════════════════════════════════════════ */
function simulateBusTick() {
  const buses = getData('buses', SEED_BUSES);
  buses.forEach(b => {
    // ETA drift
    b.eta = Math.max(1, Math.min(60, (b.eta || 5) + Math.floor(Math.random() * 5) - 2));
    // Location drift
    if (Math.random() < 0.35) b.location = LIVE_LOCATIONS[Math.floor(Math.random() * LIVE_LOCATIONS.length)];
    // Occupancy drift
    b.occupied = Math.max(0, Math.min(b.capacity, (b.occupied || 0) + Math.floor(Math.random() * 4) - 2));
    // Occasionally flip status
    if (Math.random() < 0.05) b.status = b.status === 'on-time' ? 'delayed' : 'on-time';
  });
  saveData('buses', buses);
}

function startRealtimeSimulation() {
  setInterval(() => {
    simulateBusTick();
    if (document.getElementById('view-overview')?.classList.contains('active'))  renderBusCards();
    if (document.getElementById('view-tracking')?.classList.contains('active'))  {
      const f = document.getElementById('trackSearch')?.value.toLowerCase() || '';
      renderTrackingList(f);
    }
  }, 10000);
}

/* ═══════════════════════════════════════════
   13. WEATHER WIDGET
═══════════════════════════════════════════ */
function initWeather() {
  const widget = document.getElementById('weatherWidget');
  if (!widget) return;
  const conditions = [
    { icon:'fa-sun',        label:'33°C Sunny',   color:'var(--clr-amber)' },
    { icon:'fa-cloud',      label:'28°C Cloudy',  color:'var(--clr-muted)' },
    { icon:'fa-cloud-rain', label:'24°C Rainy',   color:'var(--clr-accent2)' },
    { icon:'fa-smog',       label:'31°C Hazy',    color:'var(--clr-muted)' },
    { icon:'fa-wind',       label:'27°C Breezy',  color:'var(--clr-accent)' },
  ];
  // Pick based on time of day for realism
  const h = new Date().getHours();
  const pick = conditions[h % conditions.length];
  widget.innerHTML = `<i class="fas ${pick.icon}" style="color:${pick.color}"></i> Ambala · ${pick.label}`;
}

/* ═══════════════════════════════════════════
   14. VOICE SEARCH (UI only)
═══════════════════════════════════════════ */
function initVoiceSearch() {
  const btn = document.querySelector('.voice-btn');
  if (!btn) return;
  if (!('webkitSpeechRecognition' in window || 'SpeechRecognition' in window)) {
    btn.title = 'Voice search not supported in this browser';
    return;
  }
  const Rec = window.SpeechRecognition || window.webkitSpeechRecognition;
  const rec = new Rec();
  rec.lang = 'en-IN'; rec.continuous = false;
  rec.onresult = (e) => {
    const text = e.results[0][0].transcript;
    const input = document.getElementById('globalSearch');
    if (input) { input.value = text; input.dispatchEvent(new KeyboardEvent('keydown', { key:'Enter', bubbles:true })); }
    btn.classList.remove('listening');
  };
  rec.onend = () => btn.classList.remove('listening');
  rec.onerror = () => { btn.classList.remove('listening'); toast('Voice search error. Try again.', 'error'); };
  btn.addEventListener('click', () => {
    if (btn.classList.contains('listening')) { rec.stop(); btn.classList.remove('listening'); return; }
    rec.start(); btn.classList.add('listening'); toast('Listening… speak now 🎤', 'info');
  });
}

/* ═══════════════════════════════════════════
   15. BOOT
═══════════════════════════════════════════ */
document.addEventListener('DOMContentLoaded', () => {
  // Re-apply theme from script.js (it may have run first)
  const theme = localStorage.getItem('tmb-theme') || 'dark';
  document.body.setAttribute('data-theme', theme);

  initSidebar();
  initViewSwitcher();
  initOverview();
  initNotifications();
  initGlobalSearch();
  initVoiceSearch();
  initWeather();
  startRealtimeSimulation();

  // Default view
  switchView('overview');
});

// Make certain functions global (called inline from table HTML)
window.switchView      = switchView;
window.editRoute       = editRoute;
window.deleteRoute     = deleteRoute;
window.highlightTrackingItem = highlightTrackingItem;
window.adminEditBus    = adminEditBus;
window.adminDeleteBus  = adminDeleteBus;
window.deleteUser      = deleteUser;
