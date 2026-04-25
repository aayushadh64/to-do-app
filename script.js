// ── State ──────────────────────────────────────
let tasks = [];
let filter = 'all';
let activeCat = 'all';
let selPrio = 'none';
let dragSrc = null;

const PRIO_ORD = { high: 0, med: 1, low: 2, none: 3 };
const CAT_LABELS = {
  work: '💼 Work', study: '📚 Study',
  personal: '🌱 Personal', health: '❤️ Health', other: '📌 Other'
};

// ── Persistence ────────────────────────────────
function load() {
  try { tasks = JSON.parse(localStorage.getItem('taskr_v1') || '[]'); }
  catch (e) { tasks = []; }
}
function save() {
  try { localStorage.setItem('taskr_v1', JSON.stringify(tasks)); }
  catch (e) {}
}

// ── Dark mode ──────────────────────────────────
function initDark() {
  const saved = localStorage.getItem('taskr_dark');
  const prefer = window.matchMedia('(prefers-color-scheme: dark)').matches;
  const dark = saved !== null ? saved === 'true' : prefer;
  document.getElementById('app').dataset.dark = dark;
}
function toggleDark() {
  const app = document.getElementById('app');
  const now = app.dataset.dark === 'true';
  app.dataset.dark = String(!now);
  localStorage.setItem('taskr_dark', String(!now));
}
document.getElementById('dark-toggle').addEventListener('click', toggleDark);

