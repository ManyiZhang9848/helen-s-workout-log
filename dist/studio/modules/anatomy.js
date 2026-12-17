(() => {
  'use strict';
  const S = window.Studio;

  const GROUP_TO_SVG_PARTS = {
    chest: [['front', 'chest']],
    shoulders: [['front', 'deltoids'], ['back', 'deltoids']],
    back: [['back', 'upper-back'], ['back', 'trapezius'], ['back', 'lower-back']],
    glutes: [['back', 'gluteal']],
    legs: [['front', 'quadriceps'], ['front', 'adductors'], ['back', 'hamstring'], ['back', 'adductors'], ['front', 'calves'], ['back', 'calves']],
    biceps: [['front', 'biceps']],
    triceps: [['front', 'triceps'], ['back', 'triceps']],
    core: [['front', 'abs'], ['front', 'obliques']],
    calves: [['front', 'calves'], ['back', 'calves']],
    forearms: [['front', 'forearm'], ['back', 'forearm']]
  };

  const GROUP_SHORT = { chest: '胸', back: '背', glutes: '臀', legs: '腿', shoulders: '肩', biceps: '二头', triceps: '三头', core: '腹', calves: '小腿', forearms: '前臂' };

  function inferGroupsFromExercise(ex) {
    if (ex.muscleGroup) return String(ex.muscleGroup).split(',').map(x => x.trim()).filter(Boolean);
    const cat = (window.WORKOUT_CATALOG || []).find(c => c.id === ex.catalogId || S.cleanName(c.zh) === S.cleanName(ex.name) || S.cleanName(c.name) === S.cleanName(ex.name));
    if (cat?.group) return [cat.group];
    const n = String(ex.name || '').toLowerCase();
    const out = [];
    if (/臀|glute|hip thrust/.test(n)) out.push('glutes');
    if (/深蹲|硬拉|腿|squat|lunge|deadlift|rdl|leg/.test(n)) out.push('legs');
    if (/背|下拉|划船|pull|row|lat/.test(n)) out.push('back');
    if (/胸|卧推|飞鸟|夹胸|chest|bench|pec/.test(n)) out.push('chest');
    if (/肩|平举|推举|delt|shoulder|raise/.test(n)) out.push('shoulders');
    if (/腹|平板|卷腹|核心|core|plank|abs/.test(n)) out.push('core');
    if (/二头|弯举|bicep|curl/.test(n) && !/腿/.test(n)) out.push('biceps');
    if (/三头|下压|tricep/.test(n)) out.push('triceps');
    return out;
  }

  function renderLightBodySvg(side, litCounts) {
    const model = window.WORKOUT_FEMALE_BODY?.[side];
    if (!model) return '';
    const [vx, vy, vw, vh] = model.viewBox;
    const cx = side === 'front' ? 320 : 1142;
    const hairClipId = 'stHair_' + side;

    const litSlugs = {};
    Object.entries(litCounts).forEach(([grp, cnt]) => {
      (GROUP_TO_SVG_PARTS[grp] || []).forEach(([view, slug]) => {
        if (view === side) litSlugs[slug] = Math.max(litSlugs[slug] || 0, cnt);
      });
    });

    const partsHtml = model.parts.map(part => {
      if (part.slug === 'hair') {
        return '<g clip-path="url(#' + hairClipId + ')" fill="#646b75">' +
          part.paths.map(d => '<path d="' + d + '"/>').join('') +
        '</g><ellipse cx="' + cx + '" cy="30" rx="31" ry="35" transform="rotate(-7 ' + cx + ' 30)" fill="#646b75"/>';
      }
      const lvl = litSlugs[part.slug] || 0;
      const fill = lvl >= 3 ? '#4ade80' : lvl === 2 ? '#2fb864' : lvl === 1 ? '#1f7a44' : (part.slug === 'head' ? '#343940' : '#4a515b');
      return part.paths.map(d => '<path d="' + d + '" fill="' + fill + '"/>').join('');
    }).join('');

    return '<svg class="st-body-svg" viewBox="' + vx + ' ' + vy + ' ' + vw + ' ' + vh + '" role="img">' +
      '<defs><clipPath id="' + hairClipId + '"><ellipse cx="' + cx + '" cy="130" rx="78" ry="98"/></clipPath></defs>' +
      '<path d="' + model.outline + '" fill="#22252b" stroke="#5d656f" stroke-width="2.6"/>' +
      partsHtml +
    '</svg>';
  }

  let viewScope = '30d';

  S.registerModule({
    id: 'anatomy',
    group: 'insights',
    slot: 'home',
    icon: 'anatomy',
    titleZh: '肌肉热力图 & 日历报表',
    titleEn: 'Muscle Map & Calendar',
    descZh: '按需加载人体肌群热力图，直观回看本月每天练了哪',
    descEn: 'Lazy-loaded muscle heatmap & monthly training calendar',

    renderHome(host) {
      const { L, icon, escapeHtml } = S;
      host.innerHTML =
        '<div class="st-card-head">' +
          '<h2 class="st-card-title">' + icon('anatomy') + ' <span>' + L('肌肉热力图与日历', 'Muscle Map & Calendar') + '</span></h2>' +
          '<div style="display:flex;gap:4px;">' +
            '<button type="button" class="st-pill-btn' + (viewScope === 'latest' ? ' active' : '') + '" data-anat-scope="latest">' + L('本次/最近', 'Latest') + '</button>' +
            '<button type="button" class="st-pill-btn' + (viewScope === '30d' ? ' active' : '') + '" data-anat-scope="30d">' + L('近 30 天', '30 Days') + '</button>' +
          '</div>' +
        '</div>' +
        '<div id="stAnatBody" class="st-empty">' + L('按需加载人体解剖图组件…', 'Loading anatomy diagram…') + '</div>';

      host.querySelectorAll('[data-anat-scope]').forEach(btn => {
        btn.addEventListener('click', () => {
          viewScope = btn.dataset.anatScope;
          S.notify();
        });
      });

      Promise.all([
        S.loadScriptOnce('../female-body-data.js?v=20260915_dark'),
        S.loadScriptOnce('../catalog-data.js?v=20261213_v48')
      ]).then(() => {
        const bodyEl = host.querySelector('#stAnatBody');
        if (!bodyEl) return;

        const now = new Date();
        const cutoff = new Date(now);
        cutoff.setDate(cutoff.getDate() - 30);
        const cutoffStr = S.localDateStr(cutoff);

        const sourceSessions = viewScope === 'latest'
          ? (S.state.draft.exercises.length ? [{ exercises: S.state.draft.exercises }] : (S.state.sessions[0] ? [S.state.sessions[0]] : []))
          : (S.state.sessions || []).filter(s => (s.date || '') >= cutoffStr);

        const counts = {};
        sourceSessions.forEach(s => {
          (s.exercises || []).forEach(ex => {
            inferGroupsFromExercise(ex).forEach(g => { counts[g] = (counts[g] || 0) + 1; });
          });
        });

        // 归一化热力等级 1-3
        const maxC = Math.max(1, ...Object.values(counts));
        const levels = {};
        Object.entries(counts).forEach(([g, c]) => {
          levels[g] = c >= maxC * 0.75 ? 3 : c >= maxC * 0.4 ? 2 : 1;
        });

        // 当月日历
        const yr = now.getFullYear(), mo = now.getMonth();
        const daysInMo = new Date(yr, mo + 1, 0).getDate();
        const firstWd = (new Date(yr, mo, 1).getDay() + 6) % 7; // Mon=0
        const dayHits = {};
        (S.state.sessions || []).forEach(s => {
          if (!s.date || !s.date.startsWith(yr + '-' + String(mo + 1).padStart(2, '0'))) return;
          const dNum = parseInt(s.date.slice(8, 10), 10);
          const gs = [...new Set((s.exercises || []).flatMap(inferGroupsFromExercise))];
          dayHits[dNum] = gs.slice(0, 2).map(g => L(GROUP_SHORT[g] || g, g)).join('·') || L('练', 'Done');
        });

        const wds = L('一,二,三,四,五,六,日', 'M,T,W,T,F,S,S').split(',');
        let calCells = wds.map(w => '<div class="st-cal-wd">' + w + '</div>').join('');
        for (let i = 0; i < firstWd; i++) calCells += '<div></div>';
        for (let d = 1; d <= daysInMo; d++) {
          const hit = dayHits[d];
          calCells += '<div class="st-cal-day' + (hit ? ' is-hit' : '') + '"><span>' + d + '</span>' + (hit ? '<small>' + escapeHtml(hit) + '</small>' : '') + '</div>';
        }

        const hitLabels = Object.keys(counts).map(g => '<span class="st-badge-muscle">' + escapeHtml(L(GROUP_SHORT[g] || g, g)) + ' · ' + counts[g] + '</span>').join(' ');

        bodyEl.className = '';
        bodyEl.innerHTML =
          '<div class="st-body-wrap">' +
            '<div class="st-body-pane"><span>' + L('正面肌群', 'Front') + '</span>' + renderLightBodySvg('front', levels) + '</div>' +
            '<div class="st-body-pane"><span>' + L('背面肌群', 'Back') + '</span>' + renderLightBodySvg('back', levels) + '</div>' +
          '</div>' +
          '<div style="display:flex;flex-wrap:wrap;gap:5px;margin-bottom:10px;">' + (hitLabels || '<span style="font-size:12px;color:var(--muted);">' + L('当前周期暂无练过记录，完成后会自动点亮对应肌群', 'Finish a workout to light up trained muscles') + '</span>') + '</div>' +
          '<div style="font-size:12px;font-weight:800;color:var(--ink);">' + escapeHtml(yr + '-' + String(mo + 1).padStart(2, '0')) + ' ' + L('本月打卡日历', 'Monthly Calendar') + '</div>' +
          '<div class="st-cal-grid">' + calCells + '</div>';
      }).catch(() => {
        const bodyEl = host.querySelector('#stAnatBody');
        if (bodyEl) bodyEl.textContent = L('人体解剖图加载失败，请检查网络', 'Could not load anatomy diagram');
      });
    }
  });
})();
