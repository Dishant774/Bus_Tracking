/* ══════════════════════════════════════════
   TrackMyBus — script.js
   Shared utilities + Landing page + Auth
   ══════════════════════════════════════════ */
'use strict';

/* ─────────────────────────────────────────
   TOAST
───────────────────────────────────────── */
function showToast(msg, type = 'info') {
  const el = document.getElementById('toast');
  if (!el) return;
  const icons = { info: '💬', success: '✅', error: '❌', warning: '⚠️' };
  el.innerHTML = `${icons[type] || '💬'} ${msg}`;
  el.style.borderLeftColor = type === 'success' ? 'var(--clr-green)' :
                              type === 'error'   ? 'var(--clr-red)'   :
                              type === 'warning' ? 'var(--clr-amber)' : 'var(--clr-accent)';
  el.style.borderLeft = '3px solid ' + (
    type === 'success' ? 'var(--clr-green)' :
    type === 'error'   ? 'var(--clr-red)'   :
    type === 'warning' ? 'var(--clr-amber)' : 'var(--clr-accent)'
  );
  el.classList.add('show');
  clearTimeout(el._timer);
  el._timer = setTimeout(() => el.classList.remove('show'), 3500);
}

/* ─────────────────────────────────────────
   LOCAL STORAGE HELPERS
───────────────────────────────────────── */
function getData(key, fallback) {
  try { const raw = localStorage.getItem(`tmb-${key}`); return raw ? JSON.parse(raw) : fallback; }
  catch { return fallback; }
}
function saveData(key, val) {
  try { localStorage.setItem(`tmb-${key}`, JSON.stringify(val)); } catch {}
}

/* ─────────────────────────────────────────
   THEME
───────────────────────────────────────── */
function initTheme() {
  const saved = localStorage.getItem('tmb-theme') || 'dark';
  document.body.setAttribute('data-theme', saved);
  updateThemeIcon(saved);
}
function updateThemeIcon(theme) {
  document.querySelectorAll('#themeToggle, #dashTheme').forEach(btn => {
    if (btn) btn.innerHTML = theme === 'dark'
      ? '<i class="fas fa-moon"></i>'
      : '<i class="fas fa-sun"></i>';
  });
}
function toggleTheme() {
  const next = document.body.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
  document.body.setAttribute('data-theme', next);
  localStorage.setItem('tmb-theme', next);
  updateThemeIcon(next);
}
document.querySelectorAll('#themeToggle, #dashTheme').forEach(btn => {
  if (btn) btn.addEventListener('click', toggleTheme);
});

/* ─────────────────────────────────────────
   NAVBAR
───────────────────────────────────────── */
function initNavbar() {
  const navbar    = document.getElementById('navbar');
  const hamburger = document.getElementById('hamburger');
  const navLinks  = document.getElementById('navLinks');
  if (!navbar) return;

  window.addEventListener('scroll', () => {
    if (window.scrollY > 60) {
      navbar.style.padding = '.55rem 0';
      navbar.classList.add('scrolled');
    } else {
      navbar.style.padding = '1rem 0';
      navbar.classList.remove('scrolled');
    }
  });

  if (hamburger && navLinks) {
    hamburger.addEventListener('click', () => {
      const open = navLinks.classList.toggle('open');
      hamburger.innerHTML = open ? '<i class="fas fa-xmark"></i>' : '<i class="fas fa-bars"></i>';
    });
    navLinks.querySelectorAll('a').forEach(a => {
      a.addEventListener('click', () => {
        navLinks.classList.remove('open');
        hamburger.innerHTML = '<i class="fas fa-bars"></i>';
      });
    });
  }

  // Highlight active nav link on scroll
  const sections = document.querySelectorAll('section[id]');
  window.addEventListener('scroll', () => {
    const pos = window.scrollY + 120;
    sections.forEach(sec => {
      const top = sec.offsetTop, h = sec.offsetHeight;
      const link = document.querySelector(`.nav-links a[href="#${sec.id}"]`);
      if (link) link.style.color = pos >= top && pos < top + h ? 'var(--clr-accent2)' : '';
    });
  }, { passive: true });
}