// ── Greeting & Date ────────────────────────────
function initGreeting() {
  const h = new Date().getHours();
  const greet = h < 12 ? 'Good morning' : h < 17 ? 'Good afternoon' : 'Good evening';
  document.getElementById('greeting').innerHTML = greet + '<span class="comma">,</span>';
  const opts = { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' };
  document.getElementById('date-display').textContent = new Date().toLocaleDateString(undefined, opts);
}

// ── Priority selector ──────────────────────────
document.querySelectorAll('.pbtn').forEach(btn => {
  btn.addEventListener('click', () => {
    const p = btn.dataset.prio;
    selPrio = selPrio === p ? 'none' : p;
    document.querySelectorAll('.pbtn').forEach(b => b.classList.remove('active'));
    if (selPrio !== 'none') btn.classList.add('active');
  });
});

// ── Add task ───────────────────────────────────
function addTask() {
  const inp = document.getElementById('task-input');
  const text = inp.value.trim();
  if (!text) { inp.focus(); return; }
  const task = {
    id: Date.now(),
    text,
    done: false,
    cat: document.getElementById('cat-sel').value,
    due: document.getElementById('due-input').value,
    prio: selPrio,
    created: Date.now()
  };
  tasks.unshift(task);
  save();
  inp.value = '';
  document.getElementById('due-input').value = '';
  document.getElementById('cat-sel').value = 'other';
  selPrio = 'none';
  document.querySelectorAll('.pbtn').forEach(b => b.classList.remove('active'));
  render();
  inp.focus();
}

document.getElementById('add-btn').addEventListener('click', addTask);
document.getElementById('task-input').addEventListener('keydown', e => {
  if (e.key === 'Enter') addTask();
});

// ── Filters ────────────────────────────────────
document.querySelectorAll('.fbtn').forEach(btn => {
  btn.addEventListener('click', () => {
    filter = btn.dataset.filter;
    document.querySelectorAll('.fbtn').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    render();
  });
});
document.getElementById('search').addEventListener('input', render);
document.getElementById('sort-sel').addEventListener('change', render);

// ── Helpers ────────────────────────────────────
function isOverdue(t) {
  if (!t.due || t.done) return false;
  return new Date(t.due) < new Date(new Date().toDateString());
}
function fmtDate(d) {
  if (!d) return '';
  const [y, m, dd] = d.split('-');
  return `${dd}/${m}/${y}`;
}
function esc(s) {
  return s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}

// ── Render ─────────────────────────────────────
function render() {
  const q = document.getElementById('search').value.toLowerCase();
  const sort = document.getElementById('sort-sel').value;

  // Stats
  const total = tasks.length;
  const done = tasks.filter(t => t.done).length;
  const overdue = tasks.filter(t => isOverdue(t)).length;
  document.getElementById('s-total').textContent = total;
  document.getElementById('s-done').textContent = done;
  document.getElementById('s-overdue').textContent = overdue;
  const pct = total ? Math.round(done / total * 100) : 0;
  document.getElementById('prog-fill').style.width = pct + '%';
  document.getElementById('prog-pct').textContent = pct + '%';

  // Cat strip
  const cats = [...new Set(tasks.map(t => t.cat))];
  const strip = document.getElementById('cat-strip');
  strip.innerHTML = `<button class="ctab${activeCat === 'all' ? ' active' : ''}" data-cat="all">All</button>` +
    cats.map(c => `<button class="ctab${activeCat === c ? ' active' : ''}" data-cat="${c}">${CAT_LABELS[c] || c}</button>`).join('');
  strip.querySelectorAll('.ctab').forEach(b => {
    b.addEventListener('click', () => { activeCat = b.dataset.cat; render(); });
  });

  // Filter list
  let list = [...tasks];
  if (q) list = list.filter(t => t.text.toLowerCase().includes(q));
  if (filter === 'done') list = list.filter(t => t.done);
  if (filter === 'pending') list = list.filter(t => !t.done);
  if (activeCat !== 'all') list = list.filter(t => t.cat === activeCat);
  if (sort === 'priority') list.sort((a, b) => (PRIO_ORD[a.prio] || 3) - (PRIO_ORD[b.prio] || 3));
  else if (sort === 'due') list.sort((a, b) => {
    if (!a.due && !b.due) return 0; if (!a.due) return 1; if (!b.due) return -1;
    return new Date(a.due) - new Date(b.due);
  });
  else list.sort((a, b) => b.created - a.created);

  // Render list
  const el = document.getElementById('task-list');
  if (!list.length) {
    el.innerHTML = `<div class="empty"><span class="empty-icon">✓</span><p>Nothing here yet.</p></div>`;
    return;
  }

  el.innerHTML = list.map(t => {
    const ov = isOverdue(t);
    const stripeClass = t.prio !== 'none' ? `stripe-${t.prio}` : 'stripe-none';
    const dueText = t.due ? `<div class="task-meta${ov ? ' overdue-txt' : ''}">${ov ? '⚠ Overdue: ' : 'Due: '}${fmtDate(t.due)}</div>` : '';

    return `<div class="task-card${ov ? ' overdue-card' : ''}${t.done ? ' done-card' : ''}"
      id="tc-${t.id}" draggable="true"
      data-id="${t.id}">
      <div class="prio-stripe ${stripeClass}"></div>
      <input type="checkbox" class="check" ${t.done ? 'checked' : ''} data-check="${t.id}" aria-label="Complete task">
      <div class="task-body">
        <div class="task-top">
          <span class="task-text${t.done ? ' striked' : ''}">${esc(t.text)}</span>
          <span class="tag tag-${t.cat}">${(CAT_LABELS[t.cat] || t.cat)}</span>
        </div>
        ${dueText}
        <div class="edit-area" id="ea-${t.id}">
          <input class="edit-input" id="ei-${t.id}" type="text" value="${esc(t.text)}">
          <div class="edit-row">
            <select class="edit-sel" id="ec-${t.id}">
              <option value="other"${t.cat==='other'?' selected':''}>Other</option>
              <option value="work"${t.cat==='work'?' selected':''}>Work</option>
              <option value="study"${t.cat==='study'?' selected':''}>Study</option>
              <option value="personal"${t.cat==='personal'?' selected':''}>Personal</option>
              <option value="health"${t.cat==='health'?' selected':''}>Health</option>
            </select>
            <select class="edit-sel" id="ep-${t.id}">
              <option value="none"${t.prio==='none'?' selected':''}>No priority</option>
              <option value="high"${t.prio==='high'?' selected':''}>High</option>
              <option value="med"${t.prio==='med'?' selected':''}>Medium</option>
              <option value="low"${t.prio==='low'?' selected':''}>Low</option>
            </select>
            <input class="edit-sel" type="date" id="ed-${t.id}" value="${t.due || ''}">
            <button class="save-btn" data-save="${t.id}">Save</button>
            <button class="cancel-btn" data-cancel="${t.id}">Cancel</button>
          </div>
        </div>
      </div>
      <div class="task-actions">
        <button class="act-btn" data-edit="${t.id}">Edit</button>
        <button class="act-btn del-btn" data-del="${t.id}">Delete</button>
      </div>
    </div>`;
  }).join('');

  // Bind events
  el.querySelectorAll('[data-check]').forEach(cb => {
    cb.addEventListener('change', () => {
      const t = tasks.find(t => t.id === +cb.dataset.check);
      if (t) { t.done = !t.done; save(); render(); }
    });
  });
  el.querySelectorAll('[data-edit]').forEach(btn => {
    btn.addEventListener('click', () => {
      document.getElementById('ea-' + btn.dataset.edit).style.display = 'block';
    });
  });
  el.querySelectorAll('[data-cancel]').forEach(btn => {
    btn.addEventListener('click', () => {
      document.getElementById('ea-' + btn.dataset.cancel).style.display = 'none';
    });
  });
  el.querySelectorAll('[data-save]').forEach(btn => {
    btn.addEventListener('click', () => {
      const id = +btn.dataset.save;
      const t = tasks.find(t => t.id === id);
      if (!t) return;
      const v = document.getElementById('ei-' + id).value.trim();
      if (!v) return;
      t.text = v;
      t.cat = document.getElementById('ec-' + id).value;
      t.prio = document.getElementById('ep-' + id).value;
      t.due = document.getElementById('ed-' + id).value;
      save(); render();
    });
  });
  el.querySelectorAll('[data-del]').forEach(btn => {
    btn.addEventListener('click', () => {
      tasks = tasks.filter(t => t.id !== +btn.dataset.del);
      save(); render();
    });
  });

  // Drag & drop
  el.querySelectorAll('.task-card').forEach(card => {
    card.addEventListener('dragstart', e => {
      dragSrc = +card.dataset.id;
      setTimeout(() => card.classList.add('dragging'), 0);
      e.dataTransfer.effectAllowed = 'move';
    });
    card.addEventListener('dragend', () => {
      card.classList.remove('dragging');
      el.querySelectorAll('.task-card').forEach(c => c.classList.remove('drag-over'));
    });
    card.addEventListener('dragover', e => {
      e.preventDefault();
      e.dataTransfer.dropEffect = 'move';
      el.querySelectorAll('.task-card').forEach(c => c.classList.remove('drag-over'));
      card.classList.add('drag-over');
    });
    card.addEventListener('dragleave', () => card.classList.remove('drag-over'));
    card.addEventListener('drop', e => {
      e.preventDefault();
      card.classList.remove('drag-over');
      const tgtId = +card.dataset.id;
      if (!dragSrc || dragSrc === tgtId) return;
      const si = tasks.findIndex(t => t.id === dragSrc);
      const di = tasks.findIndex(t => t.id === tgtId);
      const [item] = tasks.splice(si, 1);
      tasks.splice(di, 0, item);
      dragSrc = null;
      save(); render();
    });
  });
}

// ── Init ───────────────────────────────────────
load();
initDark();
initGreeting();
render();
