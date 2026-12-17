(() => {
  'use strict';
  const S = window.Studio;

  function computeTarget(ex) {
    const { L, cleanName } = S;
    const key = cleanName(ex.name);
    if (!key) return null;
    const sessions = S.state.sessions || [];
    for (const s of sessions) {
      const hit = (s.exercises || []).find(e => (ex.catalogId && e.catalogId === ex.catalogId) || cleanName(e.name) === key);
      if (!hit) continue;
      if (ex.metricType === 'seconds' || hit.metricType === 'seconds') {
        const maxSec = Math.max(0, ...(hit.sets || []).map(x => parseInt(x.seconds, 10) || 0));
        if (maxSec > 0) return { timed: true, seconds: maxSec + 5, label: (maxSec + 5) + 's', note: L('上次最高 ' + maxSec + 's，本次 +5s', 'Prev ' + maxSec + 's → +5s') };
      } else {
        const doneSets = (hit.sets || []).filter(x => x.done && (parseFloat(x.weight) > 0 || parseInt(x.reps, 10) > 0));
        if (doneSets.length) {
          const bestW = Math.max(...doneSets.map(x => parseFloat(x.weight) || 0));
          const repsAtBest = Math.max(...doneSets.filter(x => (parseFloat(x.weight) || 0) === bestW).map(x => parseInt(x.reps, 10) || 10));
          const allHit12 = doneSets.length >= 3 && doneSets.every(x => (parseInt(x.reps, 10) || 0) >= 12);
          const nextW = allHit12 && bestW > 0 ? bestW + 2.5 : bestW;
          const nextR = allHit12 && bestW > 0 ? 10 : Math.min(15, repsAtBest + 1);
          return { timed: false, weight: nextW, reps: nextR, label: (nextW ? nextW + 'kg × ' : L('自重 × ', 'BW × ')) + nextR, note: allHit12 ? L('上次稳做满 12 次，尝试加重', 'Hit 12+ last time — nudge load') : L('同重量多推 1 次稳进', 'Add 1 rep at same load') };
        }
      }
    }
    return ex.metricType === 'seconds'
      ? { timed: true, seconds: 45, label: '45s', note: L('新动作建议起步时长', 'Starter hold target') }
      : { timed: false, weight: '10', reps: 12, label: '10kg × 12', note: L('新动作建议轻重量熟悉动作轨迹', 'Starter load for form control') };
  }

  // 模块 1：渐进目标建议（行内插件，自动挂入每个动作卡片）
  S.registerModule({
    id: 'targets',
    group: 'track',
    slot: 'inline',
    icon: 'target',
    titleZh: '自动进阶建议',
    titleEn: 'Progressive Targets',
    descZh: '根据历史记录在每个动作上方给出下次建议重量与次数',
    descEn: 'Computes suggested weight & reps per exercise from your history',

    renderExerciseExtra(ex, exIdx) {
      if (!ex.name || !ex.name.trim()) return '';
      const plan = computeTarget(ex);
      if (!plan) return '';
      return '<div class="st-target-strip">' +
        '<span>' + S.icon('target') + ' <span>' + S.escapeHtml(plan.label + ' · ' + plan.note) + '</span></span>' +
        '<button type="button" class="st-pill-btn active" data-apply-target="' + exIdx + '">' + S.L('填入建议', 'Apply') + '</button>' +
      '</div>';
    },

    bindExerciseExtra(host) {
      host.querySelectorAll('[data-apply-target]').forEach(btn => {
        btn.addEventListener('click', () => {
          const exIdx = Number(btn.dataset.applyTarget);
          const ex = S.state.draft.exercises[exIdx];
          if (!ex) return;
          const plan = computeTarget(ex);
          if (!plan) return;
          (ex.sets || []).forEach(set => {
            if (plan.timed) { if (!set.seconds) set.seconds = String(plan.seconds); }
            else {
              if (!set.weight && plan.weight) set.weight = String(plan.weight);
              if (!set.reps && plan.reps) set.reps = String(plan.reps);
            }
          });
          S.touchDuration();
          S.saveState();
          S.notify();
          S.showToast(S.L('已预填推荐目标', 'Applied suggested target'));
        });
      });
    }
  });

  // 模块 2：身体感受与左右对称度卡片（可上下排序的首屏板块）
  S.registerModule({
    id: 'feel',
    group: 'insights',
    slot: 'home',
    icon: 'pulse',
    titleZh: '身体感受与对称度',
    titleEn: 'Body Feedback & Symmetry',
    descZh: '记录左右发力对称感与练后酸痛/不适反馈',
    descEn: 'Track L/R symmetry & post-set control cues',

    renderHome(host) {
      const { L, icon, escapeHtml } = S;
      const feel = S.state.draft.feel || { symmetry: '', areas: [] };
      const symOpts = [
        ['balanced', L('左右均衡', 'Balanced')],
        ['left_weak', L('左侧略弱/偏', 'Left weaker')],
        ['right_weak', L('右侧略弱/偏', 'Right weaker')]
      ];
      const areaOpts = [
        ['clean', L('全程顺畅', 'Felt smooth')],
        ['low_back', L('下背/腰代偿', 'Low back tight')],
        ['wrist', L('手腕/肘借力', 'Wrist/elbow strain')],
        ['knee_foot', L('膝盖/重心晃', 'Knee / balance')]
      ];

      host.innerHTML =
        '<div class="st-card-head">' +
          '<h2 class="st-card-title">' + icon('pulse') + ' <span>' + L('身体感受与对称度', 'Body Feedback') + '</span></h2>' +
          '<span class="st-card-sub">' + L('随本次训练一起保存', 'Saved with session') + '</span>' +
        '</div>' +
        '<div style="font-size:11.5px;font-weight:750;color:var(--muted);">' + L('左右发力对比', 'Left / Right Symmetry') + '</div>' +
        '<div class="st-chip-group">' +
          symOpts.map(([k, lbl]) => '<button type="button" class="st-chip' + (feel.symmetry === k ? ' active' : '') + '" data-st-sym="' + k + '">' + escapeHtml(lbl) + '</button>').join('') +
        '</div>' +
        '<div style="font-size:11.5px;font-weight:750;color:var(--muted);margin-top:10px;">' + L('代偿与体感标签', 'Control & Comfort') + '</div>' +
        '<div class="st-chip-group">' +
          areaOpts.map(([k, lbl]) => '<button type="button" class="st-chip' + ((feel.areas || []).includes(k) ? ' active' : '') + '" data-st-area="' + k + '">' + escapeHtml(lbl) + '</button>').join('') +
        '</div>';

      host.querySelectorAll('[data-st-sym]').forEach(btn => {
        btn.addEventListener('click', () => {
          const k = btn.dataset.stSym;
          S.state.draft.feel.symmetry = feel.symmetry === k ? '' : k;
          S.saveState();
          S.notify();
        });
      });

      host.querySelectorAll('[data-st-area]').forEach(btn => {
        btn.addEventListener('click', () => {
          const k = btn.dataset.stArea;
          const cur = S.state.draft.feel.areas || [];
          S.state.draft.feel.areas = cur.includes(k) ? cur.filter(x => x !== k) : [...cur, k];
          S.saveState();
          S.notify();
        });
      });
    }
  });
})();