/* ─────────────────────────────────────────
   SCROLL-TO-TOP
───────────────────────────────────────── */
function initScrollTop() {
  const btn = document.getElementById('scrollTop');
  if (!btn) return;
  window.addEventListener('scroll', () => btn.classList.toggle('show', window.scrollY > 400), { passive: true });
  btn.addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));
}

/* ─────────────────────────────────────────
   REVEAL ON SCROLL
───────────────────────────────────────── */
function initReveal() {
  const obs = new IntersectionObserver((entries) => {
    entries.forEach(e => {
      if (e.isIntersecting) {
        e.target.classList.add('visible');
        obs.unobserve(e.target);
      }
    });
  }, { threshold: 0.1, rootMargin: '0px 0px -40px 0px' });
  document.querySelectorAll('.reveal, .feature-card, .testi-card').forEach(el => obs.observe(el));
}

/* ─────────────────────────────────────────
   ANIMATED COUNTERS (landing hero)
───────────────────────────────────────── */
function initCounters() {
  const obs = new IntersectionObserver((entries) => {
    entries.forEach(e => {
      if (!e.isIntersecting) return;
      const el     = e.target;
      const target = +el.getAttribute('data-target');
      if (!target) return;
      obs.unobserve(el);
      let cur  = 0;
      const step = Math.max(1, Math.floor(target / 70));
      const tick = () => {
        cur = Math.min(cur + step, target);
        el.textContent = cur.toLocaleString('en-IN');
        if (cur < target) requestAnimationFrame(tick);
      };
      tick();
    });
  }, { threshold: 0.5 });
  document.querySelectorAll('.stat-num[data-target]').forEach(el => obs.observe(el));
}

/* ─────────────────────────────────────────
   SEED DATA
───────────────────────────────────────── */
const ROUTES_DATA = [
  { id:1, name:'Route 1A', from:'Ambala',     to:'Chandigarh', distance:48,  duration:75,  fare:40,  stops:['Ambala City','Zirakpur','Chandigarh ISBT'] },
  { id:2, name:'Route 7B', from:'Ambala',     to:'Delhi',      distance:198, duration:210, fare:120, stops:['Ambala','Panipat','Sonipat','Delhi ISBT'] },
  { id:3, name:'Route 3C', from:'Chandigarh', to:'Ludhiana',   distance:96,  duration:120, fare:65,  stops:['Chandigarh','Morinda','Ropar','Ludhiana'] },
  { id:4, name:'Route 5D', from:'Ludhiana',   to:'Amritsar',   distance:76,  duration:90,  fare:55,  stops:['Ludhiana','Phillaur','Jalandhar','Amritsar'] },
  { id:5, name:'Route 9E', from:'Delhi',      to:'Dehradun',   distance:302, duration:330, fare:180, stops:['Delhi','Meerut','Muzaffarnagar','Roorkee','Dehradun'] },
  { id:6, name:'Route 2F', from:'Patiala',    to:'Chandigarh', distance:64,  duration:85,  fare:45,  stops:['Patiala','Rajpura','Chandigarh ISBT'] },
];

const SCHEDULE_DATA = [
  { bus:'HR01AB1234', route:'Route 1A', driver:'Suresh Kumar',   dep:'07:30', arr:'08:45', status:'on-time' },
  { bus:'PB02CD5678', route:'Route 7B', driver:'Amarjit Singh',  dep:'08:00', arr:'11:30', status:'delayed' },
  { bus:'HR03EF9012', route:'Route 3C', driver:'Ramesh Yadav',   dep:'09:15', arr:'11:15', status:'on-time' },
  { bus:'PB04GH3456', route:'Route 5D', driver:'Gurpreet Singh', dep:'10:00', arr:'11:30', status:'on-time' },
  { bus:'HR05IJ7890', route:'Route 9E', driver:'Deepak Verma',   dep:'06:00', arr:'11:30', status:'delayed' },
  { bus:'PB06KL2345', route:'Route 2F', driver:'Harpreet Kaur',  dep:'11:00', arr:'12:25', status:'arrived' },
  { bus:'HR01AB1234', route:'Route 1A', driver:'Suresh Kumar',   dep:'13:00', arr:'14:15', status:'on-time' },
  { bus:'PB02CD5678', route:'Route 7B', driver:'Amarjit Singh',  dep:'14:30', arr:'18:00', status:'on-time' },
];

