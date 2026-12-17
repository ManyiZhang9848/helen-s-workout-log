(() => {
  'use strict';
  const S = window.Studio;

  S.registerModule({
    id: 'goal',
    group: 'track',
    slot: 'home',
    icon: 'target',
    titleZh: '阶段打卡目标',
    titleEn: 'Session Goal',
    descZh: '可自由设定阶段目标次数（如 12 / 20 / 30 次）',
    descEn: 'Customizable cycle target bar (e.g. 12 / 20 / 30)',

    renderHome(host) {
      const { L, icon } = S;
      const done = (S.state.sessions || []).length;
      const target = Math.max(1, parseInt(S.state.goal?.target, 10) || 12);
      const pct = Math.min(100, Math.round((done / target) * 100));

      host.innerHTML =
        '<div class="st-card-head">' +
          '<h2 class="st-card-title">' + icon('target') + ' <span>' + L('阶段打卡目标', 'Cycle Goal') + '</span></h2>' +
          '<button type="button" class="st-pill-btn" id="stEditGoalBtn">' + icon('sliders') + ' <span>' + L('改目标', 'Set goal') + '</span></button>' +
        '</div>' +
        '<div class="st-goal-row">' +
          '<span style="font-size:13px;color:var(--muted);">' + L('阶段进度 ' + pct + '%', pct + '% completed') + '</span>' +
          '<strong class="st-goal-num">' + done + ' / ' + target + '</strong>' +
        '</div>' +
        '<div class="st-meter" aria-hidden="true"><i style="width:' + pct + '%"></i></div>';

      host.querySelector('#stEditGoalBtn')?.addEventListener('click', () => {
        S.openToolModal({
          title: L('调整阶段目标次数', 'Customize Cycle Target'),
          html:
            '<div class="st-field"><label for="stGoalInput">' + L('每阶段打卡次数目标', 'Sessions per cycle') + '</label>' +
              '<input id="stGoalInput" class="st-input" type="number" min="1" max="365" value="' + target + '">' +
            '</div>' +
            '<div class="st-data-actions">' +
              [8, 12, 20, 30].map(n => '<button type="button" class="st-pill-btn" data-quick-goal="' + n + '">' + n + L(' 次', ' sessions') + '</button>').join('') +
            '</div>' +
            '<button type="button" class="st-btn-primary" id="stSaveGoalBtn">' + L('保存目标', 'Save goal') + '</button>',
          onMount(body) {
            body.querySelectorAll('[data-quick-goal]').forEach(b => {
              b.addEventListener('click', () => {
                const inp = body.querySelector('#stGoalInput');
                if (inp) inp.value = b.dataset.quickGoal;
              });
            });
            body.querySelector('#stSaveGoalBtn')?.addEventListener('click', () => {
              const val = Math.max(1, parseInt(body.querySelector('#stGoalInput')?.value, 10) || 12);
              S.state.goal.target = val;
              S.saveState();
              S.closeToolModal();
              S.notify();
              S.showToast(L('阶段目标已更新为 ' + val + ' 次', 'Goal set to ' + val));
            });
          }
        });
      });
    }
  });
})();
