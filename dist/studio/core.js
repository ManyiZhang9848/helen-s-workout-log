(() => {
  'use strict';

  const STORAGE_KEY = 'workout-blocks-v1';
  const MAIN_LOG_KEY = 'strength-workout-log-v2';
  const MAIN_VAULT_KEY = 'strength-knowledge-vault-v1';

  const ICON_PATHS = {
    grid: '<rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/>',
    plus: '<path d="M12 5v14M5 12h14"/>',
    check: '<path d="m5 12.5 4.2 4.2L19 7"/>',
    trash: '<path d="M4 7h16M10 11v6M14 11v6M6 7l1 12a2 2 0 0 0 2 2h6a2 2 0 0 0 2-2l1-12M9 7V4h6v3"/>',
    grip: '<circle cx="9" cy="6" r="1.3" fill="currentColor" stroke="none"/><circle cx="15" cy="6" r="1.3" fill="currentColor" stroke="none"/><circle cx="9" cy="12" r="1.3" fill="currentColor" stroke="none"/><circle cx="15" cy="12" r="1.3" fill="currentColor" stroke="none"/><circle cx="9" cy="18" r="1.3" fill="currentColor" stroke="none"/><circle cx="15" cy="18" r="1.3" fill="currentColor" stroke="none"/>',
    arrowUp: '<path d="m12 5-6 6M12 5l6 6M12 5v14"/>',
    arrowDown: '<path d="m12 19-6-6M12 19l6-6M12 5v14"/>',
    sliders: '<path d="M4 7h9M17 7h3M4 17h3M11 17h9"/><circle cx="15" cy="7" r="2"/><circle cx="9" cy="17" r="2"/>',
    dumbbell: '<path d="M6 6v12M18 6v12M3 9.5v5M21 9.5v5M6 12h12"/>',
    book: '<path d="M4 19.5V4.5A2.5 2.5 0 0 1 6.5 2H20v15H6.5A2.5 2.5 0 0 0 4 19.5Zm0 0A2.5 2.5 0 0 0 6.5 22H20v-5"/>',
    sparkles: '<path d="m12 3 1.7 4.8L18.5 9.5l-4.8 1.7L12 16l-1.7-4.8L5.5 9.5l4.8-1.7Z"/>',
    search: '<circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/>',
    anatomy: '<circle cx="12" cy="4.8" r="2"/><path d="M7.2 9.5C5.6 10.4 4.8 12.2 4.5 15M16.8 9.5c1.6.9 2.4 2.7 2.7 5.5M7.2 9.5c1.5-.9 3.1-1.2 4.8-1.2s3.3.3 4.8 1.2L15.6 16l.6 4.8H7.8L8.4 16Z"/>',
    target: '<circle cx="12" cy="12" r="8.5"/><circle cx="12" cy="12" r="4.5"/><circle cx="12" cy="12" r="1.5" fill="currentColor" stroke="none"/>',
    pulse: '<path d="M3 12h4l2.5-6 4 12 2.5-6H21"/>',
    download: '<path d="M12 3v12M7 10l5 5 5-5M5 19h14"/>',
    upload: '<path d="M12 15V3M7 8l5-5 5 5M5 19h14"/>',
    link: '<path d="M10 13a5 5 0 0 0 7.07 0l3-3a5 5 0 0 0-7.07-7.07l-1.5 1.5M14 11a5 5 0 0 0-7.07 0l-3 3a5 5 0 0 0 7.07 7.07l1.5-1.5"/>',
    star: '<path d="m12 3.5 2.7 5.5 6 .9-4.3 4.2 1 6-5.4-2.8-5.4 2.8 1-6-4.3-4.2 6-.9Z"/>',
    swap: '<path d="M16 3l4 4-4 4M4 7h16M8 21l-4-4 4-4M20 17H4"/>',
    checkCircle: '<circle cx="12" cy="12" r="9"/><path d="m8.5 12.2 2.3 2.3 4.7-4.8"/>',
    clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
    layers: '<path d="m12 3 9 4.5-9 4.5-9-4.5Z"/><path d="m3 12 9 4.5 9-4.5"/><path d="m3 16.5 9 4.5 9-4.5"/>'
  };

  function icon(name) {
    return '<svg class="icon" viewBox="0 0 24 24" aria-hidden="true">' + (ICON_PATHS[name] || '') + '</svg>';
  }

  function localDateStr(d = new Date()) {
    return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
  }

  function escapeHtml(text) {
    return String(text ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function cleanName(text) {
    return String(text || '').trim().toLowerCase().replace(/\s+/g, '');
  }

  const DEFAULT_ENABLED = {
    workout: true,
    history: true,
    goal: false,
    library: false,
    playbook: false,
    recommend: false,
    targets: false,
    feel: false,
    anatomy: false,
    clipEval: false
  };

  const DEFAULT_HOME_ORDER = ['goal', 'workout', 'feel', 'anatomy', 'history'];

  const PRESETS = {
    minimal: {
      zh: '极简打卡',
      en: 'Minimal',
      descZh: '只留核心动作记录与历史',
      descEn: 'Just logging & history',
      enabled: { workout: true, history: true, goal: false, library: false, playbook: false, recommend: false, targets: false, feel: false, anatomy: false, clipEval: false }
    },
    shaping: {
      zh: '系统塑形',
      en: 'Structured',
      descZh: '加开动作库、宝典、推荐、进阶目标与热力图',
      descEn: 'Adds library, playbook, picks, targets & heatmap',
      enabled: { workout: true, history: true, goal: true, library: true, playbook: true, recommend: true, targets: true, feel: false, anatomy: true, clipEval: false }
    },
    pro: {
      zh: '全能进阶',
      en: 'Full Studio',
      descZh: '解锁全部积木模块（含身体反馈与网传评估）',
      descEn: 'All modules enabled incl. feel & clip check',
      enabled: { workout: true, history: true, goal: true, library: true, playbook: true, recommend: true, targets: true, feel: true, anatomy: true, clipEval: true }
    }
  };

  function blankDraft() {
    return {
      date: localDateStr(),
      duration: '',
      startedAt: 0,
      notes: '',
      feel: { symmetry: '', areas: [] },
      exercises: []
    };
  }

  function defaultState() {
    return {
      lang: 'zh',
      draft: blankDraft(),
      sessions: [],
      vault: {},
      goal: { target: 12 },
      prefs: { noBarbell: false, hasSmith: true, hasDumbbell: true, hasCable: true, hasMachines: true, style: 'balanced' },
      layout: {
        preset: 'minimal',
        enabled: { ...DEFAULT_ENABLED },
        order: [...DEFAULT_HOME_ORDER],
        nudgeDismissed: false
      }
    };
  }

  function loadState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return defaultState();
      const parsed = JSON.parse(raw);
      const base = defaultState();
      return {
        lang: parsed.lang === 'en' ? 'en' : 'zh',
        draft: { ...base.draft, ...(parsed.draft || {}), feel: { ...base.draft.feel, ...(parsed.draft?.feel || {}) }, exercises: Array.isArray(parsed.draft?.exercises) ? parsed.draft.exercises : [] },
        sessions: Array.isArray(parsed.sessions) ? parsed.sessions : [],
        vault: parsed.vault && typeof parsed.vault === 'object' ? parsed.vault : {},
        goal: { target: Math.max(1, parseInt(parsed.goal?.target, 10) || 12) },
        prefs: { ...base.prefs, ...(parsed.prefs || {}) },
        layout: {
          preset: parsed.layout?.preset || 'custom',
          enabled: { ...DEFAULT_ENABLED, ...(parsed.layout?.enabled || {}), workout: true, history: true },
          order: Array.isArray(parsed.layout?.order) ? [...new Set([...parsed.layout.order, ...DEFAULT_HOME_ORDER])].filter(k => DEFAULT_HOME_ORDER.includes(k)) : [...DEFAULT_HOME_ORDER],
          nudgeDismissed: Boolean(parsed.layout?.nudgeDismissed)
        }
      };
    } catch {
      return defaultState();
    }
  }

  let state = loadState();
  const modules = new Map();
  const listeners = new Set();
  const scriptCache = new Map();
  let sortingMode = false;
  let toastTimer = 0;

  function saveState() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {}
  }

  function L(zh, en) {
    return state.lang === 'en' ? (en || zh) : zh;
  }

  function showToast(msg) {
    const el = document.getElementById('stToast');
    if (!el) return;
    el.textContent = msg;
    el.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => { el.hidden = true; }, 2600);
  }

  function loadScriptOnce(src) {
    if (scriptCache.has(src)) return scriptCache.get(src);
    const p = new Promise((resolve, reject) => {
      const s = document.createElement('script');
      s.src = src;
      s.async = true;
      s.onload = () => resolve();
      s.onerror = () => reject(new Error('Failed to load ' + src));
      document.head.appendChild(s);
    });
    scriptCache.set(src, p);
    return p;
  }

  function registerModule(def) {
    modules.set(def.id, def);
  }

  function isEnabled(id) {
    return Boolean(state.layout.enabled[id]);
  }

  function setModuleEnabled(id, on) {
    const mod = modules.get(id);
    if (mod?.core) return;
    state.layout.enabled[id] = Boolean(on);
    state.layout.preset = 'custom';
    saveState();
    notify();
  }

  function applyPreset(presetKey) {
    const p = PRESETS[presetKey];
    if (!p) return;
    state.layout.preset = presetKey;
    state.layout.enabled = { ...DEFAULT_ENABLED, ...p.enabled, workout: true, history: true };
    saveState();
    notify();
  }

  function moveBlock(id, delta) {
    const enabledHome = state.layout.order.filter(k => isEnabled(k));
    const idx = enabledHome.indexOf(id);
    const targetIdx = idx + delta;
    if (idx < 0 || targetIdx < 0 || targetIdx >= enabledHome.length) return;
    const neighborId = enabledHome[targetIdx];
    const full = [...state.layout.order];
    const a = full.indexOf(id), b = full.indexOf(neighborId);
    [full[a], full[b]] = [full[b], full[a]];
    state.layout.order = full;
    saveState();
    notify();
  }

  function setBlockIndexAmongEnabled(id, newEnabledIdx) {
    const enabledHome = state.layout.order.filter(k => isEnabled(k));
    const curIdx = enabledHome.indexOf(id);
    if (curIdx < 0 || newEnabledIdx < 0 || newEnabledIdx >= enabledHome.length || curIdx === newEnabledIdx) return;
    enabledHome.splice(curIdx, 1);
    enabledHome.splice(newEnabledIdx, 0, id);
    const disabledHome = state.layout.order.filter(k => !isEnabled(k));
    state.layout.order = [...enabledHome, ...disabledHome];
    saveState();
    notify();
  }

  function touchDuration() {
    if (!state.draft.startedAt) state.draft.startedAt = Date.now();
    const mins = Math.max(1, Math.round((Date.now() - state.draft.startedAt) / 60000));
    if (!state.draft.duration) state.draft.duration = String(mins);
  }

  function addExerciseToDraft(ex) {
    const setsCount = Array.isArray(ex.sets) && ex.sets.length ? ex.sets.length : 4;
    const sets = Array.from({ length: setsCount }, (_, i) => {
      const s = ex.sets?.[i] || {};
      return { weight: String(s.weight || ''), reps: String(s.reps || ''), seconds: String(s.seconds || ''), done: Boolean(s.done) };
    });
    const entry = {
      id: (crypto.randomUUID ? crypto.randomUUID() : String(Date.now() + Math.random())),
      name: String(ex.name || '').trim(),
      catalogId: String(ex.catalogId || ''),
      muscleGroup: String(ex.muscleGroup || ''),
      tips: String(ex.tips || ''),
      metricType: ex.metricType === 'seconds' ? 'seconds' : 'reps',
      sets
    };
    state.draft.exercises.push(entry);
    saveState();
    notify();
    showToast(L('已加入今日训练：', 'Added: ') + entry.name);
  }

  function loadDemoData() {
    clearDemoData(true);
    const today = new Date();
    const daysAgo = n => {
      const d = new Date(today);
      d.setDate(d.getDate() - n);
      return localDateStr(d);
    };
    const demoSessions = [
      {
        id: 'demo-1', isDemo: true, date: daysAgo(1), duration: '45', notes: L('背部发力感不错', 'Clean lat engagement'),
        exercises: [
          { name: L('高位下拉', 'Lat pulldown'), catalogId: '0150', muscleGroup: 'back', metricType: 'reps', sets: [{ weight: '30', reps: '12', done: true }, { weight: '30', reps: '12', done: true }, { weight: '30', reps: '12', done: true }, { weight: '30', reps: '10', done: true }] },
          { name: L('坐姿绳索划船', 'Seated cable row'), catalogId: '0861', muscleGroup: 'back', metricType: 'reps', sets: [{ weight: '25', reps: '12', done: true }, { weight: '25', reps: '12', done: true }, { weight: '25', reps: '12', done: true }] }
        ]
      },
      {
        id: 'demo-2', isDemo: true, date: daysAgo(3), duration: '50', notes: L('臀部主导发力稳定', 'Glutes felt strong'),
        exercises: [
          { name: L('哑铃直腿硬拉', 'Dumbbell stiff leg deadlift'), catalogId: '0300', muscleGroup: 'glutes,legs', metricType: 'reps', sets: [{ weight: '15', reps: '12', done: true }, { weight: '15', reps: '12', done: true }, { weight: '15', reps: '12', done: true }, { weight: '15', reps: '12', done: true }] },
          { name: L('史密斯臀推', 'Smith hip thrust'), catalogId: '0756', muscleGroup: 'glutes', metricType: 'reps', sets: [{ weight: '40', reps: '12', done: true }, { weight: '40', reps: '12', done: true }, { weight: '40', reps: '12', done: true }] }
        ]
      },
      {
        id: 'demo-3', isDemo: true, date: daysAgo(6), duration: '40', notes: '',
        exercises: [
          { name: L('哑铃上斜卧推', 'Dumbbell incline press'), catalogId: '0314', muscleGroup: 'chest', metricType: 'reps', sets: [{ weight: '10', reps: '12', done: true }, { weight: '10', reps: '12', done: true }, { weight: '10', reps: '12', done: true }] },
          { name: L('哑铃侧平举', 'Dumbbell lateral raise'), catalogId: '0334', muscleGroup: 'shoulders', metricType: 'reps', sets: [{ weight: '4', reps: '15', done: true }, { weight: '4', reps: '15', done: true }, { weight: '4', reps: '15', done: true }] }
        ]
      }
    ];
    state.sessions = [...demoSessions, ...state.sessions.filter(s => !s.isDemo)];
    state.vault['高位下拉'] = state.vault['高位下拉'] || { name: L('高位下拉', 'Lat pulldown'), catalogId: '0150', muscleGroup: 'back', tips: L('先沉肩再拉，手肘往裤兜方向带', 'Depress shoulders first, drive elbows down'), isDemo: true, updatedAt: daysAgo(1) };
    state.vault['哑铃直腿硬拉'] = state.vault['哑铃直腿硬拉'] || { name: L('哑铃直腿硬拉', 'Dumbbell stiff leg deadlift'), catalogId: '0300', muscleGroup: 'glutes,legs', tips: L('屈髋向后推臀，哑铃贴近小腿滑下', 'Hinge hips back, keep dumbbells close to legs'), isDemo: true, updatedAt: daysAgo(3) };
    saveState();
    notify();
    showToast(L('已载入 3 条示例记录（可随时一键清空）', 'Loaded 3 demo sessions'));
  }

  function clearDemoData(silent) {
    state.sessions = state.sessions.filter(s => !s.isDemo);
    Object.keys(state.vault).forEach(k => { if (state.vault[k]?.isDemo) delete state.vault[k]; });
    saveState();
    if (!silent) {
      notify();
      showToast(L('已清空演示数据', 'Cleared demo data'));
    }
  }

  // 单向只读导入主版数据：绝不修改主版存储
  function importFromMainReadOnly() {
    try {
      const mainRaw = localStorage.getItem(MAIN_LOG_KEY);
      const vaultRaw = localStorage.getItem(MAIN_VAULT_KEY);
      const mainData = mainRaw ? JSON.parse(mainRaw) : null;
      const mainSessions = Array.isArray(mainData?.sessions) ? mainData.sessions : [];
      const sig = s => (s.date || '') + '|' + (s.exercises || []).map(e => cleanName(e.name)).join(',');
      const seen = new Set(state.sessions.map(sig));
      let added = 0;
      mainSessions.forEach(s => {
        const key = sig(s);
        if (seen.has(key)) return;
        seen.add(key);
        state.sessions.push({
          id: 'imp-' + (s.id || Math.random().toString(36).slice(2)),
          date: s.date || localDateStr(),
          duration: String(s.duration || ''),
          notes: String(s.notes || ''),
          feel: s.feel || {},
          exercises: Array.isArray(s.exercises) ? JSON.parse(JSON.stringify(s.exercises)) : []
        });
        added++;
      });
      state.sessions.sort((a, b) => String(b.date || '').localeCompare(String(a.date || '')));
      let vAdded = 0;
      if (vaultRaw) {
        const mv = JSON.parse(vaultRaw);
        Object.entries(mv || {}).forEach(([k, v]) => {
          if (v && v.name && !state.vault[k]) {
            state.vault[k] = { ...v };
            vAdded++;
          }
        });
      }
      saveState();
      notify();
      if (!added && !vAdded) showToast(L('主版数据本机还没有或已全部导入过', 'Nothing new to import from main log'));
      else showToast(L('已安全导入副本：' + added + ' 条训练 · ' + vAdded + ' 条宝典', 'Imported copy: ' + added + ' sessions · ' + vAdded + ' cues'));
    } catch {
      showToast(L('未读取到可导入的主版记录', 'Could not read main log'));
    }
  }

  function exportJson() {
    const blob = new Blob([JSON.stringify({ app: 'workout-blocks', exportedAt: new Date().toISOString(), state }, null, 2)], { type: 'application/json' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = 'workout-blocks-backup-' + localDateStr() + '.json';
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 1500);
  }

  function importJsonFile(file) {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const data = JSON.parse(String(reader.result || '{}'));
        const src = data.state || data;
        if (!Array.isArray(src.sessions)) throw new Error('invalid');
        const sig = s => (s.date || '') + '|' + (s.exercises || []).map(e => cleanName(e.name)).join(',');
        const seen = new Set(state.sessions.map(sig));
        let added = 0;
        src.sessions.forEach(s => {
          if (!seen.has(sig(s))) {
            seen.add(sig(s));
            state.sessions.push(s);
            added++;
          }
        });
        state.sessions.sort((a, b) => String(b.date || '').localeCompare(String(a.date || '')));
        if (src.vault && typeof src.vault === 'object') state.vault = { ...src.vault, ...state.vault };
        saveState();
        notify();
        showToast(L('已合并 ' + added + ' 条训练记录', 'Merged ' + added + ' session(s)'));
      } catch {
        showToast(L('备份文件格式不对', 'Invalid backup JSON'));
      }
    };
    reader.readAsText(file);
  }

  function subscribe(fn) { listeners.add(fn); }
  function notify() { listeners.forEach(fn => fn(state)); }

  function openToolModal({ title, sub, html, onMount }) {
    const dlg = document.getElementById('stToolModal');
    const titleEl = document.getElementById('stToolModalTitle');
    const subEl = document.getElementById('stToolModalSub');
    const bodyEl = document.getElementById('stToolModalBody');
    if (!dlg || !bodyEl) return;
    if (titleEl) titleEl.textContent = title || '';
    if (subEl) {
      subEl.textContent = sub || '';
      subEl.hidden = !sub;
    }
    bodyEl.innerHTML = html || '';
    if (!dlg.open) dlg.showModal();
    if (typeof onMount === 'function') onMount(bodyEl, dlg);
  }

  function closeToolModal() {
    document.getElementById('stToolModal')?.close();
  }

  window.Studio = {
    get state() { return state; },
    get modules() { return modules; },
    get PRESETS() { return PRESETS; },
    get sortingMode() { return sortingMode; },
    setSortingMode(v) {
      sortingMode = Boolean(v);
      document.body.classList.toggle('is-sorting', sortingMode);
      const bar = document.getElementById('sortModeBar');
      if (bar) bar.hidden = !sortingMode;
      notify();
    },
    setLang(lang) {
      state.lang = lang === 'en' ? 'en' : 'zh';
      saveState();
      notify();
    },
    L,
    icon,
    escapeHtml,
    cleanName,
    localDateStr,
    saveState,
    notify,
    subscribe,
    showToast,
    loadScriptOnce,
    registerModule,
    isEnabled,
    setModuleEnabled,
    applyPreset,
    moveBlock,
    setBlockIndexAmongEnabled,
    touchDuration,
    addExerciseToDraft,
    blankDraft,
    loadDemoData,
    clearDemoData,
    importFromMainReadOnly,
    exportJson,
    importJsonFile,
    openToolModal,
    closeToolModal
  };
})();