/* ─────────────────────────────────────────
   LANDING — ROUTES GRID
───────────────────────────────────────── */
function renderLandingRoutes(filter = '') {
  const grid = document.getElementById('routesGrid');
  if (!grid) return;
  const favs   = getData('favs', []);
  const routes = getData('routes', ROUTES_DATA);
  const q      = filter.toLowerCase().trim();
  const list   = q
    ? routes.filter(r => r.name.toLowerCase().includes(q) || r.from.toLowerCase().includes(q) || r.to.toLowerCase().includes(q) || r.stops.some(s => s.toLowerCase().includes(q)))
    : routes;

  if (!list.length) {
    grid.innerHTML = `<p style="color:var(--clr-muted);grid-column:1/-1;text-align:center;padding:3rem">
      <i class="fas fa-magnifying-glass" style="font-size:2rem;display:block;margin-bottom:.8rem;opacity:.4"></i>
      No routes found for "<strong>${filter}</strong>".</p>`;
    return;
  }

  grid.innerHTML = list.map((r, i) => {
    const isFav = favs.includes(r.id);
    return `
    <div class="route-card reveal" style="animation-delay:${i * 50}ms">
      <div class="route-card-header">
        <span class="route-number">${r.name}</span>
        <button class="fav-btn ${isFav ? 'active' : ''}" data-id="${r.id}" title="${isFav ? 'Remove favourite' : 'Add to favourites'}">
          <i class="${isFav ? 'fas' : 'far'} fa-star"></i>
        </button>
      </div>
      <div class="route-path">
        <i class="fas fa-circle-dot" style="color:var(--clr-green);font-size:.65rem"></i>
        <span>${r.from}</span>
        <span class="arrow" style="flex:1;border-top:1.5px dashed var(--clr-border);margin:0 .3rem"></span>
        <i class="fas fa-location-dot" style="color:var(--clr-red);font-size:.8rem"></i>
        <span>${r.to}</span>
      </div>
      <div class="route-meta">
        <span><i class="fas fa-road"></i>${r.distance} km</span>
        <span><i class="fas fa-clock"></i>${r.duration} min</span>
        <span><i class="fas fa-indian-rupee-sign"></i>${r.fare}</span>
      </div>
      <div style="font-size:.78rem;color:var(--clr-muted);display:flex;gap:.4rem;flex-wrap:wrap">
        ${r.stops.map(s => `<span style="background:var(--clr-surface2);padding:.15rem .5rem;border-radius:4px;border:1px solid var(--clr-border)">${s}</span>`).join('')}
      </div>
      <a href="dashboard.html" class="btn btn-ghost btn-sm" style="margin-top:.4rem">
        <i class="fas fa-location-dot"></i> Track Now
      </a>
    </div>`;
  }).join('');

  // Re-observe for reveal
  grid.querySelectorAll('.reveal').forEach(el => {
    el.style.opacity = '0';
    el.style.transform = 'translateY(20px)';
    setTimeout(() => { el.style.opacity = '1'; el.style.transform = 'translateY(0)'; el.style.transition = 'all .5s ease'; }, 30);
  });

  // Fav buttons
  grid.querySelectorAll('.fav-btn').forEach(btn => {
    btn.addEventListener('click', (e) => {
      e.preventDefault();
      const id  = +btn.getAttribute('data-id');
      let favs  = getData('favs', []);
      if (favs.includes(id)) {
        favs = favs.filter(f => f !== id);
        showToast('Removed from favourites', 'info');
      } else {
        favs.push(id);
        showToast('⭐ Added to favourites!', 'success');
      }
      saveData('favs', favs);
      renderLandingRoutes(filter);
    });
  });
}

