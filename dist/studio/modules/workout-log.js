(() => {
  'use strict';
  const S = window.Studio;

  S.registerModule({
    id: 'workout',
    group: 'core',
    core: true,
    slot: 'home',
    icon: 'dumbbell',
    titleZh: '今日动作记录',
    titleEn: 'Workout Log',
    descZh: '核心动作、重量、次数与完成勾选（始终启用）',
    descEn: 'Core exercise, weight, reps and set check-ins (always on)',

    renderHome(host) {
      const { L, icon, escapeHtml } = S;
      const st = S.state;
      const draft = st.draft;

      // 仅渲染已开启的可选工具条按钮，默认极简模式保持 0 冗余按钮
      const toolMods = Array.from(S.modules.values()).filter(m => m.slot === 'tool' && S.isEnabled(m.id));
      const toolbarHtml = toolMods.length
        ? '<div class="st-toolbar-pills">' + toolMods.map(m =>
            '<button type="button" class="st-pill-btn" data-st-tool="' + m.id + '">' + icon(m.icon) + ' <span>' + escapeHtml(L(m.titleZh, m.titleEn)) + '</span></button>'
          ).join('') + '</div>'
        : '';

      const inlineExtras = Array.from(S.modules.values()).filter(m => m.slot === 'inline' && S.isEnabled(m.id) && typeof m.renderExerciseExtra === 'function');

      const exHtml = draft.exercises.length
        ? draft.exercises.map((ex, exIdx) => {
            const timed = ex.metricType === 'seconds';
            const extraHtml = inlineExtras.map(m => m.renderExerciseExtra(ex, exIdx) || '').join('');
            const setsHtml = (ex.sets || []).map((set, sIdx) => {
              const inputs = timed
                ? '<input class="st-set-input" type="number" inputmode="numeric" min="0" placeholder="s" data-ex="' + exIdx + '" data-set="' + sIdx + '" data-field="seconds" value="' + escapeHtml(set.seconds || '') + '">'
                : '<input class="st-set-input" type="number" step="0.5" inputmode="decimal" min="0" placeholder="kg" data-ex="' + exIdx + '" data-set="' + sIdx + '" data-field="weight" value="' + escapeHtml(set.weight || '') + '">' +
                  '<input class="st-set-input" type="number" inputmode="numeric" min="0" placeholder="' + L('次', 'reps') + '" data-ex="' + exIdx + '" data-set="' + sIdx + '" data-field="reps" value="' + escapeHtml(set.reps || '') + '">';
              return '<div class="st-set-row' + (timed ? ' is-timed' : '') + '">' +
                '<span class="st-set-num">' + (sIdx + 1) + '</span>' +
                inputs +
                '<button type="button" class="st-check-btn' + (set.done ? ' done' : '') + '" data-toggle-done="' + exIdx + ':' + sIdx + '" aria-label="Done">' + icon('check') + '</button>' +
                '<button type="button" class="st-del-btn" data-del-set="' + exIdx + ':' + sIdx + '" aria-label="Remove set">' + icon('trash') + '</button>' +
              '</div>';
            }).join('');

            const tipsRow = S.isEnabled('playbook')
              ? '<input class="st-input" type="text" maxlength="160" data-ex-tips="' + exIdx + '" placeholder="' + L('动作要领 / 口诀（保存后写入宝典）', 'Form cues (syncs to playbook)') + '" value="' + escapeHtml(ex.tips || '') + '">'
              : '';

            return '<article class="st-ex-card" data-ex-idx="' + exIdx + '">' +
              '<div class="st-ex-head">' +
                '<input class="st-input st-ex-name" type="text" maxlength="50" data-ex-name="' + exIdx + '" placeholder="' + L('动作名称，如：高位下拉', 'Exercise name, e.g. Lat pulldown') + '" value="' + escapeHtml(ex.name || '') + '">' +
                '<button type="button" class="st-pill-btn" data-toggle-metric="' + exIdx + '">' + escapeHtml(timed ? L('计时 s', 'Timed s') : L('重量×次', 'Kg×Reps')) + '</button>' +
                '<button type="button" class="st-del-btn" data-del-ex="' + exIdx + '" aria-label="Delete exercise">' + icon('trash') + '</button>' +
              '</div>' +
              extraHtml +
              '<div class="st-sets">' + setsHtml + '</div>' +
              tipsRow +
              '<div class="st-ex-foot">' +
                '<button type="button" class="st-btn-ghost st-btn-sm" data-add-set="' + exIdx + '">' + icon('plus') + ' <span>' + L('加一组', 'Add set') + '</span></button>' +
              '</div>' +
            '</article>';
          }).join('')
        : '<div class="st-empty">' + L('点右上角「+ 添加动作」直接记第一组，或从顶部「拓展板块」按需开启动作库 / 推荐 / 热力图。', 'Tap "+ Add exercise" to log your first set, or open "Blocks" above to add tools as you need them.') + '</div>';

      host.innerHTML =
        '<div class="st-card-head">' +
          '<h2 class="st-card-title">' + icon('dumbbell') + ' <span>' + L('今日训练', 'Today’s Session') + '</span></h2>' +
          '<button type="button" class="st-btn-primary st-btn-sm" id="stAddExerciseBtn">' + icon('plus') + ' <span>' + L('添加动作', 'Add exercise') + '</span></button>' +
        '</div>' +
        toolbarHtml +
        '<div class="st-meta-row">' +
          '<div class="st-meta-card"><label for="stDateInput">' + L('日期', 'Date') + '</label><input id="stDateInput" class="st-meta-input" type="date" value="' + escapeHtml(draft.date || S.localDateStr()) + '"></div>' +
          '<div class="st-meta-card"><label for="stDurInput">' + L('时长（分）', 'Duration (min)') + '</label><input id="stDurInput" class="st-meta-input" type="number" inputmode="numeric" min="0" placeholder="' + L('开始练自动记', 'Auto on input') + '" value="' + escapeHtml(draft.duration || '') + '"></div>' +
        '</div>' +
        '<div class="st-ex-list">' + exHtml + '</div>' +
        '<div class="st-field" style="margin-top:10px;"><label for="stNotesInput">' + L('备注（可选）', 'Notes (optional)') + '</label><textarea id="stNotesInput" class="st-textarea" maxlength="300" placeholder="' + L('记录训练感受或下一次调整重点…', 'How it felt or what to adjust next time…') + '">' + escapeHtml(draft.notes || '') + '</textarea></div>';

      host.querySelectorAll('[data-st-tool]').forEach(btn => {
        btn.addEventListener('click', () => {
          const mod = S.modules.get(btn.dataset.stTool);
          if (mod && typeof mod.openModal === 'function') mod.openModal();
        });
      });

      host.querySelector('#stAddExerciseBtn')?.addEventListener('click', () => {
        S.addExerciseToDraft({ name: '', sets: Array.from({ length: 4 }, () => ({ weight: '', reps: '', seconds: '', done: false })) });
      });

      host.querySelector('#stDateInput')?.addEventListener('change', e => {
        st.draft.date = e.target.value || S.localDateStr();
        S.saveState();
      });

      host.querySelector('#stDurInput')?.addEventListener('input', e => {
        st.draft.duration = e.target.value;
        S.saveState();
      });

      host.querySelector('#stNotesInput')?.addEventListener('input', e => {
        st.draft.notes = e.target.value;
        S.saveState();
      });

      host.querySelectorAll('[data-ex-name]').forEach(inp => {
        inp.addEventListener('input', e => {
          const idx = Number(e.target.dataset.exName);
          if (st.draft.exercises[idx]) {
            st.draft.exercises[idx].name = e.target.value;
            S.saveState();
          }
        });
      });

      host.querySelectorAll('[data-ex-tips]').forEach(inp => {
        inp.addEventListener('input', e => {
          const idx = Number(e.target.dataset.exTips);
          if (st.draft.exercises[idx]) {
            st.draft.exercises[idx].tips = e.target.value;
            S.saveState();
          }
        });
      });

      host.querySelectorAll('[data-toggle-metric]').forEach(btn => {
        btn.addEventListener('click', () => {
          const idx = Number(btn.dataset.toggleMetric);
          const ex = st.draft.exercises[idx];
          if (!ex) return;
          ex.metricType = ex.metricType === 'seconds' ? 'reps' : 'seconds';
          S.saveState();
          S.notify();
        });
      });

      host.querySelectorAll('[data-del-ex]').forEach(btn => {
        btn.addEventListener('click', () => {
          const idx = Number(btn.dataset.delEx);
          st.draft.exercises.splice(idx, 1);
          S.saveState();
          S.notify();
        });
      });

      host.querySelectorAll('.st-set-input').forEach(inp => {
        inp.addEventListener('input', e => {
          const exIdx = Number(e.target.dataset.ex);
          const sIdx = Number(e.target.dataset.set);
          const field = e.target.dataset.field;
          const set = st.draft.exercises[exIdx]?.sets?.[sIdx];
          if (!set) return;
          set[field] = e.target.value;
          S.touchDuration();
          S.saveState();
        });
      });

      host.querySelectorAll('[data-toggle-done]').forEach(btn => {
        btn.addEventListener('click', () => {
          const [exIdx, sIdx] = btn.dataset.toggleDone.split(':').map(Number);
          const set = st.draft.exercises[exIdx]?.sets?.[sIdx];
          if (!set) return;
          set.done = !set.done;
          if (set.done) S.touchDuration();
          S.saveState();
          S.notify();
        });
      });

      host.querySelectorAll('[data-del-set]').forEach(btn => {
        btn.addEventListener('click', () => {
          const [exIdx, sIdx] = btn.dataset.delSet.split(':').map(Number);
          const sets = st.draft.exercises[exIdx]?.sets;
          if (!sets || sets.length <= 1) return;
          sets.splice(sIdx, 1);
          S.saveState();
          S.notify();
        });
      });

      host.querySelectorAll('[data-add-set]').forEach(btn => {
        btn.addEventListener('click', () => {
          const idx = Number(btn.dataset.addSet);
          const ex = st.draft.exercises[idx];
          if (!ex) return;
          const last = ex.sets[ex.sets.length - 1] || {};
          ex.sets.push({ weight: last.weight || '', reps: last.reps || '', seconds: last.seconds || '', done: false });
          S.saveState();
          S.notify();
        });
      });

      inlineExtras.forEach(m => {
        if (typeof m.bindExerciseExtra === 'function') m.bindExerciseExtra(host);
      });
    }
  });
})();
