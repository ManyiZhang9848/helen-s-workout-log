(() => {
  'use strict';
  const app = () => window.workoutApp;
  const catalog = window.WORKOUT_CATALOG || [];
  const body = window.WORKOUT_BODY || {};
  const groupsZh = {chest:'胸',back:'背',legs:'腿',glutes:'臀',shoulders:'肩',biceps:'二头',triceps:'三头',core:'腹部',calves:'小腿',forearms:'前臂'};
  const groupsEn = {chest:'Chest',back:'Back',legs:'Legs',glutes:'Glutes',shoulders:'Shoulders',biceps:'Biceps',triceps:'Triceps',core:'Core',calves:'Calves',forearms:'Forearms'};
  // 肌群与器械名称随语言模式动态更新
  let groups = {};
  let equipment = {};
  function refreshLocaleMaps() {
    groups = Object.fromEntries(Object.keys(groupsZh).map(key => [key, I18N.term(groupsZh[key], groupsEn[key])]));
    equipment = Object.fromEntries(Object.keys(equipmentZh).map(key => [key, I18N.term(equipmentZh[key], equipmentEn[key])]));
  }
  const muscleGroups = {
    'chest':'chest','pectorals':'chest','serratus anterior':'chest',
    'back':'back','lats':'back','upper back':'back','middle back':'back','lower back':'back','traps':'back','spine':'back',
    'legs':'legs','quadriceps':'legs','quads':'legs','hamstrings':'legs','adductors':'legs',
    'glutes':'glutes','abductors':'glutes',
    'shoulders':'shoulders','delts':'shoulders','levator scapulae':'shoulders',
    'biceps':'biceps','triceps':'triceps','arms':'biceps',
    'core':'core','abdominals':'core','abs':'core','waist':'core',
    'calves':'calves',
    'forearms':'forearms'
  };
  const equipmentZh = {'barbell':'杠铃','dumbbell':'哑铃','cable':'绳索','leverage machine':'器械','smith machine':'史密斯机','body weight':'自重','kettlebell':'壶铃','band':'弹力带','ez barbell':'曲杆','wheel roller':'健腹轮','trap bar':'六角杠铃','rope':'战绳/绳索','assisted':'辅助器械','medicine ball':'药球/健身球'};
  const equipmentEn = {'barbell':'Barbell','dumbbell':'Dumbbell','cable':'Cable','leverage machine':'Machine','smith machine':'Smith machine','body weight':'Body weight','kettlebell':'Kettlebell','band':'Band','ez barbell':'EZ bar','wheel roller':'Ab wheel','trap bar':'Trap bar','rope':'Rope','assisted':'Assisted','medicine ball':'Medicine ball'};
  refreshLocaleMaps();
  const aliases = {'高位下拉':'0150','宽握高位下拉':'0200','坐姿划船':'0861','坐姿绳索划船':'0861','杠铃卧推':'0025','杠铃深蹲':'0043','杠铃硬拉':'0032','引体向上':'0652','俯卧撑':'0662','罗马尼亚硬拉':'0085'};
  const clean = text => String(text || '').trim().toLowerCase().replace(/\s+/g,'');
  const CDN_BASE = 'https://testingcf.jsdelivr.net/gh/hasaneyldrm/exercises-dataset@main/';
  function matchExercise(ex) {
    return catalog.find(item => item.id === ex.catalogId) || catalog.find(item => clean(item.zh) === clean(ex.name) || clean(item.name) === clean(ex.name) || item.id === aliases[ex.name]);
  }
  // ---------- 细分肌肉 ----------
  // 每块肌肉：中英文名、所属大肌群（宝典分类、动作库筛选用）、选择器里的分区、在人体图上对应的部位。
  // parts: [视图, 部位 slug, 路径下标（省略 = 整块）, 裁切（'upper' / 'lower' 只点亮上半或下半）]
  // 人体图里肩、臀本来就分成前后 / 上下几块路径；胸只有一整块，按高度切成上胸和中下胸。
  const MUSCLES = {
    upper_chest: { zh:'上胸', en:'Upper chest', group:'chest', area:'chest', parts:[['front','chest',null,'upper']] },
    mid_chest:   { zh:'中下胸', en:'Mid/lower chest', group:'chest', area:'chest', parts:[['front','chest',null,'lower']] },
    front_delt:  { zh:'前束', en:'Front delt', group:'shoulders', area:'shoulders', parts:[['front','deltoids',[1,3]]] },
    side_delt:   { zh:'中束', en:'Side delt', group:'shoulders', area:'shoulders', parts:[['front','deltoids',[0,2]]] },
    rear_delt:   { zh:'后束', en:'Rear delt', group:'shoulders', area:'shoulders', parts:[['back','deltoids']] },
    lats:        { zh:'背阔肌', en:'Lats', group:'back', area:'back', parts:[['back','upper-back']] },
    traps:       { zh:'斜方肌', en:'Traps', group:'back', area:'back', parts:[['front','trapezius'],['back','trapezius']] },
    lower_back:  { zh:'下背', en:'Lower back', group:'back', area:'back', parts:[['back','lower-back']] },
    biceps:      { zh:'二头', en:'Biceps', group:'biceps', area:'arms', parts:[['front','biceps']] },
    triceps:     { zh:'三头', en:'Triceps', group:'triceps', area:'arms', parts:[['front','triceps'],['back','triceps']] },
    forearms:    { zh:'前臂', en:'Forearms', group:'forearms', area:'arms', parts:[['front','forearm'],['back','forearm']] },
    abs:         { zh:'腹肌', en:'Abs', group:'core', area:'core', parts:[['front','abs']] },
    obliques:    { zh:'腹斜肌', en:'Obliques', group:'core', area:'core', parts:[['front','obliques']] },
    glute_med:   { zh:'臀中肌', en:'Glute med', group:'glutes', area:'glutes', parts:[['back','gluteal',[0,3]]] },
    glute_max:   { zh:'臀大肌', en:'Glute max', group:'glutes', area:'glutes', parts:[['back','gluteal',[1,2]]] },
    quads:       { zh:'股四头', en:'Quads', group:'legs', area:'legs', parts:[['front','quadriceps']] },
    hamstrings:  { zh:'腘绳肌', en:'Hamstrings', group:'legs', area:'legs', parts:[['back','hamstring']] },
    adductors:   { zh:'内收肌', en:'Adductors', group:'legs', area:'legs', parts:[['front','adductors'],['back','adductors']] },
    calves:      { zh:'小腿', en:'Calves', group:'calves', area:'legs', parts:[['front','calves'],['front','tibialis'],['back','calves']] }
  };
  const AREAS = [['chest','胸','Chest'],['shoulders','肩','Shoulders'],['back','背','Back'],['arms','手臂','Arms'],['core','核心','Core'],['glutes','臀','Glutes'],['legs','腿','Legs']];
  const CHEST_SPLIT_Y = 362; // 人体图里胸肌路径的 y 范围约 319–433，上面约 40% 算上胸
  const GROUP_DEFAULT = { chest:['mid_chest'], back:['lats'], legs:['quads','hamstrings'], glutes:['glute_max'], shoulders:['side_delt'], biceps:['biceps'], triceps:['triceps'], core:['abs'], calves:['calves'], forearms:['forearms'] };
  const muscleName = key => I18N.term(MUSCLES[key].zh, MUSCLES[key].en);
  const parseMuscles = value => String(value || '').split(',').map(key => key.trim()).filter(key => MUSCLES[key]);
  const parseGroups = value => String(value || '').split(',').map(key => key.trim()).filter(key => groupsZh[key]);
  const uniqueGroups = keys => keys.map(key => MUSCLES[key].group).filter((group, index, list) => list.indexOf(group) === index);
  // 按动作库的目标肌和动作名推断具体练到哪几块肌肉
  function autoMuscles(m) {
    if (!m) return [];
    const name = m.name.toLowerCase(), out = [];
    const add = (...keys) => keys.forEach(key => { if (MUSCLES[key] && !out.includes(key)) out.push(key); });
    const has = re => re.test(name);
    switch (m.target) {
      case 'pectorals': add(has(/incline/) ? 'upper_chest' : 'mid_chest'); break;
      case 'serratus anterior': add('mid_chest'); break;
      case 'delts':
        if (has(/rear|reverse fly|face pull|y raise/)) add('rear_delt');
        else if (has(/lateral|side raise|upright row/)) add('side_delt');
        else if (has(/front raise|front plate/)) add('front_delt');
        else if (has(/press|arnold|military|push/)) add('front_delt', 'side_delt');
        else add('side_delt');
        break;
      case 'lats': add('lats'); break;
      case 'upper back': add('lats'); if (has(/shrug|face pull|high row|upright/)) add('traps'); break;
      case 'traps': case 'levator scapulae': add('traps'); break;
      case 'spine': add('lower_back'); break;
      case 'biceps': add('biceps'); if (has(/hammer|reverse|zottman/)) add('forearms'); break;
      case 'triceps': add('triceps'); break;
      case 'forearms': add('forearms'); break;
      case 'abs':
        if (m.id === '0756' || /smith hip (raise|thrust)|hip thrust/i.test(name)) add('glute_max', 'hamstrings');
        else add(has(/twist|oblique|side|russian|wood ?chop|windshield|rotation/) ? 'obliques' : 'abs');
        break;
      case 'abductors': add('glute_med'); break;
      case 'adductors': add('adductors'); break;
      case 'quads': add('quads'); break;
      case 'hamstrings': add('hamstrings'); break;
      case 'calves': add('calves'); break;
      case 'glutes': add(has(/abduct|clam|side lying|lateral walk|fire hydrant|side kick|side step/) ? 'glute_med' : 'glute_max'); break;
    }
    // 下肢复合动作：除了目标肌，同时发力的主要肌肉也算上
    if (has(/squat|lunge|leg press|split|step-up|step up|hack|pistol/)) add('quads', 'glute_max');
    if (has(/deadlift|good morning|romanian|stiff.leg/)) add('hamstrings', 'glute_max');
    if (has(/sumo/)) add('adductors');
    if (has(/^barbell deadlift$/)) add('lower_back');
    if (!out.length && GROUP_DEFAULT[m.group]) add(...GROUP_DEFAULT[m.group]);
    return out;
  }
  // 单动作主练肌（primary）与协同辅助肌（secondary）区分：结合动作库 target 与动作类型推断
  function splitPrimarySecondary(m) {
    if (!m) return { primary: [], secondary: [] };
    const name = String(m.name || '').toLowerCase();
    const has = re => re.test(name);
    const primary = [];
    const secondary = [];
    const pushP = (...ks) => ks.forEach(k => { if (MUSCLES[k] && !primary.includes(k)) primary.push(k); });
    const pushS = (...ks) => ks.forEach(k => { if (MUSCLES[k] && !primary.includes(k) && !secondary.includes(k)) secondary.push(k); });
    switch (m.target) {
      case 'pectorals':
        pushP(has(/incline/) ? 'upper_chest' : 'mid_chest');
        if (has(/press|push-up|push up|dip/)) pushS('front_delt', 'triceps');
        else if (has(/fly|cross-over|pec/)) pushS('front_delt');
        break;
      case 'serratus anterior':
        pushP('mid_chest');
        pushS('abs');
        break;
      case 'delts':
        if (has(/rear|reverse fly|face pull|y raise/)) { pushP('rear_delt'); pushS('traps', 'lats'); }
        else if (has(/lateral|side raise|upright row/)) { pushP('side_delt'); pushS('traps', 'front_delt'); }
        else if (has(/front raise|front plate/)) { pushP('front_delt'); pushS('upper_chest'); }
        else if (has(/press|arnold|military|push/)) { pushP('front_delt', 'side_delt'); pushS('triceps', 'traps'); }
        else pushP('side_delt');
        break;
      case 'lats':
        pushP('lats');
        pushS('biceps', 'rear_delt', 'traps');
        break;
      case 'upper back':
        pushP('lats');
        if (has(/shrug|face pull|high row|upright/)) pushP('traps');
        else pushS('traps');
        pushS('rear_delt', 'biceps');
        break;
      case 'traps': case 'levator scapulae':
        pushP('traps');
        pushS('rear_delt');
        break;
      case 'spine':
        pushP('lower_back');
        pushS('glute_max', 'hamstrings');
        break;
      case 'biceps':
        pushP('biceps');
        if (has(/hammer|reverse|zottman/)) pushS('forearms');
        break;
      case 'triceps':
        pushP('triceps');
        if (has(/close-grip bench|dip/)) pushS('mid_chest', 'front_delt');
        break;
      case 'forearms':
        pushP('forearms');
        break;
      case 'abs':
        if (m.id === '0756' || /smith hip (raise|thrust)|hip thrust/i.test(name)) { pushP('glute_max'); pushS('hamstrings', 'glute_med'); }
        else if (has(/twist|oblique|side|russian|wood ?chop|windshield|rotation/)) { pushP('obliques'); pushS('abs'); }
        else if (has(/plank/)) { pushP('abs'); pushS('obliques', 'front_delt', 'glute_max'); }
        else { pushP('abs'); pushS('obliques'); }
        break;
      case 'abductors':
        pushP('glute_med');
        pushS('glute_max');
        break;
      case 'adductors':
        pushP('adductors');
        pushS('quads');
        break;
      case 'quads':
        pushP('quads');
        if (has(/squat|lunge|leg press|split|step-up|step up|hack|pistol/)) pushS('glute_max', 'adductors');
        break;
      case 'hamstrings':
        pushP('hamstrings');
        if (has(/deadlift|good morning|romanian|stiff.leg/)) pushS('glute_max', 'lower_back');
        break;
      case 'calves':
        pushP('calves');
        break;
      case 'glutes':
        if (has(/abduct|clam|side lying|lateral walk|fire hydrant|side kick|side step/)) { pushP('glute_med'); pushS('glute_max'); }
        else if (has(/thrust|bridge|glute|kickback|pull through/)) { pushP('glute_max'); pushS('hamstrings', 'glute_med'); }
        else if (has(/deadlift|romanian|good morning|stiff.leg/)) { pushP('glute_max', 'hamstrings'); pushS('lower_back'); }
        else { pushP('glute_max'); pushS('quads', 'hamstrings'); }
        break;
    }
    if (!primary.length && GROUP_DEFAULT[m.group]) pushP(...GROUP_DEFAULT[m.group]);
    return { primary, secondary };
  }
  function inferFallbackMusclesByName(ex) {
    const raw = String(ex?.name || '').toLowerCase();
    const hit = [];
    const add = k => { if (MUSCLES[k] && !hit.includes(k)) hit.push(k); };
    if (/上胸|incline/.test(raw)) add('upper_chest');
    if (/胸|卧推|飞鸟|夹胸|俯卧撑|chest|bench|pec/.test(raw) && !hit.includes('upper_chest')) add('mid_chest');
    if (/臀推|臀桥|后蹬|提臀|hip thrust|glute|桥/.test(raw)) add('glute_max');
    if (/外展|臀中|abduct|clam/.test(raw)) add('glute_med');
    if (/深蹲|腿举|腿屈伸|箭步|分腿蹲|登阶|保加利亚|squat|lunge|leg press|step/.test(raw)) { add('quads'); add('glute_max'); }
    if (/硬拉|腿弯举|早安|deadlift|rdl|curl/.test(raw) && /腿|硬拉|早安|rdl|hamstring/.test(raw)) { add('hamstrings'); add('glute_max'); }
    if (/内收|adduct/.test(raw)) add('adductors');
    if (/小腿|提踵|calf/.test(raw)) add('calves');
    if (/下拉|划船|引体|背|lat|row|pull/.test(raw)) add('lats');
    if (/耸肩|面拉|斜方|shrug|face pull/.test(raw)) add('traps');
    if (/山羊挺身|下背|腰|back extension/.test(raw)) add('lower_back');
    if (/推肩|推举|前平举|shoulder press/.test(raw)) add('front_delt');
    if (/侧平举|lateral/.test(raw)) add('side_delt');
    if (/后束|反向飞鸟|面拉|rear delt|reverse fly/.test(raw)) add('rear_delt');
    if (/二头|弯举|bicep|curl/.test(raw) && !/腿/.test(raw)) add('biceps');
    if (/三头|下压|臂屈伸|tricep|pushdown/.test(raw)) add('triceps');
    if (/平板|卷腹|仰卧起坐|腹|核心|plank|crunch|sit-up|core/.test(raw)) add('abs');
    if (/转体|腹斜|俄式|twist|oblique/.test(raw)) add('obliques');
    return hit;
  }
  function exerciseMuscleBreakdown(ex) {
    const own = parseMuscles(ex?.muscles);
    const matched = ex ? matchExercise(ex) : null;
    const split = splitPrimarySecondary(matched);
    if (own.length) {
      return {
        primary: own,
        secondary: split.secondary.filter(k => !own.includes(k))
      };
    }
    if (split.primary.length) return split;
    const legacy = parseGroups(ex?.muscleGroup);
    if (legacy.length) {
      const p = [];
      legacy.forEach(g => (GROUP_DEFAULT[g] || []).forEach(k => { if (!p.includes(k)) p.push(k); }));
      return { primary: p, secondary: [] };
    }
    const byName = inferFallbackMusclesByName(ex);
    if (byName.length) return { primary: [byName[0]], secondary: byName.slice(1) };
    return { primary: [], secondary: [] };
  }
  const catalogGroups = m => uniqueGroups(autoMuscles(m));
  // 动作练到的肌肉：自己选过的优先；旧数据只记了大肌群（如「腿,臀」），就在该肌群里取自动识别的那几块
  function exerciseMuscleKeys(ex) {
    const own = parseMuscles(ex.muscles);
    if (own.length) return own;
    const matched = matchExercise(ex);
    const auto = autoMuscles(matched);
    const legacy = parseGroups(ex.muscleGroup);
    const fix0756 = matched && (matched.id === '0756' || /smith hip (raise|thrust)|hip thrust/i.test(matched.name || '')) && legacy.every(g => g === 'core');
    if (!legacy.length || fix0756) return auto.length ? auto : inferFallbackMusclesByName(ex);
    const out = [];
    legacy.forEach(group => {
      const inGroup = auto.filter(key => MUSCLES[key].group === group);
      (inGroup.length ? inGroup : GROUP_DEFAULT[group] || []).forEach(key => { if (!out.includes(key)) out.push(key); });
    });
    return out;
  }
  const exerciseGroups = ex => uniqueGroups(exerciseMuscleKeys(ex));
  // 选了具体肌肉，同时更新大肌群字段，宝典分类和旧逻辑照常能用；全部取消就回到自动识别
  function setExerciseMuscles(ex, keys) {
    ex.muscles = keys.join(',');
    ex.muscleGroup = uniqueGroups(keys).join(',');
  }
  function muscleSummary(exercises) {
    const muscles = new Set(); let unknown = 0;
    exercises.forEach(ex => { const keys = exerciseMuscleKeys(ex); if (!keys.length) unknown++; keys.forEach(key => muscles.add(key)); });
    return { muscles, keys: Object.keys(MUSCLES).filter(key => muscles.has(key)), unknown };
  }
  // 肌肉选择器：按身体分区一行一行排，点一下选中，再点取消，可以多选
  function musclePicker(selected) {
    return AREAS.map(([area, zh, en]) => '<div class="muscle-area"><span class="muscle-area-name">' + escapeHtml(L(zh, en)) + '</span><div class="muscle-chips">' + Object.keys(MUSCLES).filter(key => MUSCLES[key].area === area).map(key => '<button type="button" class="muscle-chip' + (selected.includes(key) ? ' active' : '') + '" data-muscle="' + key + '" aria-pressed="' + selected.includes(key) + '">' + escapeHtml(muscleName(key)) + '</button>').join('') + '</div></div>').join('');
  }
  function bindMuscleChips(root, current, onChange) {
    root.querySelectorAll('.muscle-chip').forEach(chip => {
      chip.onclick = () => { const now = current(); const key = chip.dataset.muscle; onChange(now.includes(key) ? now.filter(k => k !== key) : [...now, key]); };
    });
  }
  const optionList = (values, label) => '<option value="">'+label+'</option>'+Object.entries(values).map(([key,value])=>'<option value="'+key+'">'+value+'</option>').join('');
  document.body.insertAdjacentHTML('beforeend',
    '<dialog class="extra-dialog" id="exerciseLibrary">' +
      '<header class="extra-header">' +
        '<div class="lib-head-left"><h2 data-en="3D Exercise Library">3D动作库</h2><button type="button" class="lib-switch-btn" id="switchToMachines">' + icon('dumbbell') + ' <span data-en="Switch to Machines">换看固定器械图鉴</span></button><button type="button" class="lib-switch-btn" id="openClipEvalFromLibBtn">' + icon('search') + ' <span data-en="Check Video">测网传动作</span></button></div>' +
        '<button class="extra-close" id="closeLibrary" aria-label="关闭动作库" data-en-aria="Close library">×</button>' +
      '</header>' +
      '<div class="library-controls"><input id="librarySearch" type="search" placeholder="中英文都能搜，例如：lat pulldown、pec deck、卧推、蝴蝶机" data-en-ph="Search EN or ZH, e.g. lat pulldown, pec deck, 卧推" aria-label="搜索动作" data-en-aria="Search exercises"><div class="library-filters"><select id="libraryMuscle" aria-label="按肌群筛选" data-en-aria="Filter by muscle">' + optionList(groups, L('全部肌群', 'All muscles')) + '</select><select id="libraryEquipment" aria-label="按器械筛选" data-en-aria="Filter by equipment">' + optionList(equipment, L('全部器械', 'All equipment')) + '</select></div><p class="library-status" id="libraryStatus"></p><button class="extra-secondary" id="libraryCustom" data-en="＋ Enter my own exercise">＋ 自己填写动作</button></div>' +
      '<div id="libraryList" class="library-list"></div>' +
      '<footer class="library-footer"><span data-en="Exercise data from ">动作库由 </span><a href="https://github.com/hasaneyldrm/exercises-dataset" target="_blank" rel="noopener">ExerciseDB (exercises-dataset)</a><span data-en=" · 3D animations © "> 提供，3D 白模动图版权归 </span><a href="https://gymvisual.com/" target="_blank" rel="noopener">Gym Visual</a><span data-en=". "> 所有。</span><a href="OPEN-SOURCE-LICENSES.txt" target="_blank" data-en="Open-source licenses">开源许可</a></footer>' +
    '</dialog>' +
    '<dialog class="extra-dialog" id="machineDialog">' +
      '<header class="extra-header">' +
        '<div class="lib-head-left"><h2 data-en="Commercial Gym Machines">健身房固定器械图鉴</h2><button type="button" class="lib-switch-btn" id="switchToLibrary" data-en="3D Library →">3D 动作库 →</button></div>' +
        '<button class="extra-close" id="closeMachineDialog" aria-label="关闭器械图鉴" data-en-aria="Close machines atlas">×</button>' +
      '</header>' +
      '<div class="library-controls">' +
        '<p class="machine-intro" data-en="Official photos from Life Fitness, Precor, Hammer Strength, Nautilus &amp; HOIST · Pick your gym’s brand (auto-saved) · Tap photo to zoom">收录 Life Fitness 力健、Precor 必确、Hammer Strength 豪迈、Nautilus 诺德士、HOIST 豪斯特五大品牌官方实拍图 · 选中常去健身房厂家自动记住 · 点击动作一键加入今日训练</p>' +
        '<input id="machineSearch" type="search" placeholder="搜索器械或动作（中英文均可，如 蝴蝶机、Leg Press）" data-en-ph="Search machine or exercise (ZH or EN, e.g. Leg Press, 蝴蝶机)" aria-label="搜索固定器械" data-en-aria="Search machines">' +
        '<div class="machine-filter-group"><span class="machine-filter-label" data-en="Brand">厂家</span><div class="vault-pills machine-brand-pills" id="machineBrandPills"></div></div>' +
        '<div class="machine-filter-group"><span class="machine-filter-label" data-en="Muscle">部位</span><div class="vault-pills" id="machinePills">' +
          [['', '全部', 'All'], ['chest', '胸', 'Chest'], ['back', '背', 'Back'], ['legs', '腿', 'Legs'], ['glutes', '臀', 'Glutes'], ['shoulders', '肩', 'Shoulders'], ['arms', '手臂', 'Arms'], ['core', '核心', 'Core']].map(([k, zh, en], i) => '<button type="button" class="vault-pill' + (i === 0 ? ' active' : '') + '" data-machine-group="' + k + '" data-en="' + en + '">' + zh + '</button>').join('') +
        '</div></div>' +
        '<p class="library-status" id="machineStatus"></p>' +
      '</div>' +
      '<div id="machineList" class="machine-list"></div>' +
      '<div class="poster-zoom" id="machineZoom"><button class="poster-zoom-close" id="machineZoomClose" aria-label="关闭放大预览" data-en-aria="Close preview">×</button><img id="machineZoomImg" alt="器械图片放大预览" data-en-alt="Machine photo full screen"></div>' +
    '</dialog>' +
    '<dialog class="extra-dialog anatomy-dialog" id="anatomyModal" aria-labelledby="anatomyModalTitle">' +
      '<header class="extra-header">' +
        '<div><h2 id="anatomyModalTitle" style="font-size:19px;margin:0;" data-en="Muscle Anatomy Breakdown">肌肉解剖图解</h2><span id="anatomyModalSub" style="font-size:12px;color:var(--muted);display:block;margin-top:2px;"></span></div>' +
        '<button class="extra-close" id="closeAnatomyModal" aria-label="关闭肌肉图解" data-en-aria="Close">×</button>' +
      '</header>' +
      '<div class="anatomy-dialog-body" id="anatomyModalBody"></div>' +
    '</dialog>' +
    '<dialog class="extra-dialog" id="posterDialog"><header class="extra-header"><h2 data-en="Workout Poster">训练打卡长图</h2><button class="extra-close" id="closePoster" aria-label="关闭打卡图" data-en-aria="Close poster">×</button></header><div class="poster-controls"><label><span data-en="Display name">显示名称</span><input id="posterName" maxlength="24" placeholder="我的训练" data-en-ph="My Workout"></label></div><img id="posterPreview" class="poster-preview" alt="训练打卡长图，包含肌群分布和动作明细" data-en-alt="Workout poster with muscle map and exercise details" title="点击可全屏放大" data-en-title="Tap to view full screen"><p class="poster-hint" data-en="Tap the image to view full screen">点一下图片可全屏放大查看</p><div class="poster-actions"><a class="extra-primary" id="downloadPoster" download="workout.png" data-en="Save to Photos">存到相册</a><button class="extra-secondary" id="sharePoster" data-en="Share image">分享图片</button></div><p class="poster-note" id="posterNote"></p><div class="poster-zoom" id="posterZoom"><button class="poster-zoom-close" id="posterZoomClose" aria-label="关闭放大预览" data-en-aria="Close preview">×</button><img id="posterZoomImg" alt="图片放大预览" data-en-alt="Full screen preview"></div></dialog>'
  );
  const library = $('exerciseLibrary'), machineDialog = $('machineDialog'), poster = $('posterDialog'), anatomyModal = $('anatomyModal');
  I18N.apply(library); I18N.apply(machineDialog); I18N.apply(poster); I18N.apply(anatomyModal);
  function rebuildLibrarySelects() {
    const mSel = $('libraryMuscle'), gSel = $('libraryEquipment');
    if (mSel) { const v = mSel.value; mSel.innerHTML = optionList(groups, L('全部肌群', 'All muscles')); mSel.value = v; }
    if (gSel) { const v = gSel.value; gSel.innerHTML = optionList(equipment, L('全部器械', 'All equipment')); gSel.value = v; }
  }
  window.addEventListener('workout-lang-change', () => {
    refreshLocaleMaps();
    rebuildLibrarySelects();
    I18N.apply(library); I18N.apply(machineDialog); I18N.apply(poster); I18N.apply(anatomyModal);
    if (library.open) renderLibrary();
    if (machineDialog.open) { renderMachineBrands(); renderMachines(); }
    if (anatomyModal?.open && lastAnatomyArgs) openExerciseAnatomyModal(lastAnatomyArgs.ex, lastAnatomyArgs.opts);
    if (typeof window.renderVaultList === 'function' && $('vaultModal')?.open) window.renderVaultList();
  });
  let libraryLimit = 20;
  let currentMachineGroup = '';
  const MACHINE_BRAND_KEY = 'workout-machine-brand';
  let currentMachineBrand = (() => { try { return localStorage.getItem(MACHINE_BRAND_KEY) || ''; } catch (e) { return ''; } })();
  const brandDisplayName = brand => I18N.mode === 'en' ? String(brand || '').replace(/\s+[\u4e00-\u9fff]+/g, '').trim() || brand : brand;
  function renderMachineBrands() {
    const wrap = $('machineBrandPills');
    if (!wrap) return;
    const all = Array.isArray(window.WORKOUT_MACHINES) ? window.WORKOUT_MACHINES : [];
    const counts = new Map();
    all.forEach(m => { if (m.brand) counts.set(m.brand, (counts.get(m.brand) || 0) + 1); });
    if (currentMachineBrand && !counts.has(currentMachineBrand)) currentMachineBrand = '';
    const options = [{ value: '', label: L('全部厂家', 'All brands'), count: all.length }].concat(
      [...counts.entries()].map(([brand, count]) => ({ value: brand, label: brandDisplayName(brand), count }))
    );
    wrap.innerHTML = options.map(opt =>
      '<button type="button" class="vault-pill machine-brand-pill' + (currentMachineBrand === opt.value ? ' active' : '') + '" data-machine-brand="' + escapeHtml(opt.value) + '">' + escapeHtml(opt.label) + ' (' + opt.count + ')</button>'
    ).join('');
    wrap.querySelectorAll('[data-machine-brand]').forEach(btn => {
      btn.addEventListener('click', () => {
        currentMachineBrand = btn.dataset.machineBrand || '';
        try {
          if (currentMachineBrand) localStorage.setItem(MACHINE_BRAND_KEY, currentMachineBrand);
          else localStorage.removeItem(MACHINE_BRAND_KEY);
        } catch (e) {}
        renderMachineBrands();
        renderMachines();
      });
    });
  }
  function openLibrary() { libraryLimit = 20; $('librarySearch').value=''; $('libraryMuscle').value=''; $('libraryEquipment').value=''; renderLibrary(); library.showModal(); }
  function openMachineAtlas() {
    currentMachineGroup = '';
    if ($('machineSearch')) $('machineSearch').value = '';
    $('machinePills')?.querySelectorAll('.vault-pill').forEach(b => b.classList.toggle('active', b.dataset.machineGroup === ''));
    renderMachineBrands();
    renderMachines();
    machineDialog.showModal();
  }
  window.openExerciseLibrary = openLibrary;
  window.openMachineAtlas = openMachineAtlas;
  $('closeLibrary').onclick=()=>library.close();
  $('closeMachineDialog').onclick=()=>machineDialog.close();
  $('switchToMachines').onclick=()=>{ library.close(); openMachineAtlas(); };
  $('openClipEvalFromLibBtn')?.addEventListener('click', ()=>{ library.close(); window.openClipEvaluator?.(); });
  $('switchToLibrary').onclick=()=>{ machineDialog.close(); openLibrary(); };
  $('closePoster').onclick=()=>poster.close();
  $('closeAnatomyModal').onclick=()=>anatomyModal.close();
  [library,machineDialog,poster,anatomyModal].forEach(dialog=>dialog.addEventListener('click',event=>{if(event.target===dialog){const box=dialog.getBoundingClientRect();if(event.clientX<box.left||event.clientX>box.right||event.clientY<box.top||event.clientY>box.bottom)dialog.close();}}));
  const posterZoom = $('posterZoom');
  const openPosterZoom = () => { const source = $('posterPreview').src; if(!source) return; $('posterZoomImg').src = source; posterZoom.classList.add('show'); };
  $('posterPreview').addEventListener('click', openPosterZoom);
  $('posterZoomClose').addEventListener('click', () => posterZoom.classList.remove('show'));
  posterZoom.addEventListener('click', event => { if(event.target === posterZoom) posterZoom.classList.remove('show'); });
  poster.addEventListener('close', () => posterZoom.classList.remove('show'));
  $('libraryCustom').onclick=()=>{const typed=$('librarySearch').value.trim();library.close();addCustomExercise(typed);};
  for(const id of ['librarySearch','libraryMuscle','libraryEquipment'])$(id).addEventListener('input',()=>{ libraryLimit = 20; renderLibrary(); });
  let editingLibraryId = '';
  library.addEventListener('close', () => { editingLibraryId = ''; });
  // 用户手动修正过或动作宝典里的中文名（按动作库 id，统一走 catalogNamesMap 优先级）
  function customZhNames() {
    if (app().catalogNamesMap) return app().catalogNamesMap();
    const names = {};
    Object.values(app().loadVault ? app().loadVault() : {}).forEach(item => { if (item && item.catalogId && item.name) names[item.catalogId] = item.name; });
    return names;
  }
  const zhNameOf = (ex, names) => names[ex.id] || ex.zh;
  // 常见中文叫法 → 动作库英文名里的关键词。move: 动作本身（推、拉、蹲…），其余是器械和修饰词。
  const ZH_TERMS = [
    [/卧推|推胸|胸推/, ['bench press','chest press'], true], [/飞鸟|夹胸/, ['fly','cross-over'], true], [/蝴蝶机/, ['lever seated fly'], true],
    [/划船/, ['row'], true], [/下拉/, ['pulldown'], true], [/引体/, ['pull-up','pull up','chin-up'], true], [/直臂/, ['straight arm'], true],
    [/深蹲/, ['squat'], true], [/硬拉/, ['deadlift'], true], [/弓步|箭步/, ['lunge'], true], [/分腿蹲|保加利亚/, ['split squat'], true],
    [/臀推/, ['hip thrust','glute bridge'], true], [/臀桥/, ['glute bridge','bridge'], true], [/推肩|肩推|推举|军推/, ['shoulder press','overhead press','military press'], true],
    [/侧平举/, ['lateral raise'], true], [/前平举/, ['front raise'], true], [/反向飞鸟|俯身飞鸟|后束/, ['rear fly','reverse fly','rear delt'], true], [/面拉/, ['face pull','rear delt row'], true],
    [/耸肩/, ['shrug'], true], [/弯举/, ['curl'], true], [/锤式/, ['hammer'], false], [/下压/, ['pushdown'], true], [/臂屈伸/, ['triceps extension','dip'], true], [/双杠/, ['dip'], true],
    [/俯卧撑/, ['push-up','push up'], true], [/卷腹/, ['crunch'], true], [/平板/, ['plank'], true], [/举腿/, ['leg raise'], true], [/转体/, ['twist'], true],
    [/提踵/, ['calf raise'], true], [/腿举|倒蹬/, ['leg press'], true], [/腿屈伸/, ['leg extension'], true], [/腿弯举/, ['leg curl'], true],
    [/外展/, ['abduction'], true], [/内收/, ['adduction'], true], [/山羊挺身|背屈伸|挺身/, ['hyperextension'], true], [/后踢|驴踢/, ['kickback'], true],
    [/蚌式/, ['clam'], true], [/早安/, ['good morning'], true], [/登阶/, ['step-up'], true],
    [/上斜/, ['incline'], false], [/下斜/, ['decline'], false], [/坐姿/, ['seated'], false], [/站姿/, ['standing'], false], [/俯身/, ['bent over'], false],
    [/单臂|单手/, ['one arm','single arm'], false], [/单腿/, ['one leg','single leg'], false], [/宽握/, ['wide'], false], [/窄握|窄距/, ['close grip','narrow'], false], [/反握/, ['reverse grip','underhand'], false],
    [/高脚杯/, ['goblet'], false], [/哈克/, ['hack'], false], [/相扑/, ['sumo'], false], [/罗马尼亚/, ['romanian'], false],
    [/哑铃/, ['dumbbell'], false], [/杠铃/, ['barbell'], false], [/绳索|龙门架|拉力器/, ['cable'], false], [/器械|机/, ['lever','machine','sled'], false],
    [/史密斯/, ['smith'], false], [/壶铃/, ['kettlebell'], false], [/弹力带/, ['band'], false], [/[Tt]杠/, ['t bar'], false], [/曲杆/, ['ez'], false]
  ];
  const bigrams = text => { const out = new Set(); for (let i = 0; i < text.length - 1; i++) out.add(text.slice(i, i + 2)); return out; };
  // ---------- 中英文双语智能搜索（忽略连字符/空格，常见健身同义词互通） ----------
  const SEARCH_PHRASES = [
    ['pec deck', ['lever seated fly', '蝴蝶机夹胸', '蝴蝶机', 'pec deck', 'pec fly']],
    ['cable row', ['cable low seated row', 'cable rope crossover seated row', 'seated row', '绳索坐姿', '坐姿划船']],
    ['lat pulldown', ['lat pulldown', 'lateral pulldown', 'cable pulldown', '高位下拉', '下拉']],
    ['hip thrust', ['hip thrust', 'glute bridge', 'smith hip raise', '臀推', '臀桥']],
    ['romanian deadlift', ['romanian deadlift', 'stiff leg', '罗马尼亚硬拉', '直腿硬拉']],
    ['rdl', ['romanian deadlift', 'stiff leg', '罗马尼亚硬拉', '直腿硬拉']],
    ['leg press', ['45° leg press', 'sled leg press', 'leg press', '倒蹬', '腿举']],
    ['leg extension', ['leg extension', '腿屈伸']],
    ['leg curl', ['leg curl', '腿弯举', '勾腿']],
    ['shoulder press', ['shoulder press', 'overhead press', 'military press', '推肩', '推举']],
    ['lateral raise', ['lateral raise', 'side raise', '侧平举']],
    ['rear delt', ['reverse fly', 'rear delt', 'face pull', '反向飞鸟', '后束', '面拉']],
    ['face pull', ['face pull', 'revers fly', '面拉']],
    ['sit up', ['sit up', 'situp', '仰卧起坐']],
    ['push up', ['push up', 'pushup', '俯卧撑']],
    ['pull up', ['pull up', 'pullup', 'chin up', '引体']],
    ['hip abduction', ['hip abduction', 'abductor', 'outer thigh', '髋外展', '外展']],
    ['hip adduction', ['hip adduction', 'adductor', 'inner thigh', '髋内收', '内收', '夹腿']]
  ];
  const SEARCH_SYNONYMS = [
    ['lat', 'lats', 'lateral', '高位', '背阔'],
    ['pulldown', 'pull down', '下拉'],
    ['pullup', 'pull up', 'chin up', '引体'],
    ['pushup', 'push up', '俯卧撑'],
    ['situp', 'sit up', '仰卧起坐'],
    ['bench', '卧推', '推胸'],
    ['press', '推', '举'],
    ['fly', 'flye', '飞鸟', '夹胸'],
    ['row', 'rows', '划船'],
    ['squat', 'squats', '深蹲', '蹲'],
    ['deadlift', '硬拉'],
    ['curl', 'curls', '弯举'],
    ['extension', 'extend', '屈伸', '伸展'],
    ['pushdown', 'pressdown', '下压'],
    ['raise', 'raises', '平举', '提踵', '举'],
    ['plank', '平板支撑'],
    ['crunch', 'crunches', '卷腹'],
    ['db', 'dumbbell', '哑铃'],
    ['bb', 'barbell', '杠铃'],
    ['kb', 'kettlebell', '壶铃'],
    ['ez', 'ez barbell', '曲杆'],
    ['machine', 'lever', 'sled', 'smith', '器械', '史密斯'],
    ['cable', 'pulley', '绳索', '龙门架'],
    ['chest', 'pec', 'pecs', 'pectorals', 'pectoral', '胸'],
    ['back', '脊背', '背'],
    ['shoulder', 'shoulders', 'delt', 'delts', '肩', '三角肌'],
    ['leg', 'legs', 'quad', 'quads', 'quadriceps', 'hamstring', 'hamstrings', '腿', '大腿', '股四', '腘绳'],
    ['glute', 'glutes', 'gluteal', 'hip', 'hips', '臀', '髋'],
    ['bicep', 'biceps', '二头'],
    ['tricep', 'triceps', '三头'],
    ['abs', 'ab', 'abdominal', 'abdominals', 'core', '腹', '核心'],
    ['calf', 'calves', '小腿'],
    ['butterfly', '蝴蝶机']
  ];
  const normSearch = s => String(s || '').toLowerCase().replace(/[-_/()（）·•,，、:：°в]+/g, ' ').replace(/\s+/g, ' ').trim();
  const compactSearch = s => normSearch(s).replace(/\s+/g, '');
  const hasCjk = s => /[\u4e00-\u9fff]/.test(s);
  const escapeRe = s => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  function termInText(normTxt, compTxt, term) {
    const t = normSearch(term);
    if (!t) return false;
    if (hasCjk(t)) return normTxt.includes(t) || compTxt.includes(t.replace(/\s+/g, ''));
    if (t.length <= 4 && !t.includes(' ')) {
      return new RegExp('(?:^|\\s)' + escapeRe(t) + '(?:\\s|$)').test(normTxt);
    }
    return normTxt.includes(t) || compTxt.includes(t.replace(/\s+/g, ''));
  }
  function scoreSearchMatch(rawQuery, primaryText, extraText = '') {
    const qNorm = normSearch(rawQuery);
    if (!qNorm) return 1;
    const qComp = qNorm.replace(/\s+/g, '');
    const pNorm = normSearch(primaryText);
    const pComp = pNorm.replace(/\s+/g, '');
    const allNorm = normSearch(primaryText + ' ' + extraText);
    const allComp = allNorm.replace(/\s+/g, '');

    if (pComp === qComp || pNorm === qNorm) return 120;
    if (pNorm.startsWith(qNorm) || ((hasCjk(qNorm) || qComp.length >= 4) && pComp.startsWith(qComp))) return 105;
    if (termInText(pNorm, pComp, qNorm)) return 90;
    if (termInText(allNorm, allComp, qNorm)) return 65;

    for (const [phrase, variants] of SEARCH_PHRASES) {
      if (qNorm === phrase || (phrase.length >= 4 && (qNorm.includes(phrase) || qComp.includes(phrase.replace(/\s+/g, ''))))) {
        for (let idx = 0; idx < variants.length; idx++) {
          const v = variants[idx];
          if (termInText(pNorm, pComp, v)) return 88 - idx * 3;
          if (termInText(allNorm, allComp, v)) return 62 - idx * 2;
        }
      }
    }

    const tokens = qNorm.split(' ').filter(Boolean);
    if (!tokens.length) return 1;
    let totalScore = 0;
    for (const tok of tokens) {
      const variants = [tok];
      for (const group of SEARCH_SYNONYMS) {
        if (group.some(g => g === tok || (!hasCjk(tok) && tok.length >= 4 && g === tok + 's'))) {
          group.forEach(g => { if (!variants.includes(g)) variants.push(g); });
        }
      }
      let bestTok = 0;
      for (let idx = 0; idx < variants.length; idx++) {
        const v = variants[idx];
        const exactBonus = idx === 0 ? 12 : 0;
        if (termInText(pNorm, pComp, v)) { bestTok = Math.max(bestTok, 22 + exactBonus); break; }
        if (termInText(allNorm, allComp, v)) { bestTok = Math.max(bestTok, 12 + (idx === 0 ? 5 : 0)); }
      }
      if (!bestTok) return 0;
      totalScore += bestTok;
    }
    return totalScore;
  }

  function suggestCatalogMatches(rawName, limit = 5) {
    const qNorm = normSearch(rawName);
    if (qNorm.length < 2) return [];
    const terms = ZH_TERMS.filter(([re]) => re.test(rawName));
    const hasMove = terms.some(term => term[2]);
    const english = /[a-z]/.test(qNorm) ? qNorm.split(/[^a-z-]+/).filter(word => word.length > 2) : [];
    const own = bigrams(compactSearch(rawName)), names = customZhNames();
    return catalog.map(ex => {
      const en = ex.name.toLowerCase(), zhStr = zhNameOf(ex, names), zh = clean(zhStr);
      let score = scoreSearchMatch(rawName, zhStr + ' ' + ex.name, (ex.equipment || '') + ' ' + (ex.group || '')) * 0.14;
      let moveHit = false;
      terms.forEach(([, words, move]) => { if (words.some(word => en.includes(word))) { score += move ? 4 : 1; if (move) moveHit = true; } });
      english.forEach(word => { if (en.includes(word)) score += 2; });
      const theirs = bigrams(zh); let common = 0; own.forEach(pair => { if (theirs.has(pair)) common++; });
      if (own.size && theirs.size) score += 6 * (2 * common / (own.size + theirs.size));
      if (hasMove && !moveHit) score -= 3;       // 动作本身对不上的，排到后面
      if (/\(|male|female|v\. ?\d/.test(en)) score -= 0.5; // 同一动作的变体版本略往后放
      return { ex, score };
    }).filter(item => item.score >= 3).sort((a, b) => b.score - a.score)
      .filter((item, index, list) => list.findIndex(other => clean(zhNameOf(other.ex, names)) === clean(zhNameOf(item.ex, names))) === index) // 同名只留一个，候选更多样
      .slice(0, limit).map(item => item.ex);
  }
  window.suggestCatalogMatches = suggestCatalogMatches;
  // 给其他模块（训练历史）用：动作练到的大肌群、肌群名称
  window.workoutMuscles = { exerciseGroups, groupLabel: key => groupsZh[key] ? I18N.term(groupsZh[key], groupsEn[key]) : key };
  function addExerciseFromCatalogOrMachine(ex, overrideName) {
    const vault = app().loadVault ? app().loadVault() : {};
    const zh = overrideName || (ex ? zhNameOf(ex, customZhNames()) : '');
    const catId = ex ? ex.id : '';
    const key = app().findVaultKey(vault, zh, catId);
    const prevTips = vault[key]?.tips || app().getPostureCue?.(catId, zh) || '';
    const timed = app().isTimedDefault ? (app().isTimedDefault(zh) || (ex && app().isTimedDefault(ex.name))) : false;
    const isPlank = app().isPlankExercise ? app().isPlankExercise({ catalogId: catId, name: zh }) : false;
    const item = { ...app().blankExercise(), name: zh, catalogId: catId, muscleGroup: ex?.group || '', tips: prevTips, metricType: timed ? 'seconds' : '', ...(isPlank ? { sets: [{ weight: '', reps: '', seconds: '', done: false }] } : {}) };
    app().applyProgressiveTarget?.(item);
    app().getState().current.exercises.push(item);
    saveState();
    render();
    showToast(prevTips ? L('已添加 ' + zh + '，已自动带出教学要领', 'Added ' + (ex?.name || zh) + ' with your saved cues') : L('已添加 ' + zh, 'Added ' + (ex?.name || zh)));
    const cards = document.querySelectorAll('[data-exercise]');
    cards[cards.length - 1]?.scrollIntoView({ block: 'center', behavior: 'smooth' });
  }
  function renderMachines() {
    const listEl = $('machineList'), statusEl = $('machineStatus');
    if (!listEl || !statusEl) return;
    const all = Array.isArray(window.WORKOUT_MACHINES) ? window.WORKOUT_MACHINES : [];
    const query = ($('machineSearch')?.value || '').trim();
    const filtered = all.map(m => {
      if (currentMachineBrand && m.brand !== currentMachineBrand) return null;
      if (currentMachineGroup && m.group !== currentMachineGroup) return null;
      if (!query) return { m, score: 1 };
      const primary = [m.zh, m.en, ...(m.aliases || []), m.brand, m.series].join(' ');
      const extra = [m.musclesZh, m.musclesEn, ...(m.exercises || []).map(e => e.zh + ' ' + e.en)].join(' ');
      const score = scoreSearchMatch(query, primary, extra);
      return score > 0 ? { m, score } : null;
    }).filter(Boolean).sort((a, b) => b.score - a.score).map(x => x.m);
    const brandNote = currentMachineBrand ? brandDisplayName(currentMachineBrand) : L('全部厂家', 'All brands');
    statusEl.textContent = currentMachineBrand
      ? L(brandNote + ' · 共 ' + filtered.length + ' 台器械（已记住常用厂家）', brandNote + ' · ' + filtered.length + ' machines (saved)')
      : L('全部厂家 · 共 ' + filtered.length + ' 台常见固定器械（选厂家后自动记住）', 'All brands · ' + filtered.length + ' commercial machines');
    if (!filtered.length) {
      listEl.innerHTML = '<div class="machine-empty-box"><p class="library-status">' + L('当前筛选条件下没有匹配的器械，换个中英文关键词或点下方重选。', 'No matching machines under this filter.') + '</p><div class="machine-empty-actions">' +
        (currentMachineGroup ? '<button type="button" class="extra-secondary" id="resetMachineGroup">' + L('查看该厂家全部部位', 'Show all muscles') + '</button>' : '') +
        (currentMachineBrand ? '<button type="button" class="extra-secondary" id="resetMachineBrand">' + L('切回全部厂家', 'Show all brands') + '</button>' : '') +
      '</div></div>';
      $('resetMachineGroup')?.addEventListener('click', () => {
        currentMachineGroup = '';
        $('machinePills')?.querySelectorAll('.vault-pill').forEach(b => b.classList.toggle('active', b.dataset.machineGroup === ''));
        renderMachines();
      });
      $('resetMachineBrand')?.addEventListener('click', () => {
        currentMachineBrand = '';
        try { localStorage.removeItem(MACHINE_BRAND_KEY); } catch (e) {}
        renderMachineBrands();
        renderMachines();
      });
      return;
    }
    listEl.innerHTML = filtered.map(m => {
      const exHtml = (m.exercises || []).map((ex, idx) =>
        '<div class="machine-ex-row">' +
          '<div class="machine-ex-info"><strong>' + escapeHtml(L(ex.zh, ex.en)) + '</strong><span>' + escapeHtml(I18N.mode === 'en' ? ex.zh : ex.en) + ' · ' + escapeHtml(L(ex.noteZh, ex.noteEn)) + '</span></div>' +
          '<div class="machine-ex-actions">' +
            '<button type="button" class="machine-alt-btn" data-machine-id="' + escapeHtml(m.id) + '" data-ex-idx="' + idx + '">' + L('平替', 'Alts') + '</button>' +
            '<button type="button" class="machine-add-btn" data-machine-id="' + escapeHtml(m.id) + '" data-ex-idx="' + idx + '">' + L('＋ 加入', '＋ Add') + '</button>' +
          '</div>' +
        '</div>'
      ).join('');
      return '<article class="machine-card">' +
        '<div class="machine-card-top">' +
          '<button type="button" class="machine-photo-btn" data-zoom-img="' + escapeHtml(m.img) + '" title="' + L('点击放大图片', 'Tap to zoom') + '">' +
            '<img src="' + escapeHtml(m.img) + '" alt="' + escapeHtml(L(m.zh, m.en)) + '" loading="lazy" decoding="async">' +
            '<span class="machine-zoom-tag">' + L('放大', 'Zoom') + '</span>' +
          '</button>' +
          '<div class="machine-info">' +
            '<div class="vault-card-meta"><span class="vault-group-badge">' + escapeHtml(m.brand) + '</span><span class="vault-equip-badge">' + escapeHtml(m.series) + '</span></div>' +
            '<strong class="machine-title">' + escapeHtml(I18N.mode === 'en' ? m.en : m.zh) + '</strong>' +
            '<span class="machine-subtitle">' + escapeHtml(I18N.mode === 'en' ? m.zh : m.en) + '</span>' +
            '<span class="machine-muscles">' + escapeHtml(L('目标肌群：', 'Muscles: ') + L(m.musclesZh, m.musclesEn)) + '</span>' +
          '</div>' +
        '</div>' +
        '<div class="machine-aliases"><span>' + escapeHtml(L('常见叫法：', 'Also called: ') + (m.aliases || []).slice(0, 5).join(' / ')) + '</span></div>' +
        '<div class="machine-setup"><strong>' + icon('wrench') + ' ' + L('调节提示：', 'Setup: ') + '</strong>' + escapeHtml(L(m.setupZh, m.setupEn)) + '</div>' +
        '<div class="machine-ex-list"><div class="machine-ex-head">' + L('这台机器可做的动作', 'Exercises on this machine') + '</div>' + exHtml + '</div>' +
      '</article>';
    }).join('');
    listEl.querySelectorAll('[data-zoom-img]').forEach(btn => {
      btn.onclick = () => {
        const z = $('machineZoom'), zi = $('machineZoomImg');
        if (z && zi) { zi.src = btn.dataset.zoomImg; z.classList.add('show'); }
      };
    });
    const mz = $('machineZoom');
    if (mz && !mz.dataset.bound) {
      mz.dataset.bound = '1';
      $('machineZoomClose')?.addEventListener('click', () => mz.classList.remove('show'));
      mz.addEventListener('click', e => { if (e.target === mz) mz.classList.remove('show'); });
      machineDialog.addEventListener('close', () => mz.classList.remove('show'));
    }
    listEl.querySelectorAll('.machine-add-btn').forEach(btn => {
      btn.onclick = () => {
        const m = all.find(x => x.id === btn.dataset.machineId);
        const item = m && m.exercises[Number(btn.dataset.exIdx)];
        if (!item) return;
        const catEx = item.catalogId ? catalog.find(c => c.id === item.catalogId) : null;
        addExerciseFromCatalogOrMachine(catEx, I18N.mode === 'en' ? item.en : item.zh);
        btn.textContent = L('✓ 已加', '✓ Added');
        btn.classList.add('added');
      };
    });
    listEl.querySelectorAll('.machine-alt-btn').forEach(btn => {
      btn.onclick = () => {
        const m = all.find(x => x.id === btn.dataset.machineId);
        const item = m && m.exercises[Number(btn.dataset.exIdx)];
        if (!item) return;
        const catEx = item.catalogId ? catalog.find(c => c.id === item.catalogId) : null;
        const exName = I18N.mode === 'en' ? item.en : item.zh;
        openExerciseAnatomyModal(
          { name: exName, catalogId: item.catalogId || '', muscleGroup: m.group || catEx?.group || '', tips: L(m.setupZh || '', m.setupEn || '') },
          { onAdd: () => addExerciseFromCatalogOrMachine(catEx, exName) }
        );
      };
    });
  }
  $('machineSearch')?.addEventListener('input', renderMachines);
  $('machinePills')?.querySelectorAll('.vault-pill').forEach(btn => {
    btn.addEventListener('click', () => {
      $('machinePills').querySelectorAll('.vault-pill').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      currentMachineGroup = btn.dataset.machineGroup || '';
      renderMachines();
    });
  });

  function renderLibrary() {
    const typed=$('librarySearch').value.trim();
    $('libraryCustom').textContent = typed ? L('＋ 用「'+typed+'」自己添加','＋ Add “'+typed+'” as my own') : L('＋ 自己填写动作','＋ Enter my own exercise');
    const rawQuery = $('librarySearch').value.trim(), muscle=$('libraryMuscle').value, gear=$('libraryEquipment').value;
    const names = customZhNames();
    const userOverrides = app().loadCatalogZhOverrides ? app().loadCatalogZhOverrides() : {};
    let list = catalog.map(ex => {
      const muscleMatch = !muscle || ex.group === muscle || muscleGroups[ex.target] === muscle || (ex.primaryMuscles && ex.primaryMuscles.some(m => muscleGroups[m] === muscle));
      const equipMatch = !gear || ex.equipment === gear;
      if (!muscleMatch || !equipMatch) return null;
      if (!rawQuery) return { ex, score: 0 };
      const zh = zhNameOf(ex, names);
      const eqText = (equipmentZh[ex.equipment] || '') + ' ' + (ex.equipment || '');
      const grpText = (groupsZh[ex.group] || '') + ' ' + (groupsEn[ex.group] || '') + ' ' + (ex.target || '') + ' ' + (ex.bodyPart || '');
      const score = scoreSearchMatch(rawQuery, ex.zh + ' ' + zh + ' ' + ex.name, eqText + ' ' + grpText);
      return score > 0 ? { ex, score } : null;
    }).filter(Boolean);
    if (rawQuery) list.sort((a, b) => b.score - a.score);
    list = list.map(item => item.ex);
    $('libraryStatus').textContent = L(list.length + ' 个动作 · 默认轻量封面，点图片播放动图', list.length + ' exercises · tap an image to play the animation');
    const displayed = list.slice(0, libraryLimit);
    $('libraryList').innerHTML = displayed.length ? displayed.map(ex=>{
      const thumb = ex.img ? CDN_BASE + ex.img : (ex.gif ? CDN_BASE + ex.gif : '');
      const gif = ex.gif ? CDN_BASE + ex.gif : '';
      const label = groups[ex.group] || groups[muscleGroups[ex.target]] || I18N.term('主要部位','Main muscles');
      const eqText = equipment[ex.equipment] || ex.equipment || I18N.term('其他','Other');
      // 纯英文模式下英文名做标题、中文名做小字；其余模式反过来
      const zh = zhNameOf(ex, names);
      const hasCustom = Boolean(userOverrides[ex.id]);
      const isEditing = editingLibraryId === ex.id;
      const [title, subtitle] = I18N.mode === 'en' ? [ex.name, zh] : [zh, ex.name];
      const titleHtml = isEditing
        ? '<div class="library-rename-box">' +
            '<input type="text" class="library-rename-input" data-rename-input="' + ex.id + '" value="' + escapeHtml(zh) + '" maxlength="40" placeholder="' + L('输入准确的中文名', 'Enter Chinese name') + '" aria-label="' + L('修改中文名', 'Edit Chinese name') + '">' +
            '<div class="library-rename-actions">' +
              '<button type="button" class="library-rename-save" data-rename-save="' + ex.id + '">' + L('保存', 'Save') + '</button>' +
              '<button type="button" class="library-rename-cancel" data-rename-cancel="' + ex.id + '">' + L('取消', 'Cancel') + '</button>' +
            '</div>' +
            (hasCustom ? '<button type="button" class="library-rename-reset" data-rename-reset="' + ex.id + '">' + L('恢复默认中文名', 'Reset to default') + '</button>' : '') +
          '</div>'
        : '<div class="library-title-row"><strong>' + escapeHtml(title) + '</strong><button type="button" class="library-rename-btn' + (hasCustom ? ' is-custom' : '') + '" data-library-rename="' + ex.id + '" title="' + L('修改该动作中文名', 'Edit Chinese name') + '" aria-label="' + L('修改该动作中文名', 'Edit Chinese name') + '">' + icon('edit') + '</button></div>';
      return '<article class="library-item">' +
        '<div class="library-media-wrap" data-gif="' + gif + '" data-thumb="' + thumb + '" title="' + L('点我播放/暂停动图','Tap to play/pause') + '">' +
          '<img src="' + thumb + '" alt="' + escapeHtml(title) + ' 3D" loading="lazy" decoding="async" referrerpolicy="no-referrer">' +
          (gif ? '<span class="gif-tag">' + L('▶ 动图','▶ GIF') + '</span>' : '') +
        '</div>' +
        titleHtml +
        '<span class="library-en">' + escapeHtml(subtitle) + '</span>' +
        '<span class="library-meta">' + escapeHtml(label) + ' · ' + escapeHtml(eqText) + '</span>' +
        '<div class="library-card-actions"><button type="button" class="extra-primary" data-library-add="' + ex.id + '">' + L('加入训练','Add') + '</button><button type="button" class="library-anatomy-btn" data-library-anatomy="' + ex.id + '">' + L('肌肉图','Muscles') + '</button></div>' +
      '</article>';
    }).join('') + (list.length > libraryLimit ? '<button type="button" class="library-load-more" id="loadMoreExercises">' + L('查看更多动作（还有 ' + (list.length - libraryLimit) + ' 个）', 'Show more (' + (list.length - libraryLimit) + ' left)') + '</button>' : '') : '<p class="library-status" style="grid-column:1/-1;text-align:center;padding:24px 0;">' + L('没有匹配动作，' + (typed ? '点上方按钮直接用这个名字添加。' : '可以点击“自己填写动作”。'), 'No match — ' + (typed ? 'tap the button above to add it with this name.' : 'tap “Enter my own exercise”.')) + '</p>';
    $('libraryList').querySelectorAll('.library-media-wrap').forEach(wrap => {
      wrap.onclick = () => {
        const gif = wrap.dataset.gif;
        const img = wrap.querySelector('img');
        const tag = wrap.querySelector('.gif-tag');
        if (!gif || !img) return;
        if (img.src === gif) {
          img.src = wrap.dataset.thumb;
          if (tag) { tag.textContent = L('▶ 动图','▶ GIF'); tag.classList.remove('playing'); }
        } else {
          img.src = gif;
          if (tag) { tag.textContent = L('■ 动图中','■ Playing'); tag.classList.add('playing'); }
        }
      };
    });
    $('libraryList').querySelectorAll('img').forEach(img=>{img.onerror=()=>{img.style.opacity='0.25';};});
    $('libraryList').querySelectorAll('[data-library-rename]').forEach(button=>button.onclick=()=>{
      editingLibraryId = button.dataset.libraryRename;
      renderLibrary();
      const inp = $('libraryList').querySelector('[data-rename-input="' + editingLibraryId + '"]');
      if (inp) { inp.focus(); inp.select?.(); }
    });
    const commitRename = id => {
      const inp = $('libraryList').querySelector('[data-rename-input="' + id + '"]');
      const val = String(inp?.value || '').trim();
      if (!val) {
        const fallback = app().resetCatalogZhOverride ? app().resetCatalogZhOverride(id) : '';
        editingLibraryId = '';
        renderLibrary();
        if (fallback) showToast(L('已恢复默认中文名「' + fallback + '」', 'Reset to default: “' + fallback + '”'));
        return;
      }
      const saved = app().setCatalogZhOverride ? app().setCatalogZhOverride(id, val) : val;
      editingLibraryId = '';
      renderLibrary();
      showToast(L('已将中文名改为「' + saved + '」（动作库与推荐同步）', 'Chinese name saved: “' + saved + '”'));
    };
    $('libraryList').querySelectorAll('[data-rename-save]').forEach(button=>button.onclick=()=>commitRename(button.dataset.renameSave));
    $('libraryList').querySelectorAll('[data-rename-cancel]').forEach(button=>button.onclick=()=>{ editingLibraryId = ''; renderLibrary(); });
    $('libraryList').querySelectorAll('[data-rename-reset]').forEach(button=>button.onclick=()=>{
      const id = button.dataset.renameReset;
      const fallback = app().resetCatalogZhOverride ? app().resetCatalogZhOverride(id) : '';
      editingLibraryId = '';
      renderLibrary();
      showToast(L('已恢复默认中文名「' + fallback + '」', 'Reset to default: “' + fallback + '”'));
    });
    $('libraryList').querySelectorAll('[data-rename-input]').forEach(inp=>{
      inp.addEventListener('keydown', e => {
        if (e.key === 'Enter' && !e.isComposing) { e.preventDefault(); commitRename(inp.dataset.renameInput); }
        else if (e.key === 'Escape') { e.preventDefault(); editingLibraryId = ''; renderLibrary(); }
      });
    });
    $('libraryList').querySelectorAll('[data-library-add]').forEach(button=>button.onclick=()=>{
      const ex=catalog.find(item=>item.id===button.dataset.libraryAdd);if(!ex)return;
      library.close();
      addExerciseFromCatalogOrMachine(ex);
    });
    $('libraryList').querySelectorAll('[data-library-anatomy]').forEach(button=>button.onclick=()=>{
      const ex=catalog.find(item=>item.id===button.dataset.libraryAnatomy);if(!ex)return;
      openExerciseAnatomyModal({ name: zhNameOf(ex, names), catalogId: ex.id, muscleGroup: ex.group || '' }, {
        onAdd: () => { library.close(); addExerciseFromCatalogOrMachine(ex); }
      });
    });
    const loadBtn = $('loadMoreExercises');
    if (loadBtn) loadBtn.onclick = () => { libraryLimit += 20; renderLibrary(); };
  }
  const openPickers = new Set(); // 展开着选择器的动作，卡片重绘后保持展开
  // 自己填写名字的动作（没关联动作库）：在名字下面提示「动作库里可能是」，点一下就关联，名字保留自己的叫法
  function addMatchSuggestions(card, ex) {
    const box = document.createElement('div');
    box.className = 'match-box';
    card.querySelector('.exercise-head').after(box);
    let timer = 0;
    const paint = () => {
      const name = String(ex.name || '').trim();
      const linked = ex.catalogId || matchExercise(ex);
      const list = (!linked && !ex.matchDismissed && name.length >= 2) ? suggestCatalogMatches(name) : [];
      box.hidden = !list.length;
      if (!list.length) { box.innerHTML = ''; return; }
      const names = customZhNames();
      box.innerHTML = '<div class="match-head"><span>' + L('动作库里可能是：', 'Could be one of these:') + '</span><button type="button" class="match-dismiss">' + L('都不是', 'None of these') + '</button></div><div class="match-list">' + list.map(item => '<button type="button" class="match-item" data-match="' + item.id + '"><strong>' + escapeHtml(I18N.mode === 'en' ? item.name : zhNameOf(item, names)) + '</strong><span>' + escapeHtml(I18N.mode === 'en' ? zhNameOf(item, names) : item.name) + '</span></button>').join('') + '</div>';
      box.querySelector('.match-dismiss').onclick = () => { ex.matchDismissed = true; saveState(); paint(); };
      box.querySelectorAll('[data-match]').forEach(button => button.onclick = () => {
        const item = catalog.find(entry => entry.id === button.dataset.match);
        if (!item) return;
        ex.catalogId = item.id;
        delete ex.matchDismissed;
        const vault = app().loadVault();
        const key = app().findVaultKey(vault, ex.name, item.id);
        if (!ex.tips && vault[key]?.tips) ex.tips = vault[key].tips;
        saveState(); render();
        showToast(L('已关联动作库「' + zhNameOf(item, names) + '」，名字保留你的叫法', 'Linked to “' + item.name + '” — your name is kept'));
      });
    };
    paint();
    card.querySelector('[data-field="name"]').addEventListener('input', () => { delete ex.matchDismissed; clearTimeout(timer); timer = setTimeout(paint, 250); });
  }
  function addMuscleControls() {
    document.querySelectorAll('#exerciseList [data-exercise]').forEach(card=>{
      const ex=app().getState().current.exercises.find(item=>item.id===card.dataset.exercise);if(!ex)return;
      const row=document.createElement('div');row.className='muscle-edit';
      const paint=()=>{
        const keys=exerciseMuscleKeys(ex), open=openPickers.has(ex.id);
        const picked=parseMuscles(ex.muscles).length>0||parseGroups(ex.muscleGroup).length>0;
        row.innerHTML='<div class="muscle-edit-head"><span>'+L('训练部位','Muscles')+'</span><div class="muscle-head-btns"><button type="button" class="muscle-anatomy-btn" title="'+L('查看解剖图解','Anatomy diagram')+'">'+icon('anatomy')+' <span>'+L('解剖图','Anatomy')+'</span></button><button type="button" class="muscle-toggle">'+(open?L('完成','Done'):L('修改','Edit'))+'</button></div></div>'+
          '<div class="muscle-summary'+(keys.length?'':' empty')+'">'+(keys.length?escapeHtml(keys.map(muscleName).join(' · '))+(picked?'':'<span class="muscle-auto">'+L('自动识别','auto')+'</span>'):escapeHtml(L('未识别，点「修改」选择练到的肌肉','Not recognized — tap Edit to pick muscles')))+'</div>'+
          (open?'<div class="muscle-picker">'+musclePicker(keys)+'</div>':'');
        row.querySelector('.muscle-anatomy-btn').onclick=()=>openExerciseAnatomyModal(ex);
        row.querySelector('.muscle-toggle').onclick=()=>{if(open)openPickers.delete(ex.id);else openPickers.add(ex.id);paint();};
        bindMuscleChips(row,()=>exerciseMuscleKeys(ex),next=>{setExerciseMuscles(ex,next);saveState();paint();if(typeof window.renderReview==='function')window.renderReview();});
      };
      paint();card.appendChild(row);
      addMatchSuggestions(card, ex);
      card.querySelector('[data-field="name"]').addEventListener('input', () => {
        paint();
      });
    });
  }
  const originalExercises=renderExercises;
  renderExercises=function(){originalExercises();addMuscleControls();};
  const originalHistory=renderHistory;
  renderHistory=function(){originalHistory();document.querySelectorAll('#historyList [data-share-index]').forEach(button=>{
    const trigger=document.createElement('button');trigger.type='button';trigger.className='poster-trigger';trigger.textContent=L('生成打卡图','Poster');
    trigger.onclick=()=>openPoster(app().getState().sessions[Number(button.dataset.shareIndex)],false);
    button.parentElement.prepend(trigger);
  });};
  const posterButton=document.createElement('button');posterButton.type='button';posterButton.className='poster-trigger';posterButton.innerHTML=L('生成训练打卡图','Create workout poster');
  posterButton.style.cssText='width:100%;margin-bottom:24px';
  posterButton.onclick=()=>{syncMeta();const current=app().getState().current.exercises.length>0;openPoster(current?{...app().getState().current,volume:totalVolume()}:app().getState().sessions[0],current);};
  document.querySelector('.notes').after(posterButton);
  const shareImageButton=document.createElement('button');shareImageButton.type='button';shareImageButton.className='poster-trigger';shareImageButton.style.cssText='width:100%;margin-top:12px';shareImageButton.innerHTML=L('生成图片打卡','Create image check-in');
  $('previewCoachViewBtn').after(shareImageButton);
  shareImageButton.onclick=()=>{const session=app().getState().current.exercises.length?app().getState().current:app().getState().sessions[0];closeShareModal();openPoster(session,session===app().getState().current);};
  const muscleAdjust=document.createElement('details');muscleAdjust.className='poster-muscles';muscleAdjust.innerHTML='<summary>'+L('调整训练部位','Adjust muscles')+'</summary><div id="posterMuscleFields"></div>';$('posterName').parentElement.after(muscleAdjust);
  let posterSession=null, posterDraft=false, posterBlob=null, posterUrl=null, renderId=0;
  function openPoster(session,draft) {
    if(!session?.exercises?.length){showToast(L('先填写或保存一次训练','Fill in or save a session first'));return;}
    posterSession=JSON.parse(JSON.stringify(session));posterDraft=Boolean(draft);
    $('posterName').value=localStorage.getItem('workout-poster-name')||L('我的训练','My Workout');
    $('posterMuscleFields').innerHTML=posterSession.exercises.map((ex,index)=>'<div class="poster-muscle-field" data-poster-muscle="'+index+'"></div>').join('');
    $('posterMuscleFields').querySelectorAll('[data-poster-muscle]').forEach(field=>{
      const index=Number(field.dataset.posterMuscle), ex=posterSession.exercises[index];
      const paint=()=>{
        field.innerHTML='<span class="poster-muscle-name">'+escapeHtml(ex.name)+'</span><div class="muscle-picker">'+musclePicker(exerciseMuscleKeys(ex))+'</div>';
        bindMuscleChips(field,()=>exerciseMuscleKeys(ex),next=>{setExerciseMuscles(ex,next);setExerciseMuscles(session.exercises[index],next);saveState();paint();buildPoster();});
      };
      paint();
    });
    poster.showModal();buildPoster();
  }
  $('posterName').addEventListener('input',()=>{localStorage.setItem('workout-poster-name',$('posterName').value);buildPoster();});
  function drawFemaleBody(ctx,active,x,y,width,height,side) {
    const model = window.WORKOUT_FEMALE_BODY[side];
    // 这一面要点亮的部位：[slug, 路径下标或 null, 裁切或 null]
    const lit = [];
    active.forEach(key => (MUSCLES[key]?.parts || []).forEach(([view, slug, indices, clip]) => { if (view === side) lit.push([slug, indices || null, clip || null]); }));
    const [vx,vy,vw,vh] = model.viewBox;
    const scale = Math.min(width/vw,height/vh);
    ctx.save();
    ctx.translate(x+(width-vw*scale)/2,y+(height-vh*scale)/2);
    ctx.scale(scale,scale);ctx.translate(-vx,-vy);
    ctx.strokeStyle='#687079';ctx.lineWidth=2.4;
    ctx.fillStyle='#25282d';
    const outline = new Path2D(model.outline);
    ctx.fill(outline);ctx.stroke(outline);
    model.parts.forEach(part=>{
      if(part.slug==='hair'){
        // Restyle the source hair into a compact top bun; crop the ponytail.
        const cx=side==='front'?320:1142;
        ctx.save();ctx.beginPath();ctx.ellipse(cx,130,78,98,0,0,Math.PI*2);ctx.clip();
        ctx.fillStyle='#737b84';part.paths.forEach(path=>ctx.fill(new Path2D(path)));ctx.restore();
        ctx.fillStyle='#737b84';ctx.beginPath();ctx.ellipse(cx,30,31,35,-0.12,0,Math.PI*2);ctx.fill();
        return;
      }
      ctx.fillStyle=part.slug==='head'?'#343940':'#59616b';
      part.paths.forEach(path=>ctx.fill(new Path2D(path)));
      part.paths.forEach((path,index)=>{
        const hits=lit.filter(([slug,indices])=>slug===part.slug&&(!indices||indices.includes(index)));
        if(!hits.length)return;
        const clips=hits.map(hit=>hit[2]);
        ctx.fillStyle='#62d47c';
        if(clips.includes(null)||(clips.includes('upper')&&clips.includes('lower'))){ctx.fill(new Path2D(path));return;}
        ctx.save();ctx.beginPath();
        if(clips.includes('upper'))ctx.rect(vx,vy,vw,CHEST_SPLIT_Y-vy);else ctx.rect(vx,CHEST_SPLIT_Y,vw,vy+vh-CHEST_SPLIT_Y);
        ctx.clip();ctx.fill(new Path2D(path));ctx.restore();
      });
    });
    ctx.restore();
  }
  function drawLabeledBody(ctx,active,x,y,side) {
    const bx=x+65, by=y, bw=200, bh=430;
    drawFemaleBody(ctx,active,bx,by,bw,bh,side);
    const model=window.WORKOUT_FEMALE_BODY[side];
    const [vx,vy,vw,vh]=model.viewBox, scale=Math.min(bw/vw,bh/vh);
    const labels=side==='front'?[
      ['上胸','Upper chest',['upper_chest'],270,340,'left',87],
      ['中下胸','Mid/lower chest',['mid_chest'],265,395,'left',121],
      ['二头','Biceps',['biceps'],185,430,'left',174],
      ['腹肌','Abs',['abs','obliques'],290,540,'left',237],
      ['股四头','Quads',['quads'],245,810,'left',321],
      ['前束','Front delt',['front_delt'],425,325,'right',73],
      ['中束','Side delt',['side_delt'],453,355,'right',108],
      ['前臂','Forearm',['forearms'],500,540,'right',193],
      ['内收肌','Adductors',['adductors'],352,805,'right',278],
      ['小腿','Calves',['calves'],380,1160,'right',370]
    ]:[
      ['后束','Rear delt',['rear_delt'],1008,333,'left',93],
      ['三头','Triceps',['triceps'],995,440,'left',154],
      ['下背','Low back',['lower_back'],1100,550,'left',227],
      ['斜方肌','Traps',['traps'],1180,345,'right',73],
      ['背阔肌','Lats',['lats'],1190,455,'right',141],
      ['臀中肌','Glute med',['glute_med'],1180,640,'right',211],
      ['臀大肌','Glute max',['glute_max'],1190,715,'right',252],
      ['腘绳肌','Hamstrings',['hamstrings'],1200,850,'right',322],
      ['小腿','Calves',['calves'],1200,1120,'right',383]
    ];
    const labelFont='-apple-system, BlinkMacSystemFont, "PingFang SC", sans-serif';
    const mode=I18N.mode;
    ctx.save();
    ctx.textBaseline='middle';
    labels.forEach(([zh,en,keys,px,py,edge,ly])=>{
      const lit=keys.some(key=>active.has(key));
      const tx=x+(edge==='left'?0:330), ty=y+ly;
      // 英文标签比中文长：按实际文字宽度决定引线终点，避免线压到字上
      // 英文界面：英文标签下面再写一行小号中文，方便对照肌肉名称
      const lines=mode==='zh'?[[zh,18]]:[[en,15],[zh,12]];
      const width=Math.max(...lines.map(([value,size])=>{ctx.font=size+'px '+labelFont;return ctx.measureText(value).width;}));
      const endX=edge==='left'?Math.max(x+60,tx+width+6):Math.min(x+270,tx-width-6);
      const pointX=bx+(bw-vw*scale)/2+(px-vx)*scale;
      const pointY=by+(bh-vh*scale)/2+(py-vy)*scale;
      ctx.strokeStyle=lit?'#5ea973':'#3e454b';ctx.lineWidth=1.1;
      ctx.beginPath();ctx.moveTo(pointX,pointY);
      ctx.lineTo(endX+(edge==='left'?12:-12),ty);ctx.lineTo(endX,ty);ctx.stroke();
      ctx.textAlign=edge==='left'?'left':'right';ctx.fillStyle=lit?'#75df8d':'#7d858c';
      if(lines.length===1){ctx.font=lines[0][1]+'px '+labelFont;ctx.fillText(lines[0][0],tx,ty);}
      else{ctx.font=lines[0][1]+'px '+labelFont;ctx.fillText(lines[0][0],tx,ty-7);ctx.font=lines[1][1]+'px '+labelFont;ctx.fillText(lines[1][0],tx,ty+10);}
    });
    ctx.restore();
  }
  function buildPoster() {
    if(!posterSession)return;const ticket=++renderId;
    const session=posterSession, exercises=session.exercises, summary=muscleSummary(exercises);
    const canvas=document.createElement('canvas');canvas.width=960;
    const ctx=canvas.getContext('2d');const font='-apple-system, BlinkMacSystemFont, "PingFang SC", "Microsoft YaHei", sans-serif';
    const textLines=(text,max,size)=>{ctx.font=size+'px '+font;const result=[];let line='';for(const char of String(text||'')){if(char==='\n'){result.push(line);line='';continue;}if(ctx.measureText(line+char).width>max&&line){result.push(line);line=char;}else line+=char;}result.push(line);return result;};
    const mode=I18N.mode;
    const rows=exercises.map(ex=>({ex,title:textLines(ex.name||L('未命名动作','Unnamed exercise'),804,32),english:mode==='zh'?'':(matchExercise(ex)?.name||''),setRows:Math.max(1,Math.ceil((ex.sets||[]).length/3))}));
    const rowHeight=row=>row.title.length*42+(row.english?30:0)+row.setRows*55+58;
    const notes=session.notes?textLines(session.notes,804,24):[];
    canvas.height=830+rows.reduce((height,row)=>height+rowHeight(row),0)+(notes.length?notes.length*34+85:0)+100;
    const gradient=ctx.createLinearGradient(0,0,960,canvas.height);gradient.addColorStop(0,'#17191c');gradient.addColorStop(1,'#202a23');ctx.fillStyle=gradient;ctx.fillRect(0,0,960,canvas.height);
    function text(value,x,y,size=26,color='#e7ebe7',bold=false){ctx.fillStyle=color;ctx.font=(bold?'600 ':'')+size+'px '+font;ctx.fillText(String(value),x,y);}
    function card(x,y,w,h){ctx.fillStyle='#202328';ctx.beginPath();ctx.roundRect(x,y,w,h,30);ctx.fill();}
    const posterDate=new Date(session.date+'T12:00:00');
    const weekday=Number.isNaN(posterDate.getTime())?'':L(new Intl.DateTimeFormat('zh-CN',{weekday:'long'}).format(posterDate),new Intl.DateTimeFormat('en-US',{weekday:'long'}).format(posterDate));
    text(session.date?session.date+' '+weekday:L('日期未填写','No date'),42,69,25,'#d5dad6');
    card(36,110,888,620);text($('posterName').value.trim()||L('我的训练','My Workout'),76,169,32,'#f2f5f1',true);
    text((posterDraft?L('本次训练草稿','Draft'):L('已保存的训练','Saved session'))+(posterSession.type==='self'?L(' · 自主训练',' · Self training'):''),76,205,20,'#8f9993');
    drawLabeledBody(ctx,summary.muscles,50,235,'front');drawLabeledBody(ctx,summary.muscles,390,235,'back');
    text(L('正面','Front'),192,692,20,'#8f9993');text(L('背面','Back'),532,692,20,'#8f9993');
    // 右侧数据栏的说明文字：对照模式中文下面再写一行小号英文
    const statLabel=(zh,en,y)=>text(L(zh,en),755,y,mode==='zh'?20:18,'#8f9993');
    const notRecorded=L('未记录','N/A');
    const volume=exercises.reduce((sum,ex)=>sum+exerciseVolume(ex),0);
    text(volume.toLocaleString(),755,280,32,'#6fe38a',true);statLabel('总容量（kg）','Volume (kg)',316);
    text(session.duration?session.duration+L(' 分',' min'):notRecorded,755,400,30,'#6fe38a',true);statLabel('训练时长','Duration',437);
    text(session.calories?session.calories+' kcal':notRecorded,755,518,26,'#6fe38a',true);statLabel('热量（估算）','Calories (est.)',555);
    text(exercises.length+L(' 个动作',exercises.length===1?' exercise':' exercises'),755,629,24,'#6fe38a',true);
    const muscleText=summary.keys.length?(mode==='zh'?'训练部位：'+summary.keys.map(key=>MUSCLES[key].zh).join('、'):'Muscles: '+summary.keys.map(muscleName).join(', ')):L('训练部位未标注','No muscles tagged');
    const muscleLines=textLines(muscleText,864,23).slice(0,2);muscleLines.forEach((line,index)=>text(line,48,(muscleLines.length>1?765:779)+index*30,23,'#75df8d'));
    let y=820;
    const detailHeight=rows.reduce((height,row)=>height+rowHeight(row),0)+(notes.length?notes.length*34+85:0);
    card(36,y,888,detailHeight+30);y+=45;
    rows.forEach(({ex,title,english,setRows})=>{
      title.forEach(line=>{text(line,76,y,32,'#f2f5f1',true);y+=42;});
      if(english){text(english,76,y-8,22,'#8f9993');y+=30;}
      const timed=app().isTimedEx?app().isTimedEx(ex):false;
      (ex.sets||[]).forEach((set,index)=>{
        const x=76+(index%3)*274,sy=y+Math.floor(index/3)*55;
        text(index+1,x,sy,18,'#8f9993');
        let value='';
        if(timed){
          value=(set.seconds!==''&&set.seconds!==undefined&&set.seconds!==null)?set.seconds+' s':L('秒数未填','no sec');
        }else{
          const weight=set.weight!==''&&set.weight!==undefined&&set.weight!==null?set.weight+'kg × ':'';
          value=weight+(set.reps!==''&&set.reps!==undefined?set.reps+L('次',' reps'):L('次数未填','no reps'));
        }
        text(value,x+28,sy,23);
        if(set.done)text('✓',x+238,sy,20,'#548362');
      });
      if(!ex.sets?.length)text(L('组数未记录','No sets'),76,y,23,'#8f9993');
      y+=setRows*55+16;ctx.strokeStyle='#363d3b';ctx.beginPath();ctx.moveTo(76,y);ctx.lineTo(884,y);ctx.stroke();y+=42;
    });
    if(notes.length){text(L('训练备注','Notes'),76,y,28,'#f2f5f1',true);y+=38;notes.forEach(line=>{text(line,76,y,24,'#a1aaa3');y+=34;});}
    text(summary.unknown?L(summary.unknown+' 个动作未标注肌群 · 可在动作记录中选择部位',summary.unknown+' exercise(s) untagged — pick muscles in the log'):L('着色表示动作涉及的主要肌群，不代表刺激强度','Highlighted = main muscles involved, not intensity'),48,canvas.height-63,19,'#7e8982');
    text(L('训练日志 · 我的真实打卡','Workout Log · real check-ins'),48,canvas.height-28,18,'#7e8982');
    $('posterPreview').src=canvas.toDataURL('image/png');
    $('posterNote').textContent=L('iPhone 点「保存图片」后选「存储图像」即可存进相册，也可以长按图片保存。训练部位可在上方「调整训练部位」里多选。','On iPhone, tap “Save image” then “Save Image” to put it in Photos, or long-press the image. Pick multiple muscles under “Adjust muscles” above.');
    posterBlob=null;$('sharePoster').disabled=true;$('downloadPoster').removeAttribute('href');
    canvas.toBlob(blob=>{if(ticket!==renderId||!blob)return;posterBlob=blob;if(posterUrl)URL.revokeObjectURL(posterUrl);posterUrl=URL.createObjectURL(blob);$('downloadPoster').href=posterUrl;$('downloadPoster').download=L('训练打卡-','workout-')+(session.date||L('未填写日期','no-date'))+'.png';$('sharePoster').disabled=false;},'image/png');
  }
  // iOS 上 <a download> 只会打开一个 PNG 文件页面，存不进相册；手机上改用系统分享面板，里面有「存储图像」
  $('downloadPoster').addEventListener('click',async event=>{
    if(!posterBlob||!/iphone|ipad|android/i.test(navigator.userAgent))return;
    const file=new File([posterBlob],$('downloadPoster').download||'workout.png',{type:'image/png'});
    if(!navigator.canShare?.({files:[file]}))return;
    event.preventDefault();
    try{await navigator.share({files:[file]});}catch(error){if(error.name!=='AbortError')showToast(L('请长按上方图片，选择「存储到照片」','Long-press the image above and choose “Save to Photos”'));}
  });
  // 网页不能不经确认直接写进相册：手机上走系统分享面板（第一个选项就是「存储图像」），电脑上直接下载
  async function saveImageBlob(blob, name) {
    const file = new File([blob], name, { type: blob.type || 'image/png' });
    if (/iphone|ipad|android/i.test(navigator.userAgent) && navigator.canShare?.({ files: [file] })) {
      try { await navigator.share({ files: [file] }); return; } catch (error) { if (error.name === 'AbortError') return; }
    }
    const url = URL.createObjectURL(file);
    const link = document.createElement('a');
    link.href = url; link.download = name; document.body.appendChild(link); link.click(); link.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1500);
  }
  document.body.insertAdjacentHTML('beforeend', '<dialog class="extra-dialog" id="imageDialog"><header class="extra-header"><h2 id="imageDialogTitle"></h2><button class="extra-close" id="closeImageDialog" aria-label="关闭" data-en-aria="Close">×</button></header><div class="image-result-wrap"><img id="imageResult" alt=""></div><div class="poster-actions"><button type="button" class="extra-primary" id="saveImageResult" data-en="Save to Photos">存到相册</button></div><p class="poster-note" data-en="iPhone: tap “Save to Photos”, then “Save Image” — or long-press the image and choose “Add to Photos”.">iPhone：点「存到相册」后选「存储图像」；也可以长按图片，选「添加到照片」。</p></dialog>');
  I18N.apply($('imageDialog'));
  let resultBlob = null, resultName = '', resultUrl = '';
  window.showImageResult = (blob, name, title) => {
    resultBlob = blob; resultName = name;
    if (resultUrl) URL.revokeObjectURL(resultUrl);
    resultUrl = URL.createObjectURL(blob);
    $('imageDialogTitle').textContent = title;
    $('imageResult').src = resultUrl;
    $('imageDialog').showModal();
  };
  $('closeImageDialog').onclick = () => $('imageDialog').close();
  $('saveImageResult').onclick = () => { if (resultBlob) saveImageBlob(resultBlob, resultName); };
  $('sharePoster').onclick=async()=>{
    if(!posterBlob)return;const file=new File([posterBlob],L('训练打卡.png','workout.png'),{type:'image/png'});
    if(navigator.canShare?.({files:[file]})){try{await navigator.share({files:[file],title:L('我的训练打卡','My workout check-in')});}catch(error){if(error.name!=='AbortError')showToast(L('请点击保存图片，或长按图片保存','Tap “Save image”, or long-press the image'));}}
    else{$('downloadPoster').click();showToast(L('图片已准备下载，可保存后发给教练','Image ready — save it and send it to your coach'));}
  };

  // ================= 动作宝典 (教学知识库) 弹窗控制器 =================
  const vaultModal = $('vaultModal');
  const openVaultBtn = $('openVaultBtn');
  const closeVaultBtn = $('closeVault');
  const vaultSearch = $('vaultSearch');
  const vaultPills = $('vaultPills');
  const vaultList = $('vaultList');

  let currentVaultGroup = '';

  function openVault() {
    if (vaultSearch) vaultSearch.value = '';
    currentVaultGroup = '';
    if (vaultPills) {
      vaultPills.querySelectorAll('.vault-pill').forEach(b => b.classList.toggle('active', b.dataset.vaultGroup === ''));
    }
    renderVaultList();
    if (vaultModal) vaultModal.showModal();
  }

  if (openVaultBtn) openVaultBtn.onclick = openVault;
  if (closeVaultBtn) closeVaultBtn.onclick = () => vaultModal && vaultModal.close();
  if (vaultModal) {
    vaultModal.addEventListener('click', event => {
      if (event.target === vaultModal) {
        const box = vaultModal.getBoundingClientRect();
        if (event.clientX < box.left || event.clientX > box.right || event.clientY < box.top || event.clientY > box.bottom) {
          vaultModal.close();
        }
      }
    });
  }

  if (vaultSearch) {
    vaultSearch.addEventListener('input', () => renderVaultList());
  }

  if (vaultPills) {
    vaultPills.querySelectorAll('.vault-pill').forEach(btn => {
      btn.addEventListener('click', () => {
        vaultPills.querySelectorAll('.vault-pill').forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        currentVaultGroup = btn.dataset.vaultGroup || '';
        renderVaultList();
      });
    });
  }

  function renderVaultList() {
    if (!vaultList) return;
    const vault = app().loadVault ? app().loadVault() : {};
    const query = clean(vaultSearch?.value || '');
    const sessions = app().getState()?.sessions || [];

    // 计算各动作 PR
    const prMap = {}, prKeyByCatalog = {};
    sessions.forEach(s => {
      (s.exercises || []).forEach(ex => {
        const rawName = (ex.name || '').trim();
        if (!rawName) return;
        const timed = app().isTimedEx ? app().isTimedEx(ex) : false;
        const key = clean(rawName);
        if (ex.catalogId && !prKeyByCatalog[ex.catalogId]) prKeyByCatalog[ex.catalogId] = key;
        if (!prMap[key]) prMap[key] = { maxW: 0, reps: 0, maxSec: 0, sets: 0, lastDate: s.date || '' };
        (ex.sets || []).forEach(set => {
          if (timed) {
            const sec = parseInt(set.seconds, 10) || 0;
            if (sec > 0) {
              prMap[key].sets += 1;
              if (sec > prMap[key].maxSec) prMap[key].maxSec = sec;
            }
            return;
          }
          const w = parseFloat(set.weight) || 0;
          const r = parseInt(set.reps, 10) || 0;
          if (w > 0 || r > 0) {
            prMap[key].sets += 1;
            if (w > prMap[key].maxW) {
              prMap[key].maxW = w;
              prMap[key].reps = r;
            } else if (w === prMap[key].maxW && r > prMap[key].reps) {
              prMap[key].reps = r;
            }
          }
        });
      });
    });

    let items = Object.entries(vault).map(([key, item]) => {
      const match = matchExercise({ name: item.name, catalogId: item.catalogId });
      const groupKeys = parseGroups(item.muscleGroup).length ? parseGroups(item.muscleGroup) : catalogGroups(match);
      const groupKey = groupKeys[0] || '';
      const equipKey = match ? (match.equipment || '') : '';
      const pr = prMap[key] || (item.catalogId && prMap[prKeyByCatalog[item.catalogId]]) || null;
      return {
        key,
        name: item.name,
        enName: match?.name || '',
        tips: item.tips || '',
        videoUrl: item.videoUrl || '',
        updatedAt: item.updatedAt || (pr?.lastDate || ''),
        match,
        groupKey,
        // 预设动作：还没练过、口诀也没改过
        preset: Boolean(item.preset) && !pr,
        groupKeys,
        groupLabel: groupKeys.map(key => groups[key]).join(' · ') || I18N.term('力量动作','Strength'),
        equipLabel: equipment[equipKey] || equipKey || I18N.term('自由重量','Free weight'),
        pr: pr && pr.maxW > 0 ? pr : null
      };
    });

    const totalCount = items.length;
    const hasTipsCount = items.filter(i => i.tips && i.tips.trim()).length;
    const practicedCount = items.filter(i => !i.preset).length;
    if ($('vaultCountSub')) {
      $('vaultCountSub').textContent = L('共 ' + totalCount + ' 个动作 · ' + hasTipsCount + ' 个有要领 · 练过 ' + practicedCount + ' 个', totalCount + ' exercises · ' + hasTipsCount + ' with cues · ' + practicedCount + ' practiced');
    }

    // 过滤
    items = items.filter(item => {
      if (currentVaultGroup) {
        if (currentVaultGroup === 'arms') {
          if (!item.groupKeys.some(key => key === 'biceps' || key === 'triceps' || key === 'forearms')) return false;
        } else if (!item.groupKeys.includes(currentVaultGroup)) {
          return false;
        }
      }
      if (query) {
        if (!scoreSearchMatch(vaultSearch?.value || '', item.name + ' ' + item.enName, item.tips + ' ' + item.groupLabel + ' ' + item.equipLabel)) return false;
      }
      return true;
    });

    // 排序：自己练过的排在预设前面；再按有没有要领、更新时间
    items.sort((a, b) => {
      if (a.preset !== b.preset) return a.preset ? 1 : -1;
      const hasTipA = Boolean(a.tips && a.tips.trim());
      const hasTipB = Boolean(b.tips && b.tips.trim());
      if (hasTipA !== hasTipB) return hasTipB ? 1 : -1;
      return String(b.updatedAt || '').localeCompare(String(a.updatedAt || ''));
    });

    if (!items.length) {
      if (totalCount === 0) {
        vaultList.innerHTML = '<div class="vault-empty"><div class="vault-empty-icon">' + icon('book') + '</div><strong>' + L('还没有沉淀动作教学要领', 'No form cues yet') + '</strong><p style="margin:8px 0 0;">' + L('在训练中添加动作并在下方写下教练口诀，<br>保存训练后就会自动在这里生成你的专属动作宝典！', 'Add exercises and jot down your coach’s cues below each one — they’ll collect here once you save the session.') + '</p></div>';
      } else {
        vaultList.innerHTML = '<div class="vault-empty"><p>' + L('没有找到符合条件的动作教学要领。', 'Nothing matches.') + '</p></div>';
      }
      return;
    }

    vaultList.innerHTML = items.map(item => {
      const match = item.match;
      const thumb = match?.img ? CDN_BASE + match.img : (match?.gif ? CDN_BASE + match.gif : '');
      const gif = match?.gif ? CDN_BASE + match.gif : '';
      const hasTips = Boolean(item.tips && item.tips.trim());

      const mediaHtml = thumb ? (
        '<div class="vault-media-wrap" data-gif="' + gif + '" data-thumb="' + thumb + '" title="' + L('点击播放/暂停示范', 'Tap to play/pause') + '">' +
          '<img src="' + thumb + '" alt="' + escapeHtml(item.name) + ' 3D" loading="lazy" decoding="async" referrerpolicy="no-referrer">' +
          (gif ? '<span class="vault-gif-tag">' + L('▶ 动图', '▶ GIF') + '</span>' : '') +
        '</div>'
      ) : (
        '<div class="vault-media-wrap" style="background:#22252a; display:grid; place-items:center; color:var(--green); font-size:24px;">' + icon('dumbbell') + '</div>'
      );

      return '<article class="vault-card" data-vault-key="' + escapeHtml(item.key) + '">' +
        '<div class="vault-card-top">' +
          mediaHtml +
          '<div class="vault-card-info">' +
            '<div class="vault-card-meta">' +
              '<span class="vault-group-badge">' + escapeHtml(item.groupLabel) + '</span>' +
              '<span class="vault-equip-badge">' + escapeHtml(item.equipLabel) + '</span>' +
            '</div>' +
            '<strong class="vault-card-title">' + escapeHtml(item.name) + '</strong>' +
            (item.enName ? '<span class="vault-card-en">' + escapeHtml(item.enName) + '</span>' : '') +
          '</div>' +
        '</div>' +
        '<div class="vault-tip-box">' +
          '<div class="vault-tip-head">' +
            '<span>' + L('教学要领 &amp; 口诀', 'Form cues') + '</span>' +
            '<button type="button" class="vault-edit-btn" data-action="edit-tip">' + icon('edit') + ' ' + L('编辑', 'Edit') + '</button>' +
          '</div>' +
          '<div class="vault-tip-content ' + (hasTips ? '' : 'empty') + '">' +
            (hasTips ? escapeHtml(item.tips) : L('尚未记录口诀，在下次训练时填写会自动沉淀在此', 'No cues yet — add them in your next session and they’ll appear here')) +
          '</div>' +
          '<div class="vault-tip-edit-area" hidden>' +
            '<label class="vault-edit-label">' + L('动作名称', 'Exercise name') + '<input class="vault-edit-name" maxlength="40" value="' + escapeHtml(item.name) + '"></label>' +
            '<label class="vault-edit-label">' + L('教学要领 & 口诀', 'Form cues') + '</label>' +
            '<textarea class="vault-edit-textarea" rows="3" maxlength="300" placeholder="' + L('如：座椅高度齐胸；下拉先沉肩，手肘往裤兜带；避免耸肩借力...', 'e.g. seat at chest height; shoulders down first, elbows to pockets; no shrugging...') + '">' + escapeHtml(item.tips || '') + '</textarea>' +
            '<div class="vault-edit-actions">' +
              '<button type="button" class="vault-delete-btn">' + L('删除动作', 'Delete') + '</button>' +
              '<button type="button" class="vault-cancel-btn">' + L('取消', 'Cancel') + '</button>' +
              '<button type="button" class="vault-save-btn">' + L('保存修改', 'Save') + '</button>' +
            '</div>' +
          '</div>' +
        '</div>' +
        '<div class="vault-card-footer">' +
          '<span>' + (item.pr && item.pr.maxW > 0 ? L('最佳', 'Best') + ' <strong>' + item.pr.maxW + 'kg</strong> × ' + item.pr.reps + L('次', '') : (item.pr && item.pr.maxSec > 0 ? L('最佳计时', 'Best') + ' <strong>' + item.pr.maxSec + 's</strong>' : L('记录已同步', 'Synced'))) + '</span>' +
          (item.videoUrl && /^https?:\/\//i.test(item.videoUrl) ? '<a class="vault-video-link" href="' + escapeHtml(item.videoUrl) + '" target="_blank" rel="noopener noreferrer">' + L('原视频链接 ↗', 'Source video ↗') + '</a>' : '') +
          '<span>' + (item.updatedAt ? L('更新于 ', 'Updated ') + escapeHtml(item.updatedAt) : '') + '</span>' +
        '</div>' +
      '</article>';
    }).join('');

    // 事件绑定：动图切换
    vaultList.querySelectorAll('.vault-media-wrap[data-gif]').forEach(wrap => {
      wrap.onclick = () => {
        const gif = wrap.dataset.gif;
        const thumb = wrap.dataset.thumb;
        const img = wrap.querySelector('img');
        const tag = wrap.querySelector('.vault-gif-tag');
        if (!gif || !img) return;
        if (img.src === gif) {
          img.src = thumb;
          if (tag) { tag.textContent = L('▶ 动图', '▶ GIF'); tag.style.background = 'rgba(0,0,0,.7)'; tag.style.color = ''; }
        } else {
          img.src = gif;
          if (tag) { tag.textContent = L('■ 播放中', '■ Playing'); tag.style.background = 'var(--green)'; tag.style.color = '#102015'; }
        }
      };
    });

    // 事件绑定：编辑与保存口诀
    vaultList.querySelectorAll('.vault-card').forEach(card => {
      let key = card.dataset.vaultKey;
      const editBtn = card.querySelector('[data-action="edit-tip"]');
      const contentEl = card.querySelector('.vault-tip-content');
      const editArea = card.querySelector('.vault-tip-edit-area');
      const textarea = card.querySelector('.vault-edit-textarea');
      const cancelBtn = card.querySelector('.vault-cancel-btn');
      const saveBtn = card.querySelector('.vault-save-btn');
      const deleteBtn = card.querySelector('.vault-delete-btn');
      const nameInput = card.querySelector('.vault-edit-name');

      if (!editBtn || !editArea) return;

      editBtn.onclick = () => {
        contentEl.hidden = true;
        editArea.hidden = false;
        editBtn.hidden = true;
        textarea.focus();
      };

      cancelBtn.onclick = () => {
        contentEl.hidden = false;
        editArea.hidden = true;
        editBtn.hidden = false;
        textarea.value = vault[key]?.tips || '';
        nameInput.value = vault[key]?.name || '';
      };

      deleteBtn.onclick = () => {
        const name = vault[key]?.name || key;
        if (!window.confirm(L('从动作宝典删除「' + name + '」？已保存的训练记录不受影响。', 'Remove "' + name + '" from your playbook? Saved sessions are not affected.'))) return;
        delete vault[key];
        app().saveVault(vault);
        showToast(L('已删除「' + name + '」', 'Removed "' + name + '"'));
        renderVaultList();
      };

      saveBtn.onclick = () => {
        const newTips = textarea.value.trim();
        const d = new Date();
        const todayStr = d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
        // 改名：宝典按名字索引，名字变了就换一个 key；动作库 id 不变，所以以前的记录和动作库都还能对上
        const newName = nameInput.value.trim();
        if (vault[key] && newName && newName !== vault[key].name) {
          const newKey = clean(newName);
          if (newKey !== key && vault[newKey]) { showToast(L('宝典里已经有「' + vault[newKey].name + '」了', '"' + vault[newKey].name + '" is already in your playbook')); return; }
          const entry = { ...vault[key], name: newName };
          delete vault[key];
          vault[newKey] = entry;
          key = newKey;
        }
        if (!vault[key]) {
          vault[key] = { name: card.querySelector('.vault-card-title')?.textContent || key, tips: newTips, updatedAt: todayStr };
        } else {
          vault[key].tips = newTips;
          vault[key].updatedAt = todayStr;
          delete vault[key].preset; // 改过的预设就是自己的口诀了
        }
        app().saveVault(vault);
        showToast(L('已保存「' + vault[key].name + '」', 'Saved "' + vault[key].name + '"'));
        renderVaultList();
      };
    });
    window.onVaultListRendered?.(vaultList);
  }

  // ---------- 女性人体肌肉解剖 SVG 渲染与单动作图解弹窗 ----------
  let anatomySeq = 0;
  let lastAnatomyArgs = null;
  function muscleLevelColor(level, mode) {
    if (mode === 'heat') {
      if (level >= 3) return '#4ade80';
      if (level >= 2) return '#2fb864';
      return '#1f7a44';
    }
    return level === 'primary' ? '#4ade80' : '#2d7a4f';
  }
  function renderFemaleBodySvg(side, muscleLevels, mode, uid) {
    const model = window.WORKOUT_FEMALE_BODY?.[side];
    if (!model) return '';
    const [vx, vy, vw, vh] = model.viewBox;
    const cx = side === 'front' ? 320 : 1142;
    const hairClipId = 'anatHair_' + uid + '_' + side;
    const upperClipId = 'anatUpper_' + uid + '_' + side;
    const lowerClipId = 'anatLower_' + uid + '_' + side;
    const litRules = [];
    Object.entries(muscleLevels || {}).forEach(([mKey, val]) => {
      if (!val) return;
      (MUSCLES[mKey]?.parts || []).forEach(([view, slug, indices, clip]) => {
        if (view === side) litRules.push({ mKey, val, slug, indices: indices || null, clip: clip || null });
      });
    });
    const partsHtml = model.parts.map(part => {
      if (part.slug === 'hair') {
        return '<g clip-path="url(#' + hairClipId + ')" fill="#646b75">' +
          part.paths.map(d => '<path d="' + d + '"/>').join('') +
        '</g><ellipse cx="' + cx + '" cy="30" rx="31" ry="35" transform="rotate(-7 ' + cx + ' 30)" fill="#646b75"/>';
      }
      const baseFill = part.slug === 'head' ? '#343940' : '#4a515b';
      const basePaths = part.paths.map(d => '<path d="' + d + '" fill="' + baseFill + '"/>').join('');
      const overlayPaths = part.paths.map((d, idx) => {
        const hits = litRules.filter(r => r.slug === part.slug && (!r.indices || r.indices.includes(idx)));
        if (!hits.length) return '';
        return hits.map(hit => {
          const fill = muscleLevelColor(hit.val, mode);
          const cp = hit.clip === 'upper' ? ' clip-path="url(#' + upperClipId + ')"' : hit.clip === 'lower' ? ' clip-path="url(#' + lowerClipId + ')"' : '';
          return '<path class="anat-lit-path" data-anatomy-muscle="' + hit.mKey + '" d="' + d + '" fill="' + fill + '" fill-opacity="' + (hit.val === 'secondary' ? '0.78' : '0.95') + '"' + cp + '/>';
        }).join('');
      }).join('');
      return basePaths + overlayPaths;
    }).join('');
    return '<svg class="anat-svg" viewBox="' + vx + ' ' + vy + ' ' + vw + ' ' + vh + '" role="img" aria-label="' + L(side === 'front' ? '女性正面肌肉解剖图' : '女性背面肌肉解剖图', side === 'front' ? 'Front female muscle anatomy' : 'Back female muscle anatomy') + '">' +
      '<defs>' +
        '<clipPath id="' + hairClipId + '"><ellipse cx="' + cx + '" cy="130" rx="78" ry="98"/></clipPath>' +
        '<clipPath id="' + upperClipId + '"><rect x="' + vx + '" y="' + vy + '" width="' + vw + '" height="' + (CHEST_SPLIT_Y - vy) + '"/></clipPath>' +
        '<clipPath id="' + lowerClipId + '"><rect x="' + vx + '" y="' + CHEST_SPLIT_Y + '" width="' + vw + '" height="' + (vy + vh - CHEST_SPLIT_Y) + '"/></clipPath>' +
      '</defs>' +
      '<path d="' + model.outline + '" fill="#22252b" stroke="#5d656f" stroke-width="2.6"/>' +
      partsHtml +
    '</svg>';
  }
  function renderAnatomyFigurePair(muscleLevels, mode = 'breakdown') {
    const uid = ++anatomySeq;
    return '<div class="anat-pair">' +
      '<div class="anat-side">' + renderFemaleBodySvg('front', muscleLevels, mode, uid) + '<span>' + L('正面', 'Front') + '</span></div>' +
      '<div class="anat-side">' + renderFemaleBodySvg('back', muscleLevels, mode, uid) + '<span>' + L('背面', 'Back') + '</span></div>' +
    '</div>';
  }
  function openExerciseAnatomyModal(ex, opts = {}) {
    if (!anatomyModal || !ex) return;
    lastAnatomyArgs = { ex, opts };
    const matched = matchExercise(ex);
    const breakdown = exerciseMuscleBreakdown(ex);
    const levels = {};
    breakdown.secondary.forEach(k => { levels[k] = 'secondary'; });
    breakdown.primary.forEach(k => { levels[k] = 'primary'; });
    const equipLabel = matched?.equipment ? (equipment[matched.equipment] || matched.equipment) : '';
    const subParts = [matched?.name && I18N.mode !== 'en' ? matched.name : '', equipLabel].filter(Boolean);
    $('anatomyModalTitle').textContent = ex.name || L('动作肌肉分解', 'Muscle Breakdown');
    $('anatomyModalSub').textContent = subParts.join(' · ') || L('女性人体解剖肌肉图解', 'Female muscle anatomy');
    const primaryNames = breakdown.primary.map(muscleName);
    const secondaryNames = breakdown.secondary.map(muscleName);
    const tipsText = String(ex.tips || '').trim();
    const subInfo = app().getExerciseSubstitutes?.(ex);
    const altsHtml = (subInfo && subInfo.items && subInfo.items.length)
      ? '<div class="anat-alts-box">' +
          '<div class="anat-alts-head"><strong>' + icon('swap') + ' <span>' + L('同模式平替 & 新手做不坏版', 'Substitutes & Beginner-Safe') + '</span></strong><span class="ex-alt-pill">' + escapeHtml(L(subInfo.meta.zh, subInfo.meta.en)) + '</span></div>' +
          '<div class="ex-alt-list">' + subInfo.items.map(item =>
            '<div class="ex-alt-row">' +
              '<div class="ex-alt-info">' +
                '<div class="ex-alt-title"><strong>' + escapeHtml(item.displayName) + '</strong>' +
                  '<span class="ex-alt-pill">' + escapeHtml(L(item.eqZh, item.eqEn)) + '</span>' +
                  (item.beginnerSafe ? '<span class="ex-alt-pill is-safe">' + L('新手/做不坏', 'Beginner-safe') + '</span>' : '') +
                '</div>' +
                '<p>' + escapeHtml(L(item.whyZh, item.whyEn)) + '</p>' +
              '</div>' +
              '<button type="button" class="ex-alt-swap-btn" data-anat-add-alt="' + escapeHtml(item.id) + '" data-anat-alt-name="' + escapeHtml(item.displayName) + '">' + L('＋ 加入', '＋ Add') + '</button>' +
            '</div>'
          ).join('') + '</div>' +
        '</div>'
      : '';
    $('anatomyModalBody').innerHTML =
      renderAnatomyFigurePair(levels, 'breakdown') +
      '<div class="anat-legend">' +
        '<span><i class="anat-dot primary"></i>' + L('主要发力肌肉', 'Primary') + '</span>' +
        '<span><i class="anat-dot secondary"></i>' + L('协同辅助肌群', 'Secondary') + '</span>' +
      '</div>' +
      '<div class="anat-breakdown-grid">' +
        '<div class="anat-box primary">' +
          '<span class="anat-box-label">' + icon('target') + ' <span>' + L('主要锻炼部位', 'Primary Muscles') + '</span></span>' +
          '<strong>' + escapeHtml(primaryNames.length ? primaryNames.join(' · ') : L('尚未指定（可在动作卡中点修改标注）', 'Not tagged yet')) + '</strong>' +
        '</div>' +
        '<div class="anat-box secondary">' +
          '<span class="anat-box-label">' + icon('synergy') + ' <span>' + L('协同辅助肌群', 'Synergists') + '</span></span>' +
          '<strong>' + escapeHtml(secondaryNames.length ? secondaryNames.join(' · ') : L('孤立发力为主 / 无明显辅助肌', 'Isolation focus')) + '</strong>' +
        '</div>' +
      '</div>' +
      (tipsText ? '<div class="anat-tips-box"><span>' + L('动作要领 & 口诀', 'Form cues') + '</span><p>' + escapeHtml(tipsText) + '</p></div>' : '') +
      altsHtml +
      (typeof opts.onAdd === 'function' ? '<button type="button" class="extra-primary anat-add-btn" id="anatomyModalAddBtn">' + L('＋ 加入今日训练', '＋ Add to today') + '</button>' : '');
    $('anatomyModalBody').querySelectorAll('[data-anat-add-alt]').forEach(btn => {
      btn.addEventListener('click', () => {
        const id = btn.dataset.anatAddAlt || '';
        const nm = btn.dataset.anatAltName || '';
        const catEx = id ? catalog.find(c => c.id === id) : null;
        addExerciseFromCatalogOrMachine(catEx, nm);
        anatomyModal.close();
        if (typeof showToast === 'function') showToast(L('已加入「' + nm + '」到今日训练', 'Added ' + nm + ' to today'));
      });
    });
    if (typeof opts.onAdd === 'function') {
      $('anatomyModalAddBtn')?.addEventListener('click', () => { anatomyModal.close(); opts.onAdd(); });
    }
    if (!anatomyModal.open) anatomyModal.showModal();
  }
  window.workoutAnatomy = {
    MUSCLES,
    AREAS,
    muscleName,
    exerciseMuscleKeys,
    exerciseMuscleBreakdown,
    renderAnatomyFigurePair,
    openExerciseAnatomyModal
  };

  window.renderVaultList = renderVaultList;

  render();
})();