/* ─────────────────────────────────────────
   LANDING — SCHEDULE TABLE
───────────────────────────────────────── */
function renderLandingSchedule(statusFilter = 'all') {
  const tbody = document.getElementById('scheduleBody');
  if (!tbody) return;
  const list  = statusFilter === 'all' ? SCHEDULE_DATA : SCHEDULE_DATA.filter(s => s.status === statusFilter);
  if (!list.length) {
    tbody.innerHTML = `<tr><td colspan="6" style="text-align:center;color:var(--clr-muted);padding:2rem">No schedules for this filter.</td></tr>`;
    return;
  }
  tbody.innerHTML = list.map(s => {
    const label = s.status === 'on-time' ? '✓ On Time' : s.status === 'delayed' ? '⏱ Delayed' : '✔ Arrived';
    return `
    <tr>
      <td><strong>${s.bus}</strong></td>
      <td>${s.route}</td>
      <td><i class="fas fa-clock" style="color:var(--clr-accent2);margin-right:.3rem"></i>${s.dep}</td>
      <td>${s.arr}</td>
      <td><span class="status ${s.status}">${label}</span></td>
      <td><a href="dashboard.html" class="btn btn-ghost btn-sm"><i class="fas fa-map-location-dot"></i> Track</a></td>
    </tr>`;
  }).join('');
}

/* ─────────────────────────────────────────
   LANDING — ROUTE SEARCH
───────────────────────────────────────── */
function initRouteSearch() {
  const input   = document.getElementById('routeSearch');
  const searchBtn = input?.parentElement?.querySelector('.btn');
  if (!input) return;
  let debounce;
  input.addEventListener('input', () => {
    clearTimeout(debounce);
    debounce = setTimeout(() => renderLandingRoutes(input.value), 280);
  });
  input.addEventListener('keydown', e => { if (e.key === 'Enter') renderLandingRoutes(input.value); });
  if (searchBtn) searchBtn.addEventListener('click', () => renderLandingRoutes(input.value));
}

/* ─────────────────────────────────────────
   LANDING — SCHEDULE TABS
───────────────────────────────────────── */
function initScheduleTabs() {
  document.querySelectorAll('.tab-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      renderLandingSchedule(btn.getAttribute('data-filter'));
    });
  });
}

/* ─────────────────────────────────────────
   LANDING — FAQ ACCORDION
───────────────────────────────────────── */
function initFAQ() {
  document.querySelectorAll('.faq-q').forEach(btn => {
    btn.addEventListener('click', () => {
      const item   = btn.closest('.faq-item');
      const isOpen = item.classList.contains('open');
      document.querySelectorAll('.faq-item.open').forEach(i => i.classList.remove('open'));
      if (!isOpen) item.classList.add('open');
    });
  });
}

/* ─────────────────────────────────────────
   LANDING — CONTACT FORM
───────────────────────────────────────── */
function initContactForm() {
  const btn     = document.getElementById('contactSubmit');
  const success = document.getElementById('contactSuccess');
  if (!btn) return;
  btn.addEventListener('click', () => {
    const name  = document.getElementById('cName')?.value.trim();
    const email = document.getElementById('cEmail')?.value.trim();
    const msg   = document.getElementById('cMsg')?.value.trim();
    if (!name)                        { showToast('Enter your name', 'error'); return; }
    if (!email || !/\S+@\S+\.\S+/.test(email)) { showToast('Enter a valid email', 'error'); return; }
    if (!msg)                         { showToast('Enter a message', 'error'); return; }
    btn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Sending…';
    btn.disabled  = true;
    setTimeout(() => {
      btn.innerHTML = '<i class="fas fa-check"></i> Sent!';
      if (success) success.style.display = 'block';
      showToast('Message sent! We\'ll reply within 24 hours.', 'success');
    }, 1400);
  });
}

