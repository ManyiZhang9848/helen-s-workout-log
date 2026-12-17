(() => {
  'use strict';
  const S = window.Studio;

  function openRecommendModal() {
    const { L, icon, escapeHtml } = S;
    const p = S.state.prefs;

    S.openToolModal({
      title: L('今日推荐 & 器械偏好', 'Smart Picks & Gym Gear'),
      sub: L('先选你所在健身房拥有的器械与想练部位，按你的条件生成 4 个动作', 'Pick your available equipment & focus to generate 4 exercises'),
      html:
        '<div class="st-field"><label>' + L('健身房可用器械', 'Available Gym Equipment') + '</label>' +
          '<div class="st-chip-group" id="stGearChips">' +
            '<button type="button" class="st-chip' + (!p.noBarbell ? ' active' : '') + '" data-gear="barbell">' + L('杠铃', 'Barbell') + '</button>' +
            '<button type="button" class="st-chip' + (p.hasSmith ? ' active' : '') + '" data-gear="smith">' + L('史密斯机', 'Smith machine') + '</button>' +
            '<button type="button" class="st-chip' + (p.hasDumbbell ? ' active' : '') + '" data-gear="dumbbell">' + L('哑铃', 'Dumbbell') + '</button>' +
            '<button type="button" class="st-chip' + (p.hasCable ? ' active' : '') + '" data-gear="cable">' + L('龙门架/绳索', 'Cable') + '</button>' +
            '<button type="button" class="st-chip' + (p.hasMachines ? ' active' : '') + '" data-gear="machine">' + L('固定器械', 'Machines') + '</button>' +
          '</div>' +
        '</div>' +
        '<div class="st-field"><label>' + L('今天想练哪个部位？', 'Target Focus Today') + '</label>' +
          '<div class="st-chip-group" id="stFocusChips">' +
            '<button type="button" class="st-chip active" data-focus="glutes_legs">' + L('臀腿', 'Glutes & Legs') + '</button>' +
            '<button type="button" class="st-chip" data-focus="back">' + L('背部', 'Back') + '</button>' +
            '<button type="button" class="st-chip" data-focus="chest_shoulders">' + L('胸与肩', 'Chest & Shoulders') + '</button>' +
            '<button type="button" class="st-chip" data-focus="full">' + L('全身综合', 'Full Body') + '</button>' +
          '</div>' +
        '</div>' +
        '<button type="button" class="st-btn-primary" id="stRunRecBtn">' + icon('sparkles') + ' <span>' + L('一键生成今日 4 个动作', 'Generate 4 Exercises') + '</span></button>',
      onMount(body) {
        let focus = 'glutes_legs';
        body.querySelectorAll('[data-gear]').forEach(btn => {
          btn.addEventListener('click', () => {
            const g = btn.dataset.gear;
            if (g === 'barbell') S.state.prefs.noBarbell = !S.state.prefs.noBarbell;
            if (g === 'smith') S.state.prefs.hasSmith = !S.state.prefs.hasSmith;
            if (g === 'dumbbell') S.state.prefs.hasDumbbell = !S.state.prefs.hasDumbbell;
            if (g === 'cable') S.state.prefs.hasCable = !S.state.prefs.hasCable;
            if (g === 'machine') S.state.prefs.hasMachines = !S.state.prefs.hasMachines;
            btn.classList.toggle('active');
            S.saveState();
          });
        });
        body.querySelectorAll('[data-focus]').forEach(btn => {
          btn.addEventListener('click', () => {
            focus = btn.dataset.focus;
            body.querySelectorAll('[data-focus]').forEach(b => b.classList.toggle('active', b === btn));
          });
        });
        body.querySelector('#stRunRecBtn')?.addEventListener('click', async () => {
          await S.loadScriptOnce('../catalog-data.js?v=20261213_v48');
          const cat = window.WORKOUT_CATALOG || [];
          const prefs = S.state.prefs;
          const allowEq = eq => {
            if (eq === 'barbell' && prefs.noBarbell) return false;
            if (eq === 'smith machine' && !prefs.hasSmith) return false;
            if (eq === 'dumbbell' && !prefs.hasDumbbell) return false;
            if (eq === 'cable' && !prefs.hasCable) return false;
            if (eq === 'leverage machine' && !prefs.hasMachines) return false;
            return true;
          };
          const groups = focus === 'glutes_legs' ? ['glutes', 'legs']
            : focus === 'back' ? ['back']
            : focus === 'chest_shoulders' ? ['chest', 'shoulders']
            : ['glutes', 'back', 'chest', 'shoulders'];
          const picked = [];
          groups.forEach(g => {
            const matches = cat.filter(c => c.group === g && c.zh && allowEq(c.equipment));
            for (const c of matches) {
              if (!picked.some(x => x.id === c.id) && picked.length < 4) {
                picked.push(c);
                if (groups.length > 1) break;
              }
            }
          });
          let safety = 0;
          while (picked.length < 4 && safety < cat.length) {
            const c = cat[safety++];
            if (groups.includes(c.group) && c.zh && allowEq(c.equipment) && !picked.some(x => x.id === c.id)) picked.push(c);
          }
          picked.slice(0, 4).forEach(it => S.addExerciseToDraft({ name: L(it.zh || it.name, it.name), catalogId: it.id, muscleGroup: it.group || '' }));
          S.closeToolModal();
        });
      }
    });
  }

  function extractShare(raw) {
    const text = String(raw || '').trim();
    const urlMatch = text.match(/https?:\/\/[^\s"'<>]+/i);
    const url = urlMatch ? urlMatch[0].replace(/[),.;!?]+$/, '') : '';
    const platform = /xhslink\.com|xiaohongshu/i.test(url) ? '小红书'
      : /douyin\.com/i.test(url) ? '抖音'
      : /bilibili\.com|b23\.tv/i.test(url) ? 'B站'
      : /youtube\.com|youtu\.be/i.test(url) ? 'YouTube' : (url ? '视频链接' : '');
    const phrase = text
      .replace(/https?:\/\/[^\s]+/gi, ' ')
      .replace(/小红书|复制本条信息|打开.*?查看|长按复制|抖音搜索|【|】|「|」|！|!|#|@\S+/g, ' ')
      .replace(/\s+/g, ' ')
      .trim()
      .slice(0, 36);
    return { url, platform, phrase };
  }

  function openClipEvalModal() {
    const { L, icon, escapeHtml } = S;
    S.openToolModal({
      title: L('网传动作适配评估', 'Video / Clip Fit Check'),
      sub: L('粘贴小红书/抖音/B站分享文案或动作名，结合你的器械配置测适不适合', 'Paste a share link/caption to check equipment fit & alternatives'),
      html:
        '<div class="st-field"><label for="stClipShare">' + L('分享文案或视频链接', 'Share caption or URL') + '</label>' +
          '<textarea id="stClipShare" class="st-textarea" placeholder="' + L('例：姐妹必练杠铃硬拉！超翘臀 http://xhslink.com/...', 'Paste caption + link or exercise name…') + '"></textarea>' +
        '</div>' +
        '<div class="st-field"><label for="stClipKeyword">' + L('识别动作关键词（可微调）', 'Exercise keyword (editable)') + '</label>' +
          '<input id="stClipKeyword" class="st-input" type="text" placeholder="' + L('如：杠铃硬拉 / 高位下拉 / 臀推', 'e.g. barbell deadlift / hip thrust') + '">' +
        '</div>' +
        '<button type="button" class="st-btn-primary" id="stRunClipBtn">' + icon('search') + ' <span>' + L('立即评估适不适合我', 'Check Fit Now') + '</span></button>' +
        '<div id="stClipOut"></div>',
      onMount(body) {
        const shareEl = body.querySelector('#stClipShare');
        const kwEl = body.querySelector('#stClipKeyword');
        const outEl = body.querySelector('#stClipOut');

        shareEl?.addEventListener('input', () => {
          const info = extractShare(shareEl.value);
          if (kwEl && info.phrase && !kwEl.dataset.edited) kwEl.value = info.phrase;
        });
        kwEl?.addEventListener('input', () => { kwEl.dataset.edited = kwEl.value.trim() ? '1' : ''; });

        body.querySelector('#stRunClipBtn')?.addEventListener('click', async () => {
          const info = extractShare(shareEl?.value || '');
          const kw = (kwEl?.value || '').trim() || info.phrase;
          if (!kw) { S.showToast(L('请先粘贴分享文案或输入动作关键词', 'Enter a caption or exercise keyword first')); return; }

          await S.loadScriptOnce('../catalog-data.js?v=20261213_v48');
          const cat = window.WORKOUT_CATALOG || [];
          const tokens = kw.toLowerCase().split(/\s+/).filter(Boolean);
          const match = cat.find(c => tokens.every(t => (c.zh + ' ' + c.name).toLowerCase().includes(t)))
            || cat.find(c => (c.zh && kw.includes(c.zh)) || (c.zh && c.zh.includes(kw)))
            || cat.find(c => tokens.some(t => t.length > 1 && (c.zh + ' ' + c.name).toLowerCase().includes(t)))
            || null;

          const displayName = match ? L(match.zh || match.name, match.name) : kw;
          const eq = match?.equipment || (/杠铃|barbell/i.test(kw) ? 'barbell' : /哑铃|dumbbell/i.test(kw) ? 'dumbbell' : '');
          const isNoBarbell = S.state.prefs.noBarbell && eq === 'barbell';

          let swapItem = null;
          if (isNoBarbell) {
            const targetGrp = match?.group || 'glutes';
            swapItem = cat.find(c => c.group === targetGrp && c.zh && (c.equipment === 'dumbbell' || c.equipment === 'smith machine' || c.equipment === 'leverage machine')) || null;
          }

          let activeItem = match;
          let activeName = displayName;

          function renderResult() {
            const needsSwap = S.state.prefs.noBarbell && (activeItem?.equipment === 'barbell' || (!activeItem && /杠铃|barbell/i.test(activeName)));
            const swapName = swapItem ? L(swapItem.zh || swapItem.name, swapItem.name) : '';
            outEl.innerHTML =
              '<div class="st-verdict' + (needsSwap ? ' is-swap' : '') + '">' +
                '<div class="st-verdict-badge">' + icon(needsSwap ? 'swap' : 'checkCircle') + ' <span>' +
                  escapeHtml(needsSwap && swapName ? L('器械受限 · 建议换成「' + swapName + '」', 'Swap recommended → "' + swapName + '"') : L('适合当前配置 · 可加入训练', 'Good fit for your setup')) +
                '</span></div>' +
                '<div style="font-size:13px;font-weight:750;">' + escapeHtml(activeName) + (info.platform ? ' · <small style="color:var(--muted);">' + escapeHtml(info.platform) + '</small>' : '') + '</div>' +
                (needsSwap && swapItem ? '<button type="button" class="st-btn-secondary st-btn-sm" id="stClipSwapBtn">' + icon('swap') + ' <span>' + escapeHtml(L('换看「' + swapName + '」', 'Use "' + swapName + '"')) + '</span></button>' : '') +
              '</div>' +
              '<div class="st-data-actions" style="margin-top:8px;">' +
                '<button type="button" class="st-btn-primary st-btn-sm" id="stClipAddBtn">' + icon('plus') + ' <span>' + L('加入今日训练', 'Add to today') + '</span></button>' +
                '<button type="button" class="st-btn-ghost st-btn-sm" id="stClipSaveBtn">' + icon('star') + ' <span>' + L('存进动作宝典', 'Save to playbook') + '</span></button>' +
              '</div>';

            outEl.querySelector('#stClipSwapBtn')?.addEventListener('click', () => {
              activeItem = swapItem;
              activeName = swapName;
              renderResult();
            });
            outEl.querySelector('#stClipAddBtn')?.addEventListener('click', () => {
              S.addExerciseToDraft({ name: activeName, catalogId: activeItem?.id || '', muscleGroup: activeItem?.group || '' });
              S.closeToolModal();
            });
            outEl.querySelector('#stClipSaveBtn')?.addEventListener('click', () => {
              S.state.vault[S.cleanName(activeName)] = {
                name: activeName,
                catalogId: activeItem?.id || '',
                muscleGroup: activeItem?.group || '',
                tips: S.state.vault[S.cleanName(activeName)]?.tips || '',
                ...(info.url ? { videoUrl: info.url } : {}),
                updatedAt: S.localDateStr()
              };
              if (!S.isEnabled('playbook')) S.setModuleEnabled('playbook', true);
              else { S.saveState(); S.notify(); }
              S.showToast(L('已存进动作宝典', 'Saved to playbook'));
            });
          }

          renderResult();
        });
      }
    });
  }

  S.registerModule({
    id: 'recommend',
    group: 'smart',
    slot: 'tool',
    icon: 'sparkles',
    titleZh: '今日推荐与器械偏好',
    titleEn: 'Smart Picks & Prefs',
    descZh: '按健身房真实可用器械，一键生成 4 动作训练菜单',
    descEn: 'Generate 4 exercises matched to your gym equipment',
    openModal: openRecommendModal
  });

  S.registerModule({
    id: 'clipEval',
    group: 'smart',
    slot: 'tool',
    icon: 'search',
    titleZh: '网传动作适配评估',
    titleEn: 'Video Fit Check',
    descZh: '粘贴小红书/抖音/B站动作链接，快速判断并换平替',
    descEn: 'Check social video links & find gym equipment swaps',
    openModal: openClipEvalModal
  });
})();
