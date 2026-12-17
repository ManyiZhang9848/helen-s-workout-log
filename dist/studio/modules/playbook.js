(() => {
  'use strict';
  const S = window.Studio;

  function openPlaybookModal() {
    const { L, icon, escapeHtml } = S;
    S.openToolModal({
      title: L('我的动作宝典', 'Exercise Playbook'),
      sub: L('记录常用动作要领与教程原链接，点击即可加入今日训练', 'Saved form cues & video links — tap to add to today'),
      html:
        '<input id="stVaultSearch" class="st-input" type="search" placeholder="' + L('搜索动作名或要领关键词…', 'Search exercise or cues…') + '">' +
        '<div id="stVaultList" class="st-list"></div>',
      onMount(body) {
        const searchEl = body.querySelector('#stVaultSearch');
        const listEl = body.querySelector('#stVaultList');

        function renderList() {
          const q = (searchEl?.value || '').trim().toLowerCase();
          const entries = Object.entries(S.state.vault || {}).filter(([, v]) => {
            if (!v || !v.name) return false;
            if (!q) return true;
            return (v.name + ' ' + (v.tips || '')).toLowerCase().includes(q);
          }).sort((a, b) => String(b[1].updatedAt || '').localeCompare(String(a[1].updatedAt || '')));

          if (!entries.length) {
            listEl.innerHTML = '<div class="st-empty">' + L('还没有保存动作要领。训练时填写要领或从「网传评估」收藏后会自动存到这里。', 'No saved cues yet. Write cues during a workout or save from Video Clip Check.') + '</div>';
            return;
          }

          listEl.innerHTML = entries.map(([key, item]) => {
            const hasLink = item.videoUrl && /^https?:\/\//i.test(item.videoUrl);
            return '<article class="st-ex-card">' +
              '<div class="st-ex-head">' +
                '<strong style="flex:1;font-size:14px;">' + escapeHtml(item.name) + '</strong>' +
                '<button type="button" class="st-btn-secondary st-btn-sm" data-v-add="' + escapeHtml(key) + '">' + icon('plus') + ' <span>' + L('加入', 'Add') + '</span></button>' +
                '<button type="button" class="st-del-btn" data-v-del="' + escapeHtml(key) + '" aria-label="Remove">' + icon('trash') + '</button>' +
              '</div>' +
              '<textarea class="st-textarea" style="min-height:52px;" data-v-tip="' + escapeHtml(key) + '" placeholder="' + L('补充发力要领 / 器械调节高度…', 'Form cues / machine settings…') + '">' + escapeHtml(item.tips || '') + '</textarea>' +
              '<div style="display:flex;align-items:center;justify-content:space-between;gap:8px;font-size:11.5px;color:var(--muted);">' +
                (hasLink ? '<a href="' + escapeHtml(item.videoUrl) + '" target="_blank" rel="noopener noreferrer" style="color:var(--accent);font-weight:750;text-decoration:none;display:inline-flex;align-items:center;gap:4px;">' + icon('link') + ' <span>' + L('原视频链接 ↗', 'Source video ↗') + '</span></a>' : '<span></span>') +
                '<span>' + escapeHtml(item.updatedAt || '') + '</span>' +
              '</div>' +
            '</article>';
          }).join('');

          listEl.querySelectorAll('[data-v-add]').forEach(btn => {
            btn.addEventListener('click', () => {
              const item = S.state.vault[btn.dataset.vAdd];
              if (!item) return;
              S.addExerciseToDraft({ name: item.name, catalogId: item.catalogId || '', muscleGroup: item.muscleGroup || '', tips: item.tips || '' });
              S.closeToolModal();
            });
          });

          listEl.querySelectorAll('[data-v-del]').forEach(btn => {
            btn.addEventListener('click', () => {
              delete S.state.vault[btn.dataset.vDel];
              S.saveState();
              renderList();
            });
          });

          listEl.querySelectorAll('[data-v-tip]').forEach(ta => {
            ta.addEventListener('change', () => {
              const item = S.state.vault[ta.dataset.vTip];
              if (!item) return;
              item.tips = ta.value.trim();
              item.updatedAt = S.localDateStr();
              S.saveState();
              S.showToast(L('已更新宝典要领', 'Updated cue'));
            });
          });
        }

        searchEl?.addEventListener('input', renderList);
        renderList();
      }
    });
  }

  S.registerModule({
    id: 'playbook',
    group: 'track',
    slot: 'tool',
    icon: 'book',
    titleZh: '动作宝典',
    titleEn: 'Playbook',
    descZh: '沉淀动作口诀要领与收藏的原视频教程链接',
    descEn: 'Save personal form cues and source video links',
    openModal: openPlaybookModal
  });
})();