/* ─────────────────────────────────────────
   AUTH — LOGIN
───────────────────────────────────────── */
function initLogin() {
  const form = document.getElementById('loginForm');
  if (!form) return;

  // Password toggle
  const passToggle = document.getElementById('passToggle');
  const passInput  = document.getElementById('loginPass');
  passToggle?.addEventListener('click', () => {
    passInput.type = passInput.type === 'password' ? 'text' : 'password';
    passToggle.innerHTML = passInput.type === 'password' ? '<i class="fas fa-eye"></i>' : '<i class="fas fa-eye-slash"></i>';
  });

  // Clear errors on input
  ['loginEmail','loginPass'].forEach(id => {
    document.getElementById(id)?.addEventListener('input', () => {
      document.getElementById(id + 'Err').textContent = '';
    });
  });

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const email = document.getElementById('loginEmail').value.trim();
    const pass  = document.getElementById('loginPass').value;
    let ok = true;

    const setErr = (id, msg) => { document.getElementById(id).textContent = msg; if (msg) ok = false; };
    setErr('loginEmailErr', /\S+@\S+\.\S+/.test(email) ? '' : 'Enter a valid email address.');
    setErr('loginPassErr',  pass.length >= 6 ? '' : 'Password must be at least 6 characters.');
    if (!ok) return;

    const btn = document.getElementById('loginBtn');
    btn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Signing in…';
    btn.disabled  = true;
    setTimeout(() => {
      saveData('user', { name: email.split('@')[0].replace(/\./g, ' '), email, role: 'user' });
      showToast('Login successful! Redirecting…', 'success');
      setTimeout(() => { window.location.href = 'dashboard.html'; }, 900);
    }, 1600);
  });
}

/* ─────────────────────────────────────────
   AUTH — SIGNUP
───────────────────────────────────────── */
function initSignup() {
  const form = document.getElementById('signupForm');
  if (!form) return;

  // Password visibility toggle
  const passToggle  = document.getElementById('passToggle2');
  const passInput   = document.getElementById('signupPass');
  const strengthFill = document.getElementById('strengthFill');
  passToggle?.addEventListener('click', () => {
    passInput.type = passInput.type === 'password' ? 'text' : 'password';
    passToggle.innerHTML = passInput.type === 'password' ? '<i class="fas fa-eye"></i>' : '<i class="fas fa-eye-slash"></i>';
  });

  // Password strength meter
  passInput?.addEventListener('input', () => {
    const v = passInput.value;
    let s   = 0;
    if (v.length >= 8)              s++;
    if (/[A-Z]/.test(v))           s++;
    if (/[0-9]/.test(v))           s++;
    if (/[^A-Za-z0-9]/.test(v))    s++;
    const pct    = (s / 4) * 100;
    const colors = ['#ef4444','#f59e0b','#3b82f6','#22c55e'];
    if (strengthFill) {
      strengthFill.style.width      = pct + '%';
      strengthFill.style.background = colors[Math.max(0, s - 1)] || 'transparent';
    }
  });

  // Clear errors
  ['signupFname','signupLname','signupEmail','signupPass','signupConfirm'].forEach(id => {
    document.getElementById(id)?.addEventListener('input', () => {
      const errId = id.replace('signup','').replace('Fname','fname').replace('Lname','lname').replace('Email','Email').replace('Pass','Pass').replace('Confirm','Confirm');
      const errEl = document.getElementById(errId + 'Err') || document.getElementById('signup' + errId.charAt(0).toUpperCase() + errId.slice(1) + 'Err');
    });
  });

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const fname   = document.getElementById('signupFname').value.trim();
    const lname   = document.getElementById('signupLname').value.trim();
    const email   = document.getElementById('signupEmail').value.trim();
    const pass    = document.getElementById('signupPass').value;
    const confirm = document.getElementById('signupConfirm').value;
    const terms   = document.getElementById('agreeTerms').checked;
    let ok = true;

    const setErr = (id, msg) => {
      const el = document.getElementById(id);
      if (el) el.textContent = msg;
      if (msg) ok = false;
    };
    setErr('fnameErr',       fname ? '' : 'First name is required.');
    setErr('lnameErr',       lname ? '' : 'Last name is required.');
    setErr('signupEmailErr', /\S+@\S+\.\S+/.test(email) ? '' : 'Enter a valid email address.');
    setErr('signupPassErr',  pass.length >= 8 ? '' : 'Password must be at least 8 characters.');
    setErr('confirmErr',     pass === confirm ? '' : 'Passwords do not match.');
    setErr('termsErr',       terms ? '' : 'You must agree to the terms.');
    if (!ok) return;

    const btn = document.getElementById('signupBtn');
    btn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Creating account…';
    btn.disabled  = true;
    setTimeout(() => {
      saveData('user', { name: `${fname} ${lname}`, email, role: 'user' });
      showToast('Account created! Welcome aboard 🎉', 'success');
      setTimeout(() => { window.location.href = 'dashboard.html'; }, 900);
    }, 1800);
  });
}

