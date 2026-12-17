(() => {
  'use strict';
  const S = window.Studio;

  const GROUP_ORDER = [
    { key: 'core', zh: '基础内核（常驻）', en: 'Core (Always On)' },
    { key: 'track', zh: '记录与效率增强', en: 'Tracking & Library' },
    { key: 'smart', zh: '智能选课与评估', en: 'Smart Picks & Check' },
    { key: 'insights', zh: '身体可视化与反馈', en: 'Body & Insights' }
  ];

  function renderWorkspace() {
    const ws = document.getElementById('studioWorkspace');
    if (!ws) return;
    const { L, icon, escapeHtml } = S;

    const enabledHomeIds = S.state.layout.order.filter(id => {
      const m = S.modules.get(id);
      return m && m.slot === 'home' && S.isEnabled(id);
    });

    ws.innerHTML = '';
    enabledHomeIds.forEach((id, idx) => {
      const mod = S.modules.get(id);
      const section = document.createElement('section');
      section.className = 'st-block';
      section.dataset.blockId = id;

      const sortBar = document.createElement('div');
      sortBar.className = 'st-block-sort-bar';
      sortBar.innerHTML =
        '<span class="st-drag-handle" data-drag-handle="' + id + '">' + icon('grip') + ' <span>' + escapeHtml(L(mod.titleZh, mod.titleEn)) + '</span></span>' +
        '<div class="st-sort-arrows">' +
          '<button type="button" class="st-icon-btn" data-move="' + id + ':-1"' + (idx === 0 ? ' disabled' : '') + ' aria-label="Move up">' + icon('arrowUp') + '</button>' +
          '<button type="button" class="st-icon-btn" data-move="' + id + ':1"' + (idx === enabledHomeIds.length - 1 ? ' disabled' : '') + ' aria-label="Move down">' + icon('arrowDown') + '</button>' +
        '</div>';

      const body = document.createElement('div');
      body.className = 'st-block-body';
      mod.renderHome(body);

      section.appendChild(sortBar);
      section.appendChild(body);
      ws.appendChild(section);

      sortBar.querySelectorAll('[data-move]').forEach(btn => {
        btn.addEventListener('click', () => {
          const [blkId, delta] = btn.dataset.move.split(':');
          S.moveBlock(blkId, Number(delta));
        });
      });

      const handle = sortBar.querySelector('[data-drag-handle]');
      if (handle) bindPointerReorder(handle, section, id, ws);
    });
  }

  // 指针拖拽排序（仅按住抓手 .st-drag-handle 触发，不干扰页面正常滚动）
  function bindPointerReorder(handle, section, id, ws) {
    handle.addEventListener('pointerdown', ev => {
      if (!S.sortingMode) return;
      ev.preventDefault();
      handle.setPointerCapture?.(ev.pointerId);
      section.classList.add('is-dragging');

      const onMove = moveEv => {
        const blocks = Array.from(ws.querySelectorAll('.st-block'));
        const y = moveEv.clientY;
        let targetIdx = blocks.indexOf(section);
        for (let i = 0; i < blocks.length; i++) {
          const rect = blocks[i].getBoundingClientRect();
          const mid = rect.top + rect.height / 2;
          if (y < mid) {
            targetIdx = i;
            break;
          }
          targetIdx = i;
        }
        const curIdx = blocks.indexOf(section);
        if (targetIdx !== curIdx) {
          const refNode = targetIdx > curIdx ? blocks[targetIdx].nextSibling : blocks[targetIdx];
          ws.insertBefore(section, refNode);
        }
      };

      const onUp = () => {
        section.classList.remove('is-dragging');
        handle.removeEventListener('pointermove', onMove);
        handle.removeEventListener('pointerup', onUp);
        handle.removeEventListener('pointercancel', onUp);
        const newOrder = Array.from(ws.querySelectorAll('.st-block')).map(el => el.dataset.blockId);
        const disabled = S.state.layout.order.filter(k => !newOrder.includes(k));
        S.state.layout.order = [...newOrder, ...disabled];
        S.saveState();
        S.notify();
      };

      handle.addEventListener('pointermove', onMove);
      handle.addEventListener('pointerup', onUp);
      handle.addEventListener('pointercancel', onUp);
    });
  }

  function renderDrawer() {
    const body = document.getElementById('blocksDrawerBody');
    if (!body) return;
    const { L, icon, escapeHtml } = S;

    const presetsHtml = '<div class="st-mod-group">' +
      '<div class="st-mod-group-title">' + L('一键起步方案（随时可再微调单个板块）', 'Quick Presets') + '</div>' +
      '<div class="st-presets-grid">' +
        Object.entries(S.PRESETS).map(([key, p]) =>
          '<button type="button" class="st-preset-btn' + (S.state.layout.preset === key ? ' active' : '') + '" data-st-preset="' + key + '">' +
            '<strong>' + escapeHtml(L(p.zh, p.en)) + '</strong>' +
            '<span>' + escapeHtml(L(p.descZh, p.descEn)) + '</span>' +
          '</button>'
        ).join('') +
      '</div>' +
    '</div>';

    const sortBtnHtml = '<button type="button" class="st-btn-secondary" id="stEnterSortMode">' +
      icon('layers') + ' <span>' + L(S.sortingMode ? '退出首屏排序模式' : '调整首屏板块上下顺序（拖拽 / 箭头）', S.sortingMode ? 'Exit Layout Sort' : 'Reorder Home Blocks (Drag / Arrows)') + '</span>' +
    '</button>';

    const groupsHtml = GROUP_ORDER.map(grp => {
      const mods = Array.from(S.modules.values()).filter(m => m.group === grp.key);
      if (!mods.length) return '';
      return '<div class="st-mod-group">' +
        '<div class="st-mod-group-title">' + escapeHtml(L(grp.zh, grp.en)) + '</div>' +
        mods.map(m => {
          const on = S.isEnabled(m.id);
          return '<div class="st-mod-item">' +
            '<div class="st-mod-info">' +
              '<span class="st-mod-ico">' + icon(m.icon) + '</span>' +
              '<div><strong>' + escapeHtml(L(m.titleZh, m.titleEn)) + '</strong><small>' + escapeHtml(L(m.descZh, m.descEn)) + '</small></div>' +
            '</div>' +
            '<button type="button" class="st-switch" role="switch" aria-checked="' + on + '" data-mod-toggle="' + m.id + '"' + (m.core ? ' disabled' : '') + '></button>' +
          '</div>';
        }).join('') +
      '</div>';
    }).join('');

    const hasDemo = (S.state.sessions || []).some(s => s.isDemo);
    const dataHtml = '<div class="st-data-box">' +
      '<strong style="font-size:13px;">' + L('独立数据与导入工具（绝不改动主版记录）', 'Isolated Data & Sandbox') + '</strong>' +
      '<div class="st-data-actions">' +
        (hasDemo
          ? '<button type="button" class="st-btn-danger" id="stClearDemoBtn">' + L('清空演示数据', 'Clear demo') + '</button>'
          : '<button type="button" class="st-btn-secondary st-btn-sm" id="stLoadDemoBtn">' + L('载入 3 条演示数据', 'Load demo data') + '</button>') +
        '<button type="button" class="st-btn-ghost st-btn-sm" id="stImportMainBtn">' + icon('download') + ' <span>' + L('从主版导入只读副本', 'Copy from main log') + '</span></button>' +
        '<button type="button" class="st-btn-ghost st-btn-sm" id="stExportBtn">' + icon('upload') + ' <span>' + L('导出 JSON', 'Export JSON') + '</span></button>' +
        '<label class="st-btn-ghost st-btn-sm" style="cursor:pointer;">' + L('导入 JSON', 'Import JSON') + '<input id="stImportFile" type="file" accept="application/json" hidden></label>' +
      '</div>' +
    '</div>';

    body.innerHTML = presetsHtml + sortBtnHtml + groupsHtml + dataHtml;

    body.querySelectorAll('[data-st-preset]').forEach(btn => {
      btn.addEventListener('click', () => {
        S.applyPreset(btn.dataset.stPreset);
        renderDrawer();
      });
    });

    body.querySelectorAll('[data-mod-toggle]').forEach(sw => {
      sw.addEventListener('click', () => {
        const id = sw.dataset.modToggle;
        S.setModuleEnabled(id, !S.isEnabled(id));
        renderDrawer();
      });
    });

    body.querySelector('#stEnterSortMode')?.addEventListener('click', () => {
      document.getElementById('blocksDrawer')?.close();
      S.setSortingMode(!S.sortingMode);
    });

    body.querySelector('#stLoadDemoBtn')?.addEventListener('click', () => { S.loadDemoData(); renderDrawer(); });
    body.querySelector('#stClearDemoBtn')?.addEventListener('click', () => { S.clearDemoData(); renderDrawer(); });
    body.querySelector('#stImportMainBtn')?.addEventListener('click', () => { S.importFromMainReadOnly(); renderDrawer(); });
    body.querySelector('#stExportBtn')?.addEventListener('click', () => S.exportJson());
    body.querySelector('#stImportFile')?.addEventListener('change', e => {
      S.importJsonFile(e.target.files?.[0]);
      e.target.value = '';
    });
  }

  function syncChromeLabels() {
    const { L, icon } = S;
    document.documentElement.lang = S.state.lang === 'en' ? 'en' : 'zh-CN';
    const setText = (id, zh, en) => { const el = document.getElementById(id); if (el) el.textContent = L(zh, en); };
    setText('stBrandTitle', '健身积木', 'Workout Blocks');
    setText('stBrandSub', '极简起步 · 按需拓展', 'Minimal first · Build as needed');
    setText('stBackMainLink', '主版', 'Main');
    setText('stBlocksBtnLabel', '拓展板块', 'Blocks');
    setText('sortModeHint', '按住卡片左侧抓手上下拖动，或点箭头调整首屏顺序', 'Drag grip or tap arrows to reorder home blocks');
    setText('exitSortModeBtn', '完成排序', 'Done');
    setText('stClearDraftBtn', '清空', 'Clear');
    setText('stFinishBtn', '完成本次训练', 'Finish session');
    setText('blocksDrawerTitle', '积木工坊 · 自定义板块', 'Blocks Studio');
    setText('blocksDrawerSub', '关闭板块只隐藏界面，不会删除你的任何训练记录', 'Hiding a block never deletes your saved logs');

    const icoEl = document.getElementById('stBlocksBtnIcon');
    if (icoEl) icoEl.innerHTML = icon('grid');

    const enabledCount = Object.values(S.state.layout.enabled).filter(Boolean).length;
    const countEl = document.getElementById('stBlocksCount');
    if (countEl) countEl.textContent = String(enabledCount);

    document.querySelectorAll('[data-st-lang]').forEach(btn => {
      btn.classList.toggle('active', btn.dataset.stLang === S.state.lang);
    });
  }

  function finishSession() {
    const { L } = S;
    const valid = (S.state.draft.exercises || []).filter(e => e.name.trim() || (e.sets || []).some(s => s.weight || s.reps || s.seconds || s.done));
    if (!valid.length) {
      S.showToast(L('请先添加并填写至少一个动作', 'Add at least one exercise first'));
      return;
    }
    valid.forEach(ex => {
      (ex.sets || []).forEach(s => {
        if (!s.done && (s.weight || s.reps || s.seconds)) s.done = true;
      });
      if (ex.tips && ex.name.trim()) {
        const k = S.cleanName(ex.name);
        S.state.vault[k] = {
          ...(S.state.vault[k] || {}),
          name: ex.name.trim(),
          tips: ex.tips.trim(),
          catalogId: ex.catalogId || S.state.vault[k]?.catalogId || '',
          muscleGroup: ex.muscleGroup || S.state.vault[k]?.muscleGroup || '',
          updatedAt: S.state.draft.date || S.localDateStr()
        };
      }
    });
    const session = {
      id: 'blk-' + Date.now(),
      date: S.state.draft.date || S.localDateStr(),
      duration: S.state.draft.duration || '',
      notes: S.state.draft.notes || '',
      feel: S.state.draft.feel || {},
      exercises: valid
    };
    S.state.sessions.unshift(session);
    S.state.sessions.sort((a, b) => String(b.date || '').localeCompare(String(a.date || '')));
    S.state.draft = S.blankDraft();
    S.saveState();
    S.notify();
    S.showToast(L('本次训练已保存', 'Session saved'));
  }

  function renderAll() {
    syncChromeLabels();
    renderWorkspace();
    if (document.getElementById('blocksDrawer')?.open) renderDrawer();
  }

  S.subscribe(renderAll);

  document.querySelectorAll('[data-st-lang]').forEach(btn => {
    btn.addEventListener('click', () => S.setLang(btn.dataset.stLang));
  });

  document.getElementById('openBlocksDrawerBtn')?.addEventListener('click', () => {
    renderDrawer();
    document.getElementById('blocksDrawer')?.showModal();
  });

  document.getElementById('closeBlocksDrawerBtn')?.addEventListener('click', () => {
    document.getElementById('blocksDrawer')?.close();
  });

  document.getElementById('blocksDrawer')?.addEventListener('click', e => {
    if (e.target === e.currentTarget) e.currentTarget.close();
  });

  document.getElementById('closeToolModalBtn')?.addEventListener('click', () => S.closeToolModal());
  document.getElementById('stToolModal')?.addEventListener('click', e => {
    if (e.target === e.currentTarget) S.closeToolModal();
  });

  document.getElementById('exitSortModeBtn')?.addEventListener('click', () => S.setSortingMode(false));

  document.getElementById('stClearDraftBtn')?.addEventListener('click', () => {
    S.state.draft = S.blankDraft();
    S.saveState();
    S.notify();
    S.showToast(S.L('已清空当前草稿', 'Cleared draft'));
  });

  document.getElementById('stFinishBtn')?.addEventListener('click', finishSession);

  renderAll();
})();
