(() => {
  'use strict';
  const S = window.Studio;

  function sessionVolume(session) {
    return (session.exercises || []).reduce((sum, ex) => {
      if (ex.metricType === 'seconds') return sum;
      return sum + (ex.sets || []).reduce((s2, set) => s2 + (set.done ? (parseFloat(set.weight) || 0) * (parseInt(set.reps, 10) || 0) : 0), 0);
    }, 0);
  }

  S.registerModule({
    id: 'history',
    group: 'core',
    core: true,
    slot: 'home',
    icon: 'clock',
    titleZh: '已保存的训练',
    titleEn: 'Saved History',
    descZh: '按时间线查看历史训练记录（始终启用）',
    descEn: 'Timeline of saved workouts (always on)',

    renderHome(host) {
      const { L, icon, escapeHtml } = S;
      const sessions = S.state.sessions || [];
      const count = sessions.length;

      const listHtml = count
        ? sessions.slice(0, 15).map((s, idx) => {
            const vol = sessionVolume(s);
            const exNames = (s.exercises || []).map(e => e.name).filter(Boolean).join(' · ');
            const setsDone = (s.exercises || []).reduce((n, e) => n + (e.sets || []).filter(st => st.done).length, 0);
            const detailHtml = (s.exercises || []).map(ex => {
              const setsStr = (ex.sets || []).filter(st => st.done || st.weight || st.reps || st.seconds).map(st =>
                ex.metricType === 'seconds' ? (st.seconds || 0) + 's' : ((st.weight || 0) + 'kg×' + (st.reps || 0))
              ).join(' / ');
              return '<div style="font-size:12px;color:var(--muted);"><strong>' + escapeHtml(ex.name || L('未命名动作', 'Exercise')) + '：</strong>' + escapeHtml(setsStr || L('空组', 'No sets')) + '</div>';
            }).join('');

            return '<article class="st-hist-item">' +
              '<div class="st-hist-top">' +
                '<div class="st-hist-date">' +
                  '<span>' + escapeHtml(s.date || '') + '</span>' +
                  (s.isDemo ? '<span class="st-badge-demo">' + L('演示', 'Demo') + '</span>' : '') +
                '</div>' +
                '<div style="display:flex;align-items:center;gap:6px;">' +
                  (vol ? '<span class="st-badge-muscle">' + vol.toLocaleString() + ' kg</span>' : '') +
                  '<button type="button" class="st-del-btn" data-del-session="' + idx + '" aria-label="Delete">' + icon('trash') + '</button>' +
                '</div>' +
              '</div>' +
              '<div style="font-size:12.5px;color:var(--ink);">' + escapeHtml(exNames || L('未命名训练', 'Workout')) + '</div>' +
              '<div style="font-size:11.5px;color:var(--muted);">' +
                L('完成 ' + setsDone + ' 组', setsDone + ' sets') +
                (s.duration ? ' · ' + escapeHtml(s.duration) + L(' 分钟', ' min') : '') +
                (s.notes ? ' · ' + escapeHtml(s.notes) : '') +
              '</div>' +
              '<details><summary style="font-size:11.5px;color:var(--accent);font-weight:750;cursor:pointer;">' + L('展开动作明细', 'View details') + '</summary><div style="display:grid;gap:4px;margin-top:6px;">' + detailHtml + '</div></details>' +
            '</article>';
          }).join('')
        : '<div class="st-empty">' + L('还没有保存的训练记录。记完上面这节后点底部绿色完成按钮即可存入，或在「拓展板块」载入演示数据预览。', 'No sessions yet. Finish a workout below to save, or load demo data inside Blocks.') + '</div>';

      // 场景触发轻引导：记满 3 次且热力图/进阶目标未开时，底部温和提示 1 次
      const showNudge = !S.state.layout.nudgeDismissed && count >= 3 && (!S.isEnabled('anatomy') || !S.isEnabled('targets'));
      const nudgeHtml = showNudge
        ? '<div class="st-nudge">' +
            '<div>' + L('已积累 ' + count + ' 次训练记录，要不要按需加上常用进阶积木？', count + ' sessions logged — ready to add smart blocks?') + '</div>' +
            '<div class="st-nudge-actions">' +
              (!S.isEnabled('anatomy') ? '<button type="button" class="st-btn-secondary st-btn-sm" data-nudge-on="anatomy">' + icon('anatomy') + ' <span>' + L('开启肌肉热力图', 'Enable Heatmap') + '</span></button>' : '') +
              (!S.isEnabled('targets') ? '<button type="button" class="st-btn-secondary st-btn-sm" data-nudge-on="targets">' + icon('target') + ' <span>' + L('开启自动进阶建议', 'Enable Targets') + '</span></button>' : '') +
              '<button type="button" class="st-btn-ghost st-btn-sm" id="stDismissNudge">' + L('暂不需要', 'Dismiss') + '</button>' +
            '</div>' +
          '</div>'
        : '';

      host.innerHTML =
        '<div class="st-card-head">' +
          '<h2 class="st-card-title">' + icon('clock') + ' <span>' + L('训练历史', 'History') + '</span></h2>' +
          '<span class="st-card-sub">' + L('共 ' + count + ' 次', count + ' sessions') + '</span>' +
        '</div>' +
        '<div class="st-history-list">' + listHtml + '</div>' +
        nudgeHtml;

      host.querySelectorAll('[data-del-session]').forEach(btn => {
        btn.addEventListener('click', () => {
          const idx = Number(btn.dataset.delSession);
          S.state.sessions.splice(idx, 1);
          S.saveState();
          S.notify();
          S.showToast(L('已删除该条记录', 'Deleted session'));
        });
      });

      host.querySelectorAll('[data-nudge-on]').forEach(btn => {
        btn.addEventListener('click', () => {
          S.setModuleEnabled(btn.dataset.nudgeOn, true);
          S.showToast(L('已开启新板块', 'Block enabled'));
        });
      });

      host.querySelector('#stDismissNudge')?.addEventListener('click', () => {
        S.state.layout.nudgeDismissed = true;
        S.saveState();
        S.notify();
      });
    }
  });
})();