/* ─────────────────────────────────────────
   HERO MAP — animate ETA chip
───────────────────────────────────────── */
function initHeroMap() {
  const chip = document.querySelector('.eta-chip strong');
  if (!chip) return;
  const buses = [
    { id: '#42', mins: [3, 2, 4, 1, 5] },
    { id: '#17', mins: [7, 6, 8, 5, 9] },
    { id: '#09', mins: [11, 10, 12, 9] },
  ];
  let busIdx = 0, minIdx = 0;
  setInterval(() => {
    const b    = buses[busIdx % buses.length];
    const mins = b.mins[minIdx % b.mins.length];
    chip.textContent = `${mins} min`;
    chip.parentElement.innerHTML = `<i class="fas fa-clock"></i> Bus ${b.id} arrives in <strong>${mins} min</strong>`;
    minIdx++;
    if (minIdx % b.mins.length === 0) busIdx++;
  }, 3000);
}

/* ─────────────────────────────────────────
   SMOOTH SCROLL for anchor links
───────────────────────────────────────── */
function initSmoothScroll() {
  document.querySelectorAll('a[href^="#"]').forEach(a => {
    a.addEventListener('click', e => {
      const target = document.querySelector(a.getAttribute('href'));
      if (target) { e.preventDefault(); target.scrollIntoView({ behavior: 'smooth', block: 'start' }); }
    });
  });
}

/* ─────────────────────────────────────────
   SCROLL-TO-TOP BUTTON (inject into DOM)
───────────────────────────────────────── */
function injectScrollTopBtn() {
  if (document.getElementById('scrollTop')) return;
  const btn = document.createElement('button');
  btn.id        = 'scrollTop';
  btn.innerHTML = '<i class="fas fa-arrow-up"></i>';
  btn.title     = 'Back to top';
  document.body.appendChild(btn);
  window.addEventListener('scroll', () => btn.classList.toggle('show', window.scrollY > 400), { passive: true });
  btn.addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));
}

/* ─────────────────────────────────────────
   BOOT
───────────────────────────────────────── */
document.addEventListener('DOMContentLoaded', () => {
  initTheme();
  initReveal();
  initCounters();
  initNavbar();
  initSmoothScroll();
  injectScrollTopBtn();
  initFAQ();
  initContactForm();
  initHeroMap();

  // Route & schedule (landing only)
  if (document.getElementById('routesGrid'))  { renderLandingRoutes(); initRouteSearch(); }
  if (document.getElementById('scheduleBody')) { renderLandingSchedule(); initScheduleTabs(); }

  // Auth pages
  initLogin();
  initSignup();
});
