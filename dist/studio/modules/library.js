(() => {
  'use strict';
  const S = window.Studio;

  const GROUP_ZH = { chest: '胸', back: '背', legs: '腿', glutes: '臀', shoulders: '肩', biceps: '二头', triceps: '三头', core: '腹/核心', calves: '小腿', forearms: '前臂' };
  const GROUP_EN = { chest: 'Chest', back: 'Back', legs: 'Legs', glutes: 'Glutes', shoulders: 'Shoulders', biceps: 'Biceps', triceps: 'Triceps', core: 'Core', calves: 'Calves', forearms: 'Forearms' };

  function openLibraryModal(initialTab) {
    const { L, icon, escapeHtml } = S;
    S.openToolModal({
      title: L('3D 动作库 & 固定器械', '3D Library & Machines'),
      sub: L('中英文即时检索，点击即可加入今日训练', 'Bilingual search — tap to add to today'),
      html:
        '<div style="display:flex;gap:8px;">' +
          '<button type="button" class="st-pill-btn' + (initialTab !== 'machines' ? ' active' : '') + '" data-lib-tab="catalog">' + icon('search') + ' <span>' + L('3D 动作库', '3D Catalog') + '</span></button>' +
          '<button type="button" class="st-pill-btn' + (initialTab === 'machines' ? ' active' : '') + '" data-lib-tab="machines">' + icon('dumbbell') + ' <span>' + L('固定器械图鉴', 'Machines') + '</span></button>' +
        '</div>' +
        '<input id="stLibSearch" class="st-input" type="search" placeholder="' + L('搜中英文动作或器械，如：高位下拉、lat pulldown、蝴蝶机', 'Search ZH/EN exercise or machine…') + '">' +
        '<div id="stLibFilters" class="st-data-actions"></div>' +
        '<div id="stLibList" class="st-list"><div class="st-empty">' + L('按需加载动作库数据中…', 'Loading catalog on demand…') + '</div></div>',
      async onMount(body) {
        let tab = initialTab === 'machines' ? 'machines' : 'catalog';
        let activeGroup = '';
        let activeBrand = '';
        const listEl = body.querySelector('#stLibList');
        const filterEl = body.querySelector('#stLibFilters');
        const searchEl = body.querySelector('#stLibSearch');

        async function ensureData() {
          try {
            if (tab === 'catalog') await S.loadScriptOnce('../catalog-data.js?v=20261213_v48');
            else await S.loadScriptOnce('../machines-data.js?v=20261202_v38');
          } catch (err) {
            listEl.innerHTML = '<div class="st-empty">' + escapeHtml(err.message) + '</div>';
            return false;
          }
          return true;
        }

        function renderFilters() {
          if (tab === 'catalog') {
            filterEl.innerHTML = ['','chest','back','glutes','legs','shoulders','core'].map(g =>
              '<button type="button" class="st-pill-btn' + (activeGroup === g ? ' active' : '') + '" data-f-group="' + g + '">' + escapeHtml(g ? L(GROUP_ZH[g], GROUP_EN[g]) : L('全部', 'All')) + '</button>'
            ).join('');
            filterEl.querySelectorAll('[data-f-group]').forEach(b => b.addEventListener('click', () => { activeGroup = b.dataset.fGroup; renderFilters(); renderItems(); }));
          } else {
            const brands = [...new Set((window.WORKOUT_MACHINES || []).map(m => m.brand).filter(Boolean))];
            filterEl.innerHTML = [''].concat(brands).map(br =>
              '<button type="button" class="st-pill-btn' + (activeBrand === br ? ' active' : '') + '" data-f-brand="' + escapeHtml(br) + '">' + escapeHtml(br || L('全部品牌', 'All brands')) + '</button>'
            ).join('');
            filterEl.querySelectorAll('[data-f-brand]').forEach(b => b.addEventListener('click', () => { activeBrand = b.dataset.fBrand; renderFilters(); renderItems(); }));
          }
        }

        function renderItems() {
          const q = (searchEl?.value || '').trim().toLowerCase();
          if (tab === 'catalog') {
            const cat = window.WORKOUT_CATALOG || [];
            const rows = cat.filter(item => {
              if (activeGroup && item.group !== activeGroup) return false;
              if (!q) return true;
              return (item.zh + ' ' + item.name + ' ' + item.equipment + ' ' + item.target).toLowerCase().includes(q);
            }).slice(0, 40);
            if (!rows.length) { listEl.innerHTML = '<div class="st-empty">' + L('没有匹配的动作，试试换个关键词', 'No matching exercises') + '</div>'; return; }
            listEl.innerHTML = rows.map(item => {
              const name = L(item.zh || item.name, item.name);
              return '<div class="st-list-card">' +
                '<div class="st-list-meta"><strong>' + escapeHtml(name) + '</strong><small>' + escapeHtml((item.zh && item.name ? item.name + ' · ' : '') + (item.equipment || '')) + '</small></div>' +
                '<button type="button" class="st-btn-secondary st-btn-sm" data-pick-cat="' + escapeHtml(item.id) + '">' + icon('plus') + ' <span>' + L('加入', 'Add') + '</span></button>' +
              '</div>';
            }).join('');
            listEl.querySelectorAll('[data-pick-cat]').forEach(btn => {
              btn.addEventListener('click', () => {
                const it = (window.WORKOUT_CATALOG || []).find(c => c.id === btn.dataset.pickCat);
                if (!it) return;
                S.addExerciseToDraft({ name: L(it.zh || it.name, it.name), catalogId: it.id, muscleGroup: it.group || '' });
                S.closeToolModal();
              });
            });
          } else {
            const ms = window.WORKOUT_MACHINES || [];
            const rows = ms.filter(m => {
              if (activeBrand && m.brand !== activeBrand) return false;
              if (!q) return true;
              const txt = [m.zh, m.en, m.brand, ...(m.aliases || []), ...(m.exercises || []).map(e => e.zh + ' ' + e.en)].join(' ').toLowerCase();
              return txt.includes(q);
            }).slice(0, 30);
            if (!rows.length) { listEl.innerHTML = '<div class="st-empty">' + L('没有匹配的固定器械', 'No matching machines') + '</div>'; return; }
            listEl.innerHTML = rows.map((m, idx) => {
              const exButtons = (m.exercises || []).map((ex, eIdx) =>
                '<button type="button" class="st-pill-btn" data-m-pick="' + idx + ':' + eIdx + '">' + icon('plus') + ' <span>' + escapeHtml(L(ex.zh, ex.en)) + '</span></button>'
              ).join('');
              return '<div class="st-ex-card" data-m-card="' + idx + '">' +
                '<div style="display:flex;gap:10px;align-items:center;">' +
                  '<img class="st-thumb" src="../' + escapeHtml(m.img) + '" alt="' + escapeHtml(m.zh) + '" loading="lazy">' +
                  '<div class="st-list-meta"><strong>' + escapeHtml(L(m.zh, m.en)) + '</strong><small>' + escapeHtml(m.brand + ' · ' + L(m.musclesZh || '', m.musclesEn || '')) + '</small></div>' +
                '</div>' +
                (m.setupZh ? '<div style="font-size:11.5px;color:var(--muted);">' + escapeHtml(L(m.setupZh, m.setupEn)) + '</div>' : '') +
                '<div class="st-data-actions">' + exButtons + '</div>' +
              '</div>';
            }).join('');
            listEl.querySelectorAll('[data-m-pick]').forEach(btn => {
              btn.addEventListener('click', () => {
                const [rIdx, eIdx] = btn.dataset.mPick.split(':').map(Number);
                const m = rows[rIdx];
                const ex = m?.exercises?.[eIdx];
                if (!ex) return;
                S.addExerciseToDraft({
                  name: L(ex.zh, ex.en),
                  catalogId: ex.catalogId || '',
                  muscleGroup: m.group || '',
                  tips: L(ex.noteZh || '', ex.noteEn || '')
                });
                S.closeToolModal();
              });
            });
          }
        }

        body.querySelectorAll('[data-lib-tab]').forEach(btn => {
          btn.addEventListener('click', async () => {
            tab = btn.dataset.libTab;
            body.querySelectorAll('[data-lib-tab]').forEach(b => b.classList.toggle('active', b === btn));
            if (await ensureData()) { renderFilters(); renderItems(); }
          });
        });

        searchEl?.addEventListener('input', () => renderItems());
        if (await ensureData()) { renderFilters(); renderItems(); }
      }
    });
  }

  S.registerModule({
    id: 'library',
    group: 'track',
    slot: 'tool',
    icon: 'dumbbell',
    titleZh: '动作库 / 器械图鉴',
    titleEn: 'Library & Machines',
    descZh: '按需加载 1300+ 动作库与 5 大品牌固定器械图鉴',
    descEn: 'Lazy-loads 1,300+ exercises & gym machine photos',
    openModal: () => openLibraryModal('catalog')
  });
})();
