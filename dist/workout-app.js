(() => {
  'use strict';
  const CHINESE = document.documentElement.lang.startsWith('zh');
  const LOCALE = CHINESE ? 'zh-CN' : 'en-US';
  const t = value => window.workoutTranslate?.(value) ?? value;
  const KEY = 'strength-workout-log-v2';
  const AI_KEY = 'strength-ai-config-v1';
  const FAVORITES_KEY = 'workout-favorites-v1';
  const PREFS_KEY = CHINESE ? 'workout-chinese-preferences-v1' : 'workout-english-preferences-v1';
  const VAULT_KEY = 'strength-knowledge-vault-v1';
  const CDN = 'https://testingcf.jsdelivr.net/gh/hasaneyldrm/exercises-dataset@main/';
  const catalog = window.WORKOUT_CATALOG || [];
  const $ = id => document.getElementById(id);
  const esc = value => String(value ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const clone = value => JSON.parse(JSON.stringify(value));
  const clean = value => String(value || '').trim().toLowerCase().replace(/\s+/g, '');
  const titleCase = value => String(value || '').replace(/\b\w/g, c => c.toUpperCase());
  const plural = (n,word) => CHINESE ? n+' '+word : n+' '+word+(n===1?'':'s');
  const englishSummary = value => !CHINESE && /[\p{Script=Han}]/u.test(value||'') ? 'This summary was generated in another language. Generate new insights in English.' : value;
  const today = (date = new Date()) => date.getFullYear() + '-' + String(date.getMonth()+1).padStart(2,'0') + '-' + String(date.getDate()).padStart(2,'0');
  const fresh = () => ({date:today(),duration:'',calories:'',notes:'',trainingMode:'self',exercises:[]});
  let blockedStorage = false, unreadable = null, summaryBusy = false;
  function read(key, fallback) { try { return JSON.parse(localStorage.getItem(key)) ?? fallback; } catch { return fallback; } }
  let state;
  try {
    const raw = localStorage.getItem(KEY);
    state = raw ? JSON.parse(raw) : {profile:{weight:''},current:fresh(),sessions:[],aiSummary:''};
    if (!state?.current || !Array.isArray(state.sessions) || !Array.isArray(state.current.exercises)) throw Error(t('Invalid saved log'));
  } catch {
    blockedStorage = true;
    try { unreadable = localStorage.getItem(KEY); } catch {}
    state = {profile:{weight:''},current:fresh(),sessions:[],aiSummary:''};
  }
  state.profile ||= {weight:''};
  // 非破坏性合并内置历史备份（若本机尚未导入过，与主版共享 localStorage）
  (function applySeedForBlue() {
    const seed = window.WORKOUT_BUILTIN_SEED;
    if (!seed || !Array.isArray(seed.sessions)) return;
    const flagKey = 'workout-builtin-seed-2026-12-01';
    try { if (localStorage.getItem(flagKey) === String(seed.version || '2026-12-01')) return; } catch { return; }
    const sig = s => JSON.stringify([s.date || '', Number(s.volume) || 0, (s.exercises || []).map(e => clean(e.name))]);
    const seen = new Set(state.sessions.map(sig));
    let changed = false;
    seed.sessions.forEach(s => {
      const k = sig(s);
      if (!seen.has(k)) { seen.add(k); state.sessions.push(clone(s)); changed = true; }
    });
    if (!state.profile.weight && seed.profile?.weight) { state.profile.weight = String(seed.profile.weight); changed = true; }
    if (changed) {
      state.sessions.sort((a, b) => String(b.date || '').localeCompare(String(a.date || '')));
      try { localStorage.setItem(KEY, JSON.stringify(state)); } catch {}
    }
    try { localStorage.setItem(flagKey, String(seed.version || '2026-12-01')); } catch {}
  })();
  const meaningfulDraft = () => state.current.exercises.length > 0 || !!state.current.duration || !!state.current.notes;
  if (!meaningfulDraft() && !state.current.dateManuallySet) state.current.date = today();
  state.current.trainingMode ||= meaningfulDraft() ? 'coach' : 'self';
  const loadedPreferences = read(PREFS_KEY, {});
  let unit = loadedPreferences.unit === 'lb' ? 'lb' : 'kg';
  let favorites = read(FAVORITES_KEY, []); if (!Array.isArray(favorites)) favorites = [];
  const defaults = {mode:'remote',remote:{endpoint:'https://api.deepseek.com/chat/completions',model:'deepseek-flash'},local:{endpoint:'http://localhost:11434/v1/chat/completions',model:'deepseek-r1:7b'}};
  const loadedAI = read(AI_KEY, {});
  let ai = {...defaults,...loadedAI,remote:{...defaults.remote,...loadedAI.remote},local:{...defaults.local,...loadedAI.local}};
  if (!['local','remote'].includes(ai.mode)) ai.mode = 'remote';
  let page = 'workout', historyLimit = 8, libraryLimit = 18, calendarDate = new Date(), reviewSession = null, reviewIndex = -1, imageSession = null, imageBlob = null, imageURL = null, imageTicket = 0;
  const muscles = {chest:t('Chest'),back:t('Back'),legs:t('Legs'),glutes:t('Glutes'),shoulders:t('Shoulders'),biceps:t('Biceps'),triceps:t('Triceps'),core:t('Core'),calves:t('Calves'),forearms:t('Forearms'),cardio:t('Cardio')};
  const gear = {'barbell':t('Barbell'),'dumbbell':t('Dumbbell'),'cable':t('Cable'),'leverage machine':t('Machine'),'smith machine':t('Smith machine'),'body weight':t('Bodyweight'),'kettlebell':t('Kettlebell'),'band':t('Resistance band'),'ez barbell':t('EZ bar'),'assisted':t('Assisted'),'medicine ball':t('Medicine ball'),rope:t('Rope'),hammer:t('Hammer'),'stationary bike':t('Stationary bike'),tire:t('Tire'),'wheel roller':t('Ab wheel'),'trap bar':t('Trap bar')};
  const groupAliases = {abs:'core',abdominals:'core',waist:'core',quads:'legs',quadriceps:'legs',hamstrings:'legs',adductors:'legs',abductors:'glutes',lats:'back',traps:'back','upper back':'back','lower back':'back','middle back':'back',pectorals:'chest',delts:'shoulders',arms:'biceps'};
  const groupOf = item => item.muscleGroup || item.group || groupAliases[item.target] || item.target || '';
  function match(ex) {
    if (ex.catalogId) return catalog.find(item => item.id === ex.catalogId) || null;
    const matches = catalog.filter(item => clean(item.name) === clean(ex.name) || clean(item.zh) === clean(ex.name));
    return matches.length === 1 ? matches[0] : null;
  }
  const catalogName = item => CHINESE ? item.zh || item.name : titleCase(item.name);
  const exName = ex => {const item=match(ex);return item?catalogName(item):ex.name||t('Custom exercise');};
  const exKey = ex => ex.catalogId || match(ex)?.id || clean(ex.name);
  const kilograms = value => Number(value) || 0;
  const displayWeight = value => value === '' || value === undefined || value === null ? '' : String(Number((kilograms(value) * (unit==='lb'?2.2046226218:1)).toFixed(2)));
  const storeWeight = value => value === '' ? '' : String(Number((Number(value) / (unit==='lb'?2.2046226218:1)).toFixed(6)));
  const TIMED_PATTERN = /\b(plank|sit[\s-]?up|wall sit|stretch|isometric|l-sit|planche|battling ropes|jump rope|run|bike|stepmill|elliptical|hold)\b/i;
  const TIMED_ZH_PATTERN = /平板支撑|仰卧起坐|静蹲|静力|拉伸|悬垂|战绳|跳绳|跑步|单车|登山跑|开合跳|波比/;
  const isDefaultTimedExercise = item => Boolean(item && (item.group === 'cardio' || TIMED_PATTERN.test(item.name || '') || TIMED_ZH_PATTERN.test(item.zh || item.name || '')));
  const metricOf = ex => ex?.metricType === 'time' ? 'time' : 'reps';
  const setIsTimed = (ex, s) => metricOf(ex) === 'time' || (s?.seconds !== '' && s?.seconds !== undefined && s?.seconds !== null && !(Number(s?.reps) > 0));
  const setHasValidValue = (ex, s) => metricOf(ex) === 'time' ? (Number.isInteger(Number(s?.seconds)) && Number(s.seconds) > 0) : (Number.isInteger(Number(s?.reps)) && Number(s.reps) > 0);
  const setHasAnyInput = (ex, s) => metricOf(ex) === 'time' ? Boolean((s?.seconds !== '' && s?.seconds != null) || s?.done) : Boolean((s?.reps !== '' && s?.reps != null) || (s?.weight !== '' && s?.weight != null) || s?.done);
  const exerciseSeconds = ex => metricOf(ex) === 'time' ? (ex.sets || []).reduce((n, s) => n + (Number(s.seconds) > 0 ? Number(s.seconds) : 0), 0) : 0;
  const sessionSeconds = session => (session.exercises || []).reduce((sum, ex) => sum + exerciseSeconds(ex), 0);
  const volume = session => (session.exercises||[]).reduce((sum,ex) => metricOf(ex)==='time' ? sum : sum + (ex.sets||[]).reduce((n,s) => n + kilograms(s.weight)*(Number(s.reps)||0),0),0);
  const volumeLabel = value => Math.round(Number(value)*(unit==='lb'?2.2046226218:1)).toLocaleString(LOCALE) + ' ' + unit;
  const exerciseSummaryLabel = ex => metricOf(ex) === 'time' ? t('Total ') + exerciseSeconds(ex).toLocaleString(LOCALE) + ' s' : volumeLabel(volume({exercises:[ex]}));
  const sessionVolumeDisplay = session => { const vol = session.volume ?? volume(session), sec = sessionSeconds(session); if (sec > 0 && vol > 0) return volumeLabel(vol) + ' · ' + sec.toLocaleString(LOCALE) + ' s'; if (sec > 0 && vol === 0) return sec.toLocaleString(LOCALE) + ' s'; return volumeLabel(vol); };
  const formatSetText = (ex, s) => setIsTimed(ex, s) ? ((s.seconds !== '' && s.seconds != null ? s.seconds : '—') + ' s') : ((s.weight !== '' && s.weight != null ? displayWeight(s.weight) + ' ' + unit + ' × ' : '') + (s.reps || '—') + t(' reps'));
  const doneCount = session => (session.exercises||[]).reduce((sum,ex) => sum + (ex.sets||[]).filter(s=>s.done).length,0);
  const setsCount = session => (session.exercises||[]).reduce((sum,ex) => sum + (ex.sets||[]).length,0);
  const sessionMode = session => session.trainingMode === 'self' ? t('Solo workout') : t('With a trainer');
  const dateLabel = value => /^\d{4}-\d{2}-\d{2}$/.test(value||'') ? new Intl.DateTimeFormat(LOCALE,{month:'short',day:'numeric',year:'numeric'}).format(new Date(value+'T12:00:00')) : t('Date not recorded');
  const estimate = () => Number(state.current.duration)>0 && Number(state.profile.weight)>0 ? Math.round(5*Number(state.profile.weight)*Number(state.current.duration)/60) : '';
  function toast(message) { $('toast').textContent=message; $('toast').hidden=false; clearTimeout(toast.timer); toast.timer=setTimeout(()=>$('toast').hidden=true,4500); }
  function storageNotice(message) {
    $('storageNotice').hidden=false; $('storageNotice').textContent=message;
    const button=document.createElement('button');button.textContent=t('Export a backup');button.onclick=exportBackup;$('storageNotice').append(button);
  }
  function write(key,value) { try { localStorage.setItem(key,JSON.stringify(value)); return true; } catch { storageNotice(t('This browser could not save your changes. Export a backup before leaving this page.'));return false; } }
  function save() {
    if(blockedStorage) { storageNotice(t('Your saved log could not be read. The original data has been preserved. Export a backup to recover it.'));return false; }
    const ok=write(KEY,state);$('draftStatus').textContent=ok && meaningfulDraft()?t('Draft saved on this device'):ok?t('Ready when you are'):t('Changes not saved');$('draftStatus').classList.toggle('active',ok&&meaningfulDraft());return ok;
  }
  function open(id) { if(!$(id).open)$(id).showModal(); }
  function close(id) { if($(id).open)$(id).close(); }
  document.querySelectorAll('[data-close]').forEach(b=>b.onclick=()=>close(b.dataset.close));
  document.querySelectorAll('dialog').forEach(dialog=>dialog.addEventListener('click',event=>{if(event.target!==dialog)return;const r=dialog.getBoundingClientRect();if(event.clientX<r.left||event.clientX>r.right||event.clientY<r.top||event.clientY>r.bottom)dialog.close();}));
  function confirmAction(title,message,label,callback) {
    $('confirmHeading').textContent=title;$('confirmMessage').textContent=message;$('acceptConfirm').textContent=label;
    $('acceptConfirm').onclick=()=>{close('confirmDialog');callback();};$('cancelConfirm').onclick=()=>close('confirmDialog');open('confirmDialog');
  }
  function navigate(next) {
    page=next;document.querySelectorAll('[data-page]').forEach(b=>{if(b.dataset.page===next)b.setAttribute('aria-current','page');else b.removeAttribute('aria-current');});
    ['workout','history','progress'].forEach(name=>$(name+'Page').hidden=name!==next);$('finishBar').hidden=next!=='workout';
    if(next==='history')renderHistory();if(next==='progress')renderProgress();
  }
  document.querySelectorAll('[data-page]').forEach(b=>b.onclick=()=>navigate(b.dataset.page));
  function renderTotals() {
    $('volumeTotal').textContent=sessionVolumeDisplay(state.current);$('completedTotal').textContent=doneCount(state.current)+' / '+setsCount(state.current);
    const cal=estimate();$('calorieTotal').textContent=cal?cal+' kcal':Number(state.profile.weight)>0?t('Add a duration to estimate'):t('Private profile not set');$('openProfile').textContent=Number(state.profile.weight)>0?t('Edit private profile'):t('Set up estimate');
    state.current.calories=String(cal);
    document.querySelectorAll('[data-exercise-volume]').forEach(node=>{const ex=state.current.exercises.find(e=>e.id===node.dataset.exerciseVolume);if(ex)node.textContent=exerciseSummaryLabel(ex);});
  }
  const isUntouchedRecommended = ex => Boolean(ex.recommended) && !(ex.sets||[]).some(s=>setHasAnyInput(ex,s)) && !(ex.tips||'').trim();
  function moveExercise(id, delta) {
    const list=state.current.exercises, idx=list.findIndex(e=>e.id===id), target=idx+delta;
    if(idx<0||target<0||target>=list.length)return;
    [list[idx],list[target]]=[list[target],list[idx]];
    state.aiSummary='';save();renderWorkout();
    const movedCard=document.querySelector('[data-exercise="'+id+'"]');
    if(movedCard){
      movedCard.classList.add('just-moved');setTimeout(()=>movedCard.classList.remove('just-moved'),500);
      movedCard.scrollIntoView({behavior:'smooth',block:'nearest'});
      const preferred=movedCard.querySelector(delta<0?'[data-move-up]':'[data-move-down]'), fallback=movedCard.querySelector(delta<0?'[data-move-down]':'[data-move-up]');
      (preferred&&!preferred.disabled?preferred:fallback)?.focus();
    }
    toast(delta<0?t('Moved up.'):t('Moved down.'));
  }
  function renderWorkout() {
    const current=state.current;$('workoutDate').value=current.date||today();$('workoutDuration').value=current.duration||'';$('sessionNotes').value=current.notes||'';
    $('sessionEyebrow').textContent=meaningfulDraft()?t('YOUR WORKOUT IN PROGRESS'):t('YOUR NEXT SESSION');$('workoutHeading').textContent=meaningfulDraft()?t('Keep showing up.'):t("Let's get stronger.");
    $('draftStatus').textContent=meaningfulDraft()?t('Draft saved on this device'):t('Ready when you are');$('draftStatus').classList.toggle('active',meaningfulDraft());
    document.querySelectorAll('[data-mode]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.mode===current.trainingMode)));
    $('typeHint').textContent=current.trainingMode==='coach'?t('This workout counts toward your 20 trainer sessions.'):t('Solo workouts count toward your overall history and progress.');
    $('draftDateNote').hidden=!(meaningfulDraft()&&current.date!==today());
    if(!$('draftDateNote').hidden){$('draftDateNote').innerHTML=t('Resuming your draft from ')+esc(dateLabel(current.date))+t('.<button id="useToday">Use today\'s date</button>');$('useToday').onclick=()=>{state.current.date=today();state.current.dateManuallySet=true;save();renderWorkout();};}
    const exercises=current.exercises;$('addExerciseTop').hidden=!exercises.length;$('shuffleSuggestions').hidden=!exercises.some(isUntouchedRecommended);
    $('exerciseList').innerHTML=exercises.length?exercises.map((ex,idx)=>{
      const matched=match(ex), saved=favorites.some(f=>exKey(f)===exKey(ex)), timed=metricOf(ex)==='time';
      return '<article class="exercise-card" data-exercise="'+esc(ex.id)+'"><div class="exercise-head"><div class="exercise-title">'+(ex.name?'<h3>'+esc(exName(ex))+'</h3>':t('<input data-name aria-label="Exercise name" placeholder="Exercise name" autocomplete="off">'))+'<span class="exercise-meta">'+esc(muscles[groupOf(ex)||groupOf(matched||{})]||t('Custom exercise'))+(matched?' · '+esc(gear[matched.equipment]||titleCase(matched.equipment)):'')+'</span></div><div class="exercise-head-actions"><div class="exercise-order" role="group" aria-label="'+t('Reorder exercise')+'"><button type="button" class="order-btn" data-move-up aria-label="'+t('Move up: ')+esc(exName(ex))+'"'+(idx===0?' disabled':'')+'>↑</button><button type="button" class="order-btn" data-move-down aria-label="'+t('Move down: ')+esc(exName(ex))+'"'+(idx===exercises.length-1?' disabled':'')+'>↓</button></div><details class="exercise-menu"><summary aria-label="'+t('More options for ')+esc(exName(ex))+'">⋯</summary><div class="menu-body"><button data-favorite>'+ (saved?t('★ Remove favorite'):t('☆ Add to favorites')) +t('</button><button data-replace>Change exercise</button><button data-remove class="danger">Remove exercise</button>')+'</div></details></div></div><div class="metric-toggle" role="group" aria-label="'+t('Tracking mode')+'"><button type="button" data-metric="reps" aria-pressed="'+String(!timed)+'">'+t('By reps')+'</button><button type="button" data-metric="time" aria-pressed="'+String(timed)+'">'+t('By time (s)')+'</button></div>'+(timed?t('<div class="set-head timed"><span>Set</span><span>Duration (s)</span><span>Done</span></div>')+(ex.sets||[]).map((set,i)=>'<div class="set-row timed" data-set="'+i+'"><span class="set-number">'+(i+1)+'</span><div class="input-unit set-seconds"><input data-seconds type="number" inputmode="numeric" min="1" step="1" value="'+esc(set.seconds??'')+'" placeholder="—" aria-label="'+t('Set ')+(i+1)+t(' duration in seconds')+'"><span>s</span></div><button class="set-done" data-done aria-pressed="'+Boolean(set.done)+'" aria-label="'+t('Mark set ')+(i+1)+t(' complete')+'">✓</button></div>').join(''):(t('<div class="set-head"><span>Set</span><span>Weight (')+unit+t(')</span><span>Reps</span><span>Done</span></div>')+(ex.sets||[]).map((set,i)=>'<div class="set-row" data-set="'+i+'"><span class="set-number">'+(i+1)+t('</span><input data-weight type="number" inputmode="decimal" min="0" step="any" value="')+esc(displayWeight(set.weight))+t('" placeholder="—" aria-label="Set ')+(i+1)+t(' weight in ')+unit+t('"><input data-reps type="number" inputmode="numeric" min="1" step="1" value="')+esc(set.reps??'')+t('" placeholder="—" aria-label="Set ')+(i+1)+t(' reps"><button class="set-done" data-done aria-pressed="')+Boolean(set.done)+t('" aria-label="Mark set ')+(i+1)+t(' complete">✓</button></div>')).join('')))+t('<div class="set-footer"><button class="text-button" data-add-set>+ Add set</button><span data-exercise-volume="')+esc(ex.id)+'">'+exerciseSummaryLabel(ex)+t('</span></div><details class="exercise-notes"><summary>Form notes &amp; muscle group</summary><div class="settings-body"><textarea data-tips aria-label="Coaching notes for ')+esc(exName(ex))+t('" placeholder="A setup cue or tip to remember">')+esc(ex.tips||'')+t('</textarea><label class="field">Muscle group<select data-muscle><option value="">')+(matched?t('From exercise library'):t('Choose a muscle'))+'</option>'+Object.entries(muscles).map(([key,label])=>'<option value="'+key+'"'+(ex.muscleGroup===key?' selected':'')+'>'+label+'</option>').join('')+t('</select></label><button class="text-button" data-replace>Find or change exercise</button>')+(matched?.gif?t('<button class="text-button" data-demo>Watch exercise demo</button>'):'')+'</div></details></article>';
    }).join(''):t('<div class="empty-state"><div class="empty-symbol">＋</div><h3>Start with your first exercise.</h3><p>Pick from the library or add your own. Log your sets as you train.</p><button class="primary" id="addFirstExercise">Add exercise</button></div>');
    $('addFirstExercise')?.addEventListener('click',()=>openLibrary());
    document.querySelectorAll('[data-exercise]').forEach(card=>{
      const ex=current.exercises.find(e=>e.id===card.dataset.exercise), timed=metricOf(ex)==='time';
      card.querySelector('[data-move-up]').onclick=()=>moveExercise(ex.id,-1);
      card.querySelector('[data-move-down]').onclick=()=>moveExercise(ex.id,1);
      card.querySelectorAll('[data-metric]').forEach(b=>b.onclick=()=>{
        if(metricOf(ex)===b.dataset.metric)return;
        ex.metricType=b.dataset.metric;ex.metricManuallySet=true;
        (ex.sets||[]).forEach(s=>{if(s.done&&!setHasValidValue(ex,s))s.done=false;});
        state.aiSummary='';save();renderWorkout();
      });
      const nameInput=card.querySelector('[data-name]');
      nameInput?.addEventListener('input',event=>{ex.name=event.target.value;state.aiSummary='';save();});
      nameInput?.addEventListener('change',()=>{
        if(!ex.metricManuallySet&&!(ex.sets||[]).some(s=>setHasAnyInput(ex,s))&&isDefaultTimedExercise(ex)){ex.metricType='time';save();renderWorkout();}
      });
      card.querySelector('[data-remove]').onclick=()=>confirmAction(t('Remove this exercise?'),exName(ex)+t(' and its sets will be removed from this draft.'),t('Remove exercise'),()=>{current.exercises=current.exercises.filter(e=>e.id!==ex.id);state.aiSummary='';save();renderWorkout();});
      card.querySelectorAll('[data-replace]').forEach(b=>b.onclick=()=>openLibrary(ex.id));
      card.querySelector('[data-favorite]').onclick=()=>{if(!ex.name.trim())return toast(t('Enter an exercise name first.'));const exists=favorites.some(f=>exKey(f)===exKey(ex));const next=favorites.filter(f=>exKey(f)!==exKey(ex));if(!exists)next.push({name:ex.name,catalogId:ex.catalogId||'',muscleGroup:ex.muscleGroup||'',tips:ex.tips||'',metricType:ex.metricType||''});if(write(FAVORITES_KEY,next)){favorites=next;renderWorkout();toast(exists?t('Removed from favorites.'):t('Saved to favorites.'));}};
      card.querySelector('[data-add-set]').onclick=()=>{const previous=ex.sets.at(-1)||{};ex.sets.push({weight:previous.weight||'',reps:previous.reps||'',seconds:previous.seconds||'',done:false});state.aiSummary='';save();renderWorkout();};
      card.querySelector('[data-tips]').oninput=event=>{ex.tips=event.target.value;save();};
      card.querySelector('[data-muscle]').onchange=event=>{ex.muscleGroup=event.target.value;save();};
      card.querySelector('[data-demo]')?.addEventListener('click',()=>{openLibrary();$('exerciseSearch').value=match(ex).name;renderLibrary();});
      card.querySelectorAll('[data-set]').forEach(row=>{
        const set=ex.sets[Number(row.dataset.set)];
        row.querySelector('[data-weight]')?.addEventListener('input',event=>{set.weight=storeWeight(event.target.value);state.aiSummary='';renderTotals();save();});
        row.querySelector('[data-reps]')?.addEventListener('input',event=>{set.reps=event.target.value;state.aiSummary='';renderTotals();save();});
        row.querySelector('[data-seconds]')?.addEventListener('input',event=>{set.seconds=event.target.value;state.aiSummary='';renderTotals();save();});
        row.querySelector('[data-done]').onclick=()=>{if(!set.done&&!setHasValidValue(ex,set))return toast(timed?t('Enter duration in seconds before marking this set complete.'):t('Enter your reps before marking this set complete.'));set.done=!set.done;state.aiSummary='';save();row.querySelector('[data-done]').setAttribute('aria-pressed',String(set.done));renderTotals();};
      });
      if(ex.sets.length>1){const removeLast=document.createElement('button');removeLast.textContent=t('Remove last set');removeLast.onclick=()=>{const remove=()=>{ex.sets.pop();state.aiSummary='';save();renderWorkout();};const last=ex.sets.at(-1);if(setHasAnyInput(ex,last))confirmAction(t('Remove the last set?'),t('Its logged weight, reps, or duration will be removed from this draft.'),t('Remove set'),remove);else remove();};card.querySelector('.menu-body').append(removeLast);}
    });
    $('openFavorites').textContent=t('☆ Favorites')+(favorites.length?' · '+favorites.length:'');
    $('summaryOutput').hidden=!state.aiSummary;if(state.aiSummary)$('summaryOutput').textContent=englishSummary(state.aiSummary);
    renderTotals();
  }
  $('workoutDate').oninput=()=>{state.current.date=$('workoutDate').value;state.current.dateManuallySet=true;state.aiSummary='';save();};
  $('workoutDuration').oninput=()=>{state.current.duration=$('workoutDuration').value;state.aiSummary='';renderTotals();save();};
  $('sessionNotes').oninput=()=>{state.current.notes=$('sessionNotes').value;state.aiSummary='';save();};
  document.querySelectorAll('[data-mode]').forEach(b=>b.onclick=()=>{state.current.trainingMode=b.dataset.mode;save();renderWorkout();});
  $('clearWorkout').onclick=()=>confirmAction(t('Clear this draft?'),t('Your saved workouts and private profile will stay on this device.'),t('Clear draft'),()=>{const previous=clone(state);state.current=fresh();state.aiSummary='';if(!save())state=previous;renderWorkout();});
  function savedTips(item) {
    const vault=read(VAULT_KEY,{});const legacy=clean(item.zh);const same=catalog.filter(c=>clean(c.zh)===legacy);
    const entry=vault[legacy+'#'+item.id]||vault[legacy]||vault[clean(item.name)];
    return entry && (entry.catalogId===item.id || (!entry.catalogId&&same.length===1))?entry.tips||'':'';
  }
  let replacing=null;
  function openLibrary(id=null) {replacing=id;libraryLimit=18;$('exerciseSearch').value='';$('muscleFilter').value='';$('equipmentFilter').value='';$('libraryHeading').textContent=id?t('Change exercise'):t('Add exercises');renderLibrary();open('exerciseDialog');}
  function buildExerciseEntry(item) {
    const source=item.catalogId?catalog.find(c=>c.id===item.catalogId):item.id?catalog.find(c=>c.id===item.id):null;
    const name=source?(CHINESE?source.zh||source.name:source.name):item.name||'';
    const defaultMetric=item.metricType||(isDefaultTimedExercise(source||{name})?'time':'reps');
    return {id:crypto.randomUUID(),name,catalogId:source?.id||item.catalogId||'',muscleGroup:item.muscleGroup||source?.group||'',tips:item.tips||(source?savedTips(source):''),metricType:defaultMetric,sets:[{weight:'',reps:'',seconds:'',done:false}],...(item.recommended?{recommended:true}:{})};
  }
  function addExercise(item,replaceId=replacing) {
    const source=item.catalogId?catalog.find(c=>c.id===item.catalogId):item.id?catalog.find(c=>c.id===item.id):null;
    const current=state.current;let ex=current.exercises.find(e=>e.id===replaceId);
    const name=source?(CHINESE?source.zh||source.name:source.name):item.name||'';
    const defaultMetric=item.metricType||(isDefaultTimedExercise(source||{name})?'time':'reps');
    if(ex){ex.name=name;ex.catalogId=source?.id||item.catalogId||'';ex.muscleGroup=item.muscleGroup||source?.group||'';ex.tips=item.tips||'';if(!ex.metricManuallySet&&!(ex.sets||[]).some(s=>setHasAnyInput(ex,s)))ex.metricType=defaultMetric;}
    else {ex=buildExerciseEntry(item);current.exercises.push(ex);}
    state.aiSummary='';save();renderWorkout();return ex;
  }
  function renderLibrary() {
    const query=$('exerciseSearch').value.trim().toLowerCase(), group=$('muscleFilter').value,equipment=$('equipmentFilter').value;
    const items=catalog.filter(item=>(!query||(item.name+' '+(CHINESE?item.zh+' '+(gear[item.equipment]||''):'')+' '+item.equipment).toLowerCase().includes(query))&&(!group||groupOf(item)===group)&&(!equipment||item.equipment===equipment)).sort((a,b)=>catalogName(a).localeCompare(catalogName(b),LOCALE));
    $('libraryCount').textContent=items.length+t(' matching exercises');$('catalogLoadMore').hidden=items.length<=libraryLimit;
    $('catalogList').innerHTML=items.slice(0,libraryLimit).map(item=>'<article class="catalog-card"><button class="demo-button" data-animation="'+esc(item.id)+t('" aria-label="Play demo: ')+esc(catalogName(item))+'"><img src="'+CDN+esc(item.img||item.gif)+'" loading="lazy" decoding="async" alt="'+esc(catalogName(item))+t(' demo"><span>▶ Demo</span></button><h3>')+esc(catalogName(item))+'</h3><small>'+esc(muscles[groupOf(item)]||titleCase(item.target))+' · '+esc(gear[item.equipment]||titleCase(item.equipment))+'</small><button class="primary" data-add="'+esc(item.id)+'">'+(replacing?t('Use this exercise'):t('Add to workout'))+'</button></article>').join('') || t('<p class="microcopy">No matches. Try another name or add a custom exercise.</p>');
    $('catalogList').querySelectorAll('[data-add]').forEach(b=>b.onclick=()=>{const item=catalog.find(c=>c.id===b.dataset.add);addExercise(item);close('exerciseDialog');toast(t('Exercise added. Enter your sets.'));});
    $('catalogList').querySelectorAll('[data-animation]').forEach(b=>b.onclick=()=>{const item=catalog.find(c=>c.id===b.dataset.animation),playing=b.dataset.playing==='true';b.querySelector('img').src=CDN+(playing?item.img||item.gif:item.gif);b.dataset.playing=String(!playing);b.querySelector('span').textContent=playing?t('▶ Demo'):t('■ Pause');});
  }
  Object.entries(muscles).forEach(([key,label])=>$('muscleFilter').add(new Option(label,key)));
  [...new Set(catalog.map(c=>c.equipment))].sort().forEach(key=>$('equipmentFilter').add(new Option(gear[key]||titleCase(key),key)));
  ['exerciseSearch','muscleFilter','equipmentFilter'].forEach(id=>$(id).oninput=()=>{libraryLimit=18;renderLibrary();});
  $('catalogLoadMore').onclick=()=>{libraryLimit+=18;renderLibrary();};$('addExerciseTop').onclick=()=>openLibrary();
  $('customExercise').onclick=()=>{const ex=addExercise({name:''});close('exerciseDialog');document.querySelector('[data-exercise="'+ex.id+'"] [data-name]')?.focus();};
  const notebookButton=document.createElement('button');notebookButton.className='text-button';notebookButton.textContent=t('Saved form notes');notebookButton.style.marginBottom='12px';$('catalogList').before(notebookButton);
  notebookButton.onclick=()=>{
    close('exerciseDialog');$('picksHeading').textContent=t('Your form notes');
    const entries=Object.values(read(VAULT_KEY,{})).filter(item=>item.tips?.trim());
    $('picksBody').innerHTML=entries.length?entries.map((item,i)=>'<section class="panel"><h3>'+esc(exName(item))+'</h3><p class="microcopy" style="white-space:pre-wrap">'+esc(item.tips)+'</p><button class="secondary" data-notebook-add="'+i+t('">Add to workout</button></section>')).join(''):t('<div class="empty-state"><h3>A cue worth remembering.</h3><p>Write form notes on an exercise, then finish your workout. They will be saved here for next time.</p></div>');
    $('picksBody').querySelectorAll('[data-notebook-add]').forEach(b=>b.onclick=()=>{addExercise(entries[Number(b.dataset.notebookAdd)],null);close('picksDialog');});open('picksDialog');
  };
  function showFavorites() {
    $('picksHeading').textContent=t('Your favorite exercises');
    $('picksBody').innerHTML=favorites.length?favorites.map((item,i)=>'<div class="pick-row"><span>'+esc(exName(item))+'</span><button class="text-button" data-favorite-add="'+i+t('">Add</button><button class="text-button" data-favorite-remove="')+i+t('" aria-label="Remove ')+esc(exName(item))+t(' from favorites">×</button></div>')).join(''):t('<div class="empty-state"><h3>Keep your go-to lifts here.</h3><p>Open an exercise\'s ⋯ menu and choose “Add to favorites” to find it quickly next time.</p><button class="primary" id="favoritesBrowse">Browse exercises</button></div>');
    $('picksBody').querySelectorAll('[data-favorite-add]').forEach(b=>b.onclick=()=>{addExercise(favorites[Number(b.dataset.favoriteAdd)],null);close('picksDialog');});
    $('picksBody').querySelectorAll('[data-favorite-remove]').forEach(b=>b.onclick=()=>{const next=favorites.filter((_,i)=>i!==Number(b.dataset.favoriteRemove));if(write(FAVORITES_KEY,next)){favorites=next;showFavorites();}});
    $('favoritesBrowse')?.addEventListener('click',()=>{close('picksDialog');openLibrary();});open('picksDialog');
  }
  $('openFavorites').onclick=showFavorites;
  const STARTER_TEMPLATES = [
    ['1760','0289','0150','0735'],
    ['0043','0085','0054','3665'],
    ['0025','0314','0405','0201'],
    ['0150','0292','0294','0001']
  ];
  let recommendationBatch = 0;
  function generateRecommended(replaceUntouched=false) {
    const excludedLastBatch=new Set();
    if(replaceUntouched){
      state.current.exercises.forEach(ex=>{if(isUntouchedRecommended(ex))excludedLastBatch.add(exKey(ex));});
      state.current.exercises=state.current.exercises.filter(ex=>!isUntouchedRecommended(ex));
      recommendationBatch++;
    } else if(state.current.exercises.length>=12) {
      return toast(t("Today's workout already has plenty of exercises."));
    }
    const used=new Set(state.current.exercises.map(exKey)), targetCount=Math.min(4,12-state.current.exercises.length);
    const recentSessions=state.sessions.filter(s=>{const delta=(new Date(state.current.date+'T12:00:00')-new Date(s.date+'T12:00:00'))/86400000;return delta>=0&&delta<2;});
    const recentKeys=new Set(recentSessions.flatMap(s=>(s.exercises||[]).map(exKey)));
    const recentGroups=new Set(recentSessions.flatMap(s=>(s.exercises||[]).map(ex=>groupOf(ex)||groupOf(match(ex)||{})).filter(Boolean)));
    const pool=new Map();
    favorites.forEach(ex=>pool.set(exKey(ex),{...ex,isFav:1}));
    state.sessions.forEach(s=>(s.exercises||[]).forEach(ex=>{if(!pool.has(exKey(ex)))pool.set(exKey(ex),{...ex,isFav:0});}));
    const familiar=[...pool.values()].filter(ex=>!used.has(exKey(ex))).sort((a,b)=>{
      const ak=exKey(a),bk=exKey(b),ag=groupOf(a)||groupOf(match(a)||{}),bg=groupOf(b)||groupOf(match(b)||{});
      return Number(recentKeys.has(ak))-Number(recentKeys.has(bk)) || Number(recentGroups.has(ag))-Number(recentGroups.has(bg)) || b.isFav-a.isFav || (replaceUntouched?Number(excludedLastBatch.has(ak))-Number(excludedLastBatch.has(bk)):0);
    });
    const picks=[], pickedKeys=new Set();
    const tryAddPick = item => {
      if(!item||picks.length>=targetCount)return;
      const key=exKey(item);
      if(!key||used.has(key)||pickedKeys.has(key))return;
      pickedKeys.add(key);picks.push(item);
    };
    const offset=familiar.length>targetCount?(recommendationBatch*targetCount)%familiar.length:0;
    const rotatedFamiliar=familiar.length?[...familiar.slice(offset),...familiar.slice(0,offset)]:[];
    rotatedFamiliar.forEach(item=>{if(!replaceUntouched||!excludedLastBatch.has(exKey(item)))tryAddPick(item);});
    const templateOrder=STARTER_TEMPLATES.map((_,i)=>STARTER_TEMPLATES[(i+recommendationBatch)%STARTER_TEMPLATES.length]);
    const scoredTemplates=templateOrder.map((ids,order)=>{
      const items=ids.map(id=>catalog.find(c=>c.id===id)).filter(Boolean);
      const overlap=items.reduce((score,item)=>score+(recentGroups.has(groupOf(item))?2:0)+(excludedLastBatch.has(item.id)?3:0)+(used.has(item.id)?4:0),0);
      return {items,overlap,order};
    }).sort((a,b)=>a.overlap-b.overlap||a.order-b.order);
    if(picks.length<targetCount){
      scoredTemplates.forEach(({items})=>items.forEach(item=>{if(!replaceUntouched||!excludedLastBatch.has(item.id))tryAddPick(item);}));
    }
    if(picks.length<targetCount)rotatedFamiliar.forEach(tryAddPick);
    if(picks.length<targetCount)scoredTemplates.forEach(({items})=>items.forEach(tryAddPick));
    if(!picks.length){
      if(replaceUntouched){save();renderWorkout();}
      return toast(t("All available recommended exercises are already in today's workout."));
    }
    const created=picks.map(item=>buildExerciseEntry({...item,recommended:true}));
    state.current.exercises.push(...created);
    state.aiSummary='';save();renderWorkout();
    document.querySelector('[data-exercise="'+created[0].id+'"]')?.scrollIntoView({behavior:'smooth',block:'nearest'});
    toast(replaceUntouched?t('Swapped in a fresh set of recommended exercises.'):t("Added today's recommended exercises. Tap Shuffle for another set."));
  }
  $('openSuggestions').onclick=()=>generateRecommended(false);
  $('shuffleSuggestions').onclick=()=>generateRecommended(true);
  function finish() {
    if(blockedStorage)return save();
    if(!$('workoutDate').value || !$('workoutDate').checkValidity()){toast(t('Choose a valid workout date.'));return $('workoutDate').focus();}
    if(!$('workoutDuration').checkValidity()){toast(t('Enter a valid duration or leave it blank.'));return $('workoutDuration').focus();}
    const current=state.current, exercises=current.exercises;
    if(!exercises.length)return toast(t('Add an exercise and log your sets first.'));
    if(exercises.some(ex=>!ex.name.trim()))return toast(t('Give each exercise a name.'));
    if(exercises.some(ex=>!(ex.sets||[]).some(s=>setHasValidValue(ex,s))))return toast(t('Log at least one set for each exercise. Remove exercises you did not train.'));
    if(exercises.some(ex=>metricOf(ex)==='time'&&(ex.sets||[]).some(s=>setHasAnyInput(ex,s)&&(!Number.isInteger(Number(s.seconds))||Number(s.seconds)<=0))))return toast(t('Each timed set needs a positive whole number of seconds.'));
    if(exercises.some(ex=>metricOf(ex)!=='time'&&(ex.sets||[]).some(s=>(s.reps||s.weight||s.done)&&(!Number.isInteger(Number(s.reps))||Number(s.reps)<=0||Number(s.weight)<0))))return toast(t('Each logged set needs a positive whole number of reps and a nonnegative weight.'));
    const before=clone(state), session=clone(current);session.id=crypto.randomUUID();session.calories=String(estimate());session.exercises.forEach(ex=>{delete ex.recommended;delete ex.metricManuallySet;if(metricOf(ex)==='time'){ex.metricType='time';ex.sets=ex.sets.filter(s=>Number(s.seconds)>0).map(s=>({seconds:String(Number(s.seconds)),done:Boolean(s.done)}));}else{delete ex.metricType;ex.sets=ex.sets.filter(s=>Number(s.reps)>0).map(s=>({weight:s.weight??'',reps:s.reps,done:Boolean(s.done)}));}});session.volume=volume(session);session.completedSets=doneCount(session);session.aiSummary=state.aiSummary||'';
    state.sessions.unshift(session);state.current=fresh();state.aiSummary='';
    if(!save()){state=before;return;}
    const vault=read(VAULT_KEY,{});session.exercises.forEach(ex=>{if(ex.tips?.trim()){const k=clean(ex.name)+(ex.catalogId?'#'+ex.catalogId:'');vault[k]={name:ex.name,catalogId:ex.catalogId||'',muscleGroup:ex.muscleGroup||'',tips:ex.tips,metricType:metricOf(ex),updatedAt:session.date};}});write(VAULT_KEY,vault);
    renderWorkout();navigate('history');openReview(session,0);toast(t('Workout saved. Nice work.'));
  }
  $('finishWorkout').onclick=finish;
  function renderHistory(filterDate=null) {
    const sessions=state.sessions.map((session,index)=>({session,index})).filter(({session})=>!filterDate||session.date===filterDate);
    $('historyCaption').textContent=filterDate?dateLabel(filterDate):state.sessions.length?state.sessions.length+t(' saved workout')+(CHINESE||state.sessions.length===1?'':'s'):t('One session at a time.');
    $('historyList').innerHTML=sessions.length?sessions.slice(0,historyLimit).map(({session,index})=>'<article class="history-card"><div class="section-heading"><h3>'+esc(dateLabel(session.date))+'</h3><span class="badge">'+sessionMode(session)+'</span></div><div class="history-metrics"><span>'+ (session.exercises||[]).length+t(' exercises</span><span>')+sessionVolumeDisplay(session)+'</span>'+(session.duration?'<span>'+esc(session.duration)+t(' min</span>'):'')+'</div><div class="history-exercises">'+(session.exercises||[]).slice(0,3).map(ex=>esc(exName(ex))).join(' · ')+((session.exercises||[]).length>3?t(' + more'):'')+'</div><div class="history-actions"><button class="text-button" data-review="'+index+t('">View workout →</button></div></article>')).join(''):t('<div class="empty-state"><h3>Your first workout is waiting.</h3><p>Finish a session and your sets, notes, and progress will be saved here.</p><button class="primary" id="startFromHistory">Log a workout</button></div>');
    $('historyLoadMore').hidden=sessions.length<=historyLimit;$('historyLoadMore').onclick=()=>{historyLimit+=8;renderHistory(filterDate);};
    $('historyList').querySelectorAll('[data-review]').forEach(b=>b.onclick=()=>openReview(state.sessions[Number(b.dataset.review)],Number(b.dataset.review)));$('startFromHistory')?.addEventListener('click',()=>navigate('workout'));
  }
  function bestLifts() {
    const best=new Map();state.sessions.forEach(session=>(session.exercises||[]).forEach(ex=>(ex.sets||[]).forEach(s=>{const current=best.get(exKey(ex)),w=Number(s.weight)||0,r=Number(s.reps)||0;if(w>0&&r>0&&(!current||w>current.weight||(w===current.weight&&r>current.reps)))best.set(exKey(ex),{name:exName(ex),weight:w,reps:r});})));return [...best.values()].sort((a,b)=>b.weight-a.weight).slice(0,10);
  }
  function renderProgress() {
    const totalVolume=state.sessions.reduce((n,s)=>n+Number(s.volume??volume(s)),0),totalSeconds=state.sessions.reduce((n,s)=>n+sessionSeconds(s),0),minutes=state.sessions.reduce((n,s)=>n+(Number(s.duration)||0),0),totalSets=state.sessions.reduce((n,s)=>n+doneCount(s),0),coached=state.sessions.filter(s=>s.trainingMode!=='self').length;
    const totalVolumeText=totalSeconds>0&&totalVolume>0?volumeLabel(totalVolume)+' · '+totalSeconds.toLocaleString(LOCALE)+' s':totalSeconds>0?totalSeconds.toLocaleString(LOCALE)+' s':volumeLabel(totalVolume);
    $('progressStats').innerHTML=[[t('Workouts'),String(state.sessions.length)],[t('Logged volume'),totalVolumeText],[t('Time trained'),minutes+t(' min')],[t('Completed sets'),String(totalSets)]].map(([label,value])=>'<div class="stat"><span>'+label+'</span><strong>'+value+'</strong></div>').join('');
    $('goalCount').textContent=coached+' / 20';$('goalBar').value=Math.min(20,coached);$('goalHint').textContent=coached>=20?t('Your 20 trainer sessions are complete. Keep building on your progress.'):t('Your 20-session goal tracks workouts with a trainer. Solo workouts appear in all other totals.');
    const best=bestLifts();$('personalBests').innerHTML=best.length?best.map(pr=>'<div class="best-row"><span>'+esc(pr.name)+'</span><strong>'+displayWeight(pr.weight)+' '+unit+' × '+pr.reps+'</strong></div>').join(''):t('<p class="microcopy">Log weights and reps to see your best lifts here.</p>');
    $('shareProgress').disabled=!state.sessions.length;renderCalendar();
  }
  function renderCalendar() {
    const year=calendarDate.getFullYear(),month=calendarDate.getMonth(),leading=(new Date(year,month,1).getDay()+6)%7,days=new Date(year,month+1,0).getDate();$('calendarMonth').textContent=new Intl.DateTimeFormat(LOCALE,{month:'long',year:'numeric'}).format(calendarDate);
    let html='<span aria-hidden="true"></span>'.repeat(leading);
    for(let day=1;day<=days;day++){const date=today(new Date(year,month,day)),sessions=state.sessions.filter(s=>s.date===date);html+='<button '+(!sessions.length?'disabled':'data-calendar-date="'+date+'"')+' class="'+(sessions.length?'trained ':'')+(date===today()?'today':'')+'" aria-label="'+esc(dateLabel(date))+(sessions.length?', '+sessions.length+t(' workout')+(CHINESE||sessions.length===1?'':'s'):'')+'">'+day+(sessions.length?'<small>'+sessions.length+t(' session')+(CHINESE||sessions.length===1?'':'s')+'</small>':'')+'</button>';}
    $('calendar').innerHTML=html;$('calendar').querySelectorAll('[data-calendar-date]').forEach(b=>b.onclick=()=>{navigate('history');renderHistory(b.dataset.calendarDate);});
  }
  $('previousMonth').onclick=()=>{calendarDate=new Date(calendarDate.getFullYear(),calendarDate.getMonth()-1,1);renderCalendar();};$('nextMonth').onclick=()=>{calendarDate=new Date(calendarDate.getFullYear(),calendarDate.getMonth()+1,1);renderCalendar();};
  function recapHTML(session) {
    session={...session,aiSummary:englishSummary(session.aiSummary)};
    const vol=session.volume??volume(session), sec=sessionSeconds(session);
    return '<h3 class="recap-title">'+esc(dateLabel(session.date))+'</h3><span class="badge">'+sessionMode(session)+'</span><div class="history-metrics">'+(vol>0||!sec?'<span>'+volumeLabel(vol)+t(' logged volume</span>'):'')+(sec>0?'<span>'+sec.toLocaleString(LOCALE)+' s</span>':'')+'<span>'+doneCount(session)+' / '+setsCount(session)+t(' sets complete</span>')+(session.duration?'<span>'+esc(session.duration)+t(' min</span>'):'')+(session.calories?'<span>'+esc(session.calories)+' kcal (est.)</span>':'')+'</div>'+(session.exercises||[]).map(ex=>'<section class="recap-exercise"><h3>'+esc(exName(ex))+'</h3><div class="recap-sets">'+(ex.sets||[]).map((s,i)=>t('<span>Set ')+(i+1)+' · '+esc(formatSetText(ex,s))+(s.done?' ✓':t(' · not checked'))+'</span>').join('')+'</div>'+(ex.tips?'<p class="microcopy">'+esc(ex.tips)+'</p>':'')+'</section>').join('')+(session.notes?t('<h3 style="margin-top:22px">Session notes</h3><p class="microcopy" style="white-space:pre-wrap">')+esc(session.notes)+'</p>':'')+(session.aiSummary?t('<h3 style="margin-top:22px">Workout insights</h3><p class="ai-output">')+esc(session.aiSummary)+'</p>':'');
  }
  function openReview(session,index=-1,shared=false) {
    reviewSession=session;reviewIndex=index;$('reviewHeading').textContent=shared?t('Shared workout'):t('Workout recap');
    $('reviewBody').innerHTML=recapHTML(session)+t('<div class="recap-actions"><button class="primary" id="createWorkoutImage">Create share image</button><button class="secondary" id="copyWorkoutLink">Copy workout link</button><button class="secondary" id="copyWorkoutText">Copy summary</button>')+(!shared?t('<button class="secondary" id="summarizeSaved">AI insights</button>'):'')+'</div>'+(!shared?t('<label class="field recap-type">Workout type<select id="savedWorkoutType"><option value="self">Solo workout</option><option value="coach">With a trainer</option></select></label><p class="microcopy">Changing the type updates your trainer-session goal. Your sets and notes stay the same.</p><button class="text-button danger" id="deleteWorkout">Delete this workout</button>'):t('<p class="microcopy">Shared for viewing. This workout has not been added to your personal log.</p>'));
    $('createWorkoutImage').onclick=()=>openImage(session);$('copyWorkoutLink').onclick=()=>copyLink(session);$('copyWorkoutText').onclick=()=>copy(workoutText(session));
    $('summarizeSaved')?.addEventListener('click',()=>generateSummary(session));
    if(!shared){$('savedWorkoutType').value=session.trainingMode==='self'?'self':'coach';$('savedWorkoutType').onchange=()=>{const previous=session.trainingMode;session.trainingMode=$('savedWorkoutType').value;if(!save()){if(previous===undefined)delete session.trainingMode;else session.trainingMode=previous;return;}renderHistory();renderProgress();openReview(session,index);toast(t('Workout type updated.'));};$('deleteWorkout').onclick=()=>confirmAction(t('Delete this workout?'),t('This removes ')+dateLabel(session.date)+t(' from your saved log. Export a backup first if you want to keep a copy.'),t('Delete workout'),()=>{const previous=clone(state);state.sessions=state.sessions.filter((_,i)=>i!==index);if(!save()){state=previous;return;}close('reviewDialog');renderHistory();renderProgress();toast(t('Workout deleted.'));});}
    open('reviewDialog');
  }
  function workoutText(session) {
    return [t('WORKOUT LOG'),dateLabel(session.date)+' · '+sessionMode(session),sessionVolumeDisplay(session),session.duration?session.duration+t(' min'):t('Duration not recorded'),session.calories?session.calories+' kcal (estimated)':'',...((session.exercises||[]).map(ex=>exName(ex)+'\n'+(ex.sets||[]).map((s,i)=>t('  Set ')+(i+1)+': '+formatSetText(ex,s)+(s.done?' ✓':'')).join('\n'))),session.notes?t('Notes: ')+session.notes:''].filter(Boolean).join('\n\n');
  }
  async function copy(value) {
    try{await navigator.clipboard.writeText(value);toast(t('Copied to clipboard.'));}
    catch{const input=document.createElement('textarea');input.value=value;document.body.append(input);input.select();const success=document.execCommand('copy');input.remove();toast(success?t('Copied to clipboard.'):t('Clipboard unavailable. Please copy from the displayed recap.'));}
  }
  function sharePayload(session) {
    // Use the original share format so existing Chinese viewers can still open links.
    return {t:'session',date:session.date,dur:session.duration||'',cal:session.calories||'',vol:session.volume??volume(session),trainingMode:session.trainingMode||'coach',notes:session.notes||'',ai:session.aiSummary||'',ex:(session.exercises||[]).map(ex=>({n:exName(ex),catalogId:ex.catalogId||'',muscleGroup:ex.muscleGroup||'',tips:ex.tips||'',...(metricOf(ex)==='time'?{mt:'time'}:{}),s:(ex.sets||[]).map(s=>setIsTimed(ex,s)?{t:s.seconds,d:Boolean(s.done)}:{w:s.weight,r:s.reps,d:Boolean(s.done)})}))};
  }
  const encodeBytes = bytes => {let result='';bytes.forEach(b=>result+=String.fromCharCode(b));return btoa(result).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'');};
  const decodeBytes = value => Uint8Array.from(atob(value.replace(/-/g,'+').replace(/_/g,'/').padEnd(Math.ceil(value.length/4)*4,'=')),c=>c.charCodeAt(0));
  async function encoded(payload) {
    if(typeof CompressionStream==='function'){try{const stream=new Blob([JSON.stringify(payload)]).stream().pipeThrough(new CompressionStream('deflate-raw'));return 'z1'+encodeBytes(new Uint8Array(await new Response(stream).arrayBuffer()));}catch{}}
    return encodeBytes(new TextEncoder().encode(JSON.stringify(payload)));
  }
  async function copyLink(session) {try{const url=new URL(CHINESE?'./':'en.html',location.href);url.hash='share='+await encoded(sharePayload(session));await copy(url.href);}catch{toast(t('Could not create the share link. Try again.'));}}
  $('shareProgress').onclick=async()=>{
    const payload={t:'progress',goal:20,total:state.sessions.length,trainerSessions:state.sessions.filter(s=>s.trainingMode!=='self').length,sessions:state.sessions.map(s=>{const p=sharePayload(s);return {...p,d:p.date};})};
    try{const url=new URL(CHINESE?'./':'en.html',location.href);url.hash='share='+await encoded(payload);copy(url.href);}catch{toast(t('Could not create the share link. Try again.'));}
  };
  async function showShared() {
    if(!location.hash.startsWith('#share='))return;
    try {
      const code=location.hash.slice(7);let payload;
      if(code.startsWith('z1')){const stream=new Blob([decodeBytes(code.slice(2))]).stream().pipeThrough(new DecompressionStream('deflate-raw'));payload=JSON.parse(await new Response(stream).text());}
      else payload=JSON.parse(new TextDecoder().decode(decodeBytes(code)));
      const fromPayload = p => ({date:p.date||p.d,duration:p.dur||'',calories:p.cal||'',volume:p.vol||0,trainingMode:p.trainingMode||'coach',notes:p.notes||'',aiSummary:p.ai||'',exercises:(p.ex||[]).map(ex=>({name:ex.n||'',catalogId:ex.catalogId||'',muscleGroup:ex.muscleGroup||'',tips:ex.tips||'',metricType:ex.mt==='time'||(ex.s||[]).some(s=>s.t!==undefined&&s.t!=='')?'time':'reps',sets:(ex.s||[]).map(s=>({weight:s.w??'',reps:s.r??'',seconds:s.t??'',done:Boolean(s.d)}))}))});
      if(payload.t==='session'){const session=fromPayload(payload);if(!session.exercises.length)throw Error(t('No exercises'));openReview(session,-1,true);}
      else if(payload.t==='progress'){
        $('reviewHeading').textContent=t('Shared training progress');$('reviewBody').innerHTML='<h3>'+Number(payload.total||0)+t(' saved workouts</h3><p class="microcopy">')+Number(payload.trainerSessions??payload.total??0)+t(' trainer sessions</p>')+(payload.sessions||[]).slice(0,100).map(p=>'<section class="panel">'+recapHTML(fromPayload(p))+'</section>').join('')+t('<p class="microcopy">Shared for viewing. These workouts have not been added to your personal log.</p>');open('reviewDialog');
      } else throw Error(t('Unsupported share'));
    } catch {toast(t('This share link could not be opened. Ask the sender for a new link.'));}
  }
  window.addEventListener('hashchange',showShared);
  function exportBackup() {
    // Workout exports omit body weight; the private profile stays on this device.
    const exportState=clone(state);if(exportState.profile)delete exportState.profile.weight;
    const content=JSON.stringify({exportedAt:new Date().toISOString(),app:'strength-training-checkin',data:exportState,favorites,recovered:unreadable||undefined},null,2);
    const url=URL.createObjectURL(new Blob([content],{type:'application/json'}));const a=document.createElement('a');a.href=url;a.download='workout-backup-'+today()+'.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),5000);toast(t('Backup exported. Store it somewhere safe.'));
  }
  $('exportBackup').onclick=exportBackup;
  function openProfile() {
    $('profileWeightLabel').firstChild.nodeValue=(CHINESE?'体重（'+unit+'）':t('Body weight (')+unit+')');$('profileWeight').value=displayWeight(state.profile.weight);$('profileWeight').min=unit==='lb'?'55.12':'25';$('profileWeight').max=unit==='lb'?'661.39':'300';$('removeProfile').hidden=!Number(state.profile.weight);$('profileStatus').textContent='';open('profileDialog');
  }
  $('openProfile').onclick=openProfile;$('editProfile').onclick=openProfile;
  $('profileForm').onsubmit=event=>{event.preventDefault();if(!$('profileForm').reportValidity())return;const previous=clone(state.profile);state.profile.weight=storeWeight($('profileWeight').value);if(!save()){state.profile=previous;return;}renderTotals();save();close('profileDialog');toast(t('Private profile saved. Future calories will be estimated automatically.'));};
  $('removeProfile').onclick=()=>confirmAction(t('Remove saved body weight?'),t('New calorie estimates will stop until you set up your profile again. Saved workout records stay as they are.'),t('Remove body weight'),()=>{const previous=state.profile.weight;state.profile.weight='';renderTotals();if(!save()){state.profile.weight=previous;renderTotals();return;}close('profileDialog');toast(t('Saved body weight removed.'));});
  let settingsMode = ai.mode;
  function renderProvider() {
    const local=settingsMode==='local';$('aiEndpoint').value=ai[settingsMode].endpoint;$('aiModel').value=ai[settingsMode].model;$('apiKeyField').hidden=local;$('localSetup').hidden=!local;
    $('aiProviderHint').textContent=local?t('Free to run locally. Your computer must be on and reachable.'):t('Uses your provider account and its API billing.');
    $('ollamaCommand').textContent='OLLAMA_ORIGINS="'+location.origin+'" ollama serve';
  }
  function captureProvider() {ai[settingsMode].endpoint=$('aiEndpoint').value.trim();ai[settingsMode].model=$('aiModel').value.trim();}
  $('openSettings').onclick=()=>{settingsMode=ai.mode;$('aiMode').value=ai.mode;$('weightUnits').value=unit;renderProvider();open('settingsDialog');};
  $('aiMode').onchange=()=>{captureProvider();settingsMode=$('aiMode').value;renderProvider();};
  $('saveSettings').onclick=()=>{captureProvider();const previousAI=clone(ai);ai.mode=settingsMode;const nextUnit=$('weightUnits').value;if(!write(AI_KEY,ai)){ai=previousAI;return;}if(!write(PREFS_KEY,{unit:nextUnit}))return;unit=nextUnit;renderWorkout();if(page==='history')renderHistory();if(page==='progress')renderProgress();close('settingsDialog');toast(t('Settings saved.'));};
  $('testLocalModel').onclick=async()=>{
    const button=$('testLocalModel');button.disabled=true;button.textContent=t('Connecting…');
    try{const endpoint=$('aiEndpoint').value.trim().replace(/\/chat\/completions\/?$/,'/models');const response=await fetch(endpoint,{signal:AbortSignal.timeout(10000)});if(!response.ok)throw Error();toast(t('Connected to your local model service.'));}catch{toast(t('Could not connect. Check Ollama, the endpoint, and allowed origins.'));}finally{button.disabled=false;button.textContent=t('Test connection');}
  };
  function aiWorkout(session) {
    return {date:session.date,trainingType:sessionMode(session),durationMinutes:session.duration||null,estimatedCalories:session.calories||null,loggedVolumeKg:volume(session),loggedSeconds:sessionSeconds(session)||undefined,notes:session.notes||'',exercises:(session.exercises||[]).map(ex=>({name:exName(ex),coachingNotes:ex.tips||'',...(metricOf(ex)==='time'?{metricType:'time'}:{}),sets:(ex.sets||[]).map(s=>setIsTimed(ex,s)?{durationSeconds:s.seconds,completed:Boolean(s.done)}:{weightKg:s.weight,reps:s.reps,completed:Boolean(s.done)})}))};
  }
  async function generateSummary(session=null) {
    if(summaryBusy)return;const source=session||state.current;
    const status=$('summaryOutput');if(!session){$('summaryDetails').open=true;status.hidden=false;}
    const display=message=>{if(!session){status.textContent=message;status.hidden=false;}else toast(message);};
    if(!(source.exercises||[]).some(ex=>(ex.sets||[]).some(s=>setHasValidValue(ex,s))))return display(t('Log at least one set before generating insights.'));
    if(ai.mode==='remote'&&!$('apiKey').value.trim()){display(t('Add your API key in Settings to generate a summary.'));$('openSettings').click();$('apiKey').focus();return;}
    const config=ai[ai.mode];let endpoint=config.endpoint.trim().replace(/\/+$/,'');
    try{const parsed=new URL(endpoint);if(!['http:','https:'].includes(parsed.protocol))throw Error();}catch{return display(t('Enter a valid HTTP or HTTPS endpoint in Settings.'));}
    if(!/\/chat\/completions$/.test(endpoint))endpoint+='/chat/completions';
    const input=aiWorkout(source),snapshot=JSON.stringify(input);summaryBusy=true;$('generateSummary').disabled=true;$('generateSummary').textContent=t('Generating…');display(t('Reviewing your logged workout…'));
    try {
      const response=await fetch(endpoint,{method:'POST',signal:AbortSignal.timeout(60000),headers:{'Content-Type':'application/json',...(ai.mode==='remote'?{Authorization:'Bearer '+$('apiKey').value.trim()}:{})},body:JSON.stringify({model:config.model,stream:false,max_tokens:1800,messages:[{role:'system',content:t('Write in natural English only. Review the real strength workout provided in four short sections: Workout overview, What went well, What to watch, Next session. Distinguish checked completed sets from unchecked logged sets. Do not invent exercises, feelings, progress comparisons, or measurements. Do not diagnose or prescribe a new training program. Missing data should be described as not recorded. Summarize user-provided notes in English.')},{role:'user',content:snapshot}]})});
      if(!response.ok)throw Error(({401:t('API key not accepted. Check it in Settings.'),402:t('Your provider balance is insufficient.'),404:t('Endpoint or model not found. Check Settings.'),429:t('Too many requests. Please try again shortly.')}[response.status])||t('The provider could not complete this request. Try again shortly.'));
      let data;try{data=await response.json();}catch{throw Error(t('The endpoint did not return a valid summary response.'));}
      const result=data.choices?.[0]?.message?.content;if(typeof result!=='string'||!result.trim())throw Error(t('The provider returned an empty summary.'));
      if(!CHINESE&&/[\p{Script=Han}]/u.test(result))throw Error('The provider returned a non-English summary. Try generating again.');
      if(JSON.stringify(aiWorkout(source))!==snapshot || (!session&&source!==state.current) || (session&&!state.sessions.includes(session)))throw Error(t('This workout changed while the summary was generating. Generate it again.'));
      if(session)session.aiSummary=result;else state.aiSummary=result;
      if(!save())return display(t('The summary was generated but could not be saved. Export a backup.'));
      if(session)openReview(session,state.sessions.indexOf(session));else display(result);toast(t('Workout insights are ready.'));
    } catch(error){display(error.name==='TimeoutError'||error.name==='AbortError'?t('The request timed out. Check your connection or local model and try again.'):error instanceof TypeError?t('Could not reach the model. Check the endpoint, network, and browser permissions.'):error.message);}
    finally{summaryBusy=false;$('generateSummary').disabled=false;$('generateSummary').textContent=t('Generate summary');}
  }
  $('generateSummary').onclick=()=>generateSummary();
  function drawBody(ctx,active,x,y,width,height,side) {
    const model=window.WORKOUT_FEMALE_BODY?.[side];if(!model)return;
    const mapping={chest:'chest',trapezius:'back',deltoids:'shoulders',biceps:'biceps',triceps:'triceps',forearm:'forearms',abs:'core',obliques:'core','upper-back':'back','lower-back':'back',gluteal:'glutes',adductors:'legs',quadriceps:'legs',hamstring:'legs',calves:'calves',tibialis:'calves'};
    const [vx,vy,vw,vh]=model.viewBox,scale=Math.min(width/vw,height/vh);
    ctx.save();ctx.translate(x+(width-vw*scale)/2,y+(height-vh*scale)/2);ctx.scale(scale,scale);ctx.translate(-vx,-vy);
    ctx.fillStyle='#22344b';ctx.strokeStyle='#8395a8';ctx.lineWidth=2.4;const outline=new Path2D(model.outline);ctx.fill(outline);ctx.stroke(outline);
    model.parts.forEach(part=>{
      if(part.slug==='hair'){const cx=side==='front'?320:1142;ctx.save();ctx.beginPath();ctx.ellipse(cx,130,78,98,0,0,Math.PI*2);ctx.clip();ctx.fillStyle='#7e93ab';part.paths.forEach(path=>ctx.fill(new Path2D(path)));ctx.restore();ctx.fillStyle='#7e93ab';ctx.beginPath();ctx.ellipse(cx,30,31,35,-.12,0,Math.PI*2);ctx.fill();return;}
      ctx.fillStyle=active.has(mapping[part.slug])?(CHINESE?'#58bd70':'#70baff'):part.slug==='head'?'#34465e':'#536882';part.paths.forEach(path=>ctx.fill(new Path2D(path)));
    });ctx.restore();
    const labels=side==='front'?[
      [t('Upper chest'),'chest',270,340,'left',90],[t('Lower chest'),'chest',265,395,'left',125],[t('Biceps'),'biceps',185,430,'left',175],[t('Core'),'core',290,540,'left',230],[t('Quads'),'legs',245,810,'left',318],[t('Front delts'),'shoulders',425,325,'right',75],[t('Forearms'),'forearms',500,540,'right',195],[t('Adductors'),'legs',352,805,'right',278],[t('Calves'),'calves',380,1160,'right',385]
    ]:[
      [t('Rear delts'),'shoulders',1008,333,'left',95],[t('Triceps'),'triceps',995,440,'left',157],[t('Lower back'),'back',1100,550,'left',230],[t('Traps'),'back',1180,345,'right',75],[t('Upper back'),'back',1190,455,'right',145],[t('Glutes'),'glutes',1180,660,'right',232],[t('Hamstrings'),'legs',1200,850,'right',320],[t('Calves'),'calves',1200,1120,'right',385]
    ];
    ctx.save();ctx.font='15px -apple-system, sans-serif';ctx.textBaseline='middle';
    labels.forEach(([label,group,px,py,edge,ly])=>{
      const left=edge==='left',tx=x+(left?-55:width+57),ty=y+ly*(height/430),endX=x+(left?12:width-12),pointX=x+(width-vw*scale)/2+(px-vx)*scale,pointY=y+(height-vh*scale)/2+(py-vy)*scale;
      ctx.strokeStyle=active.has(group)?(CHINESE?'#5ea973':'#538dc1'):'#415770';ctx.lineWidth=1;ctx.beginPath();ctx.moveTo(pointX,pointY);ctx.lineTo(endX+(left?10:-10),ty);ctx.lineTo(endX,ty);ctx.stroke();ctx.textAlign=left?'left':'right';ctx.fillStyle=active.has(group)?(CHINESE?'#75df8d':'#94ceff'):'#96a8be';ctx.fillText(label,tx,ty);
    });ctx.restore();
  }
  function buildImage() {
    if(!imageSession)return;const ticket=++imageTicket,session=imageSession,canvas=document.createElement('canvas');canvas.width=1080;
    const ctx=canvas.getContext('2d');
    const lines=(text,max,size)=>{
      ctx.font=size+'px -apple-system, sans-serif';const result=[];let line='';
      const tokens=CHINESE?Array.from(String(text||'')):String(text||'').split(/\s+/);
      for(const word of tokens){if(word==='\n'){result.push(line);line='';continue;}const separator=CHINESE?'':line?' ':'';if(ctx.measureText(line+separator+word).width>max&&line){result.push(line);line=word;}else line+=separator+word;}
      if(line)result.push(line);return result;
    };
    const rows=(session.exercises||[]).map(ex=>({ex,title:lines(exName(ex),910,30)})),notes=lines(session.notes||'',910,23);
    canvas.height=810+rows.reduce((n,row)=>n+row.title.length*38+Math.ceil((row.ex.sets||[]).length/3)*54+65,0)+(notes.length?notes.length*34+70:0)+95;
    const gradient=ctx.createLinearGradient(0,0,1080,canvas.height);gradient.addColorStop(0,(CHINESE?'#121214':'#101b29'));gradient.addColorStop(1,(CHINESE?'#1c3225':'#18344c'));ctx.fillStyle=gradient;ctx.fillRect(0,0,1080,canvas.height);
    function text(value,x,y,size=24,color='#f1f5fa',bold=false){ctx.font=(bold?'700 ':'')+size+'px -apple-system, sans-serif';ctx.fillStyle=color;ctx.fillText(String(value),x,y);}
    function panel(y,h){ctx.fillStyle='#1a2b40';ctx.beginPath();ctx.roundRect(32,y,1016,h,26);ctx.fill();}
    text(t('WORKOUT LOG'),48,52,18,(CHINESE?'#58bd70':'#70baff'),true);text(dateLabel(session.date),48,96,25);panel(124,620);
    lines($('imageName').value||t('My workout'),900,32).slice(0,1).forEach(line=>text(line,64,178,32,'#f1f5fa',true));text(sessionMode(session),64,214,20,'#a6b6c9');
    const active=new Set((session.exercises||[]).map(ex=>groupOf(ex)||groupOf(match(ex)||{})).filter(g=>muscles[g]));
    drawBody(ctx,active,120,252,216,430,'front');drawBody(ctx,active,508,252,216,430,'back');text(t('Front'),203,710,18,'#a6b6c9');text(t('Back view'),593,710,18,'#a6b6c9');
    const summaryMetric=sessionVolumeDisplay(session);
    text(summaryMetric,842,310,summaryMetric.length>11?21:25,(CHINESE?'#58bd70':'#70baff'),true);text(t('Logged volume'),842,345,17,'#a6b6c9');text(session.duration?session.duration+t(' min'):t('Not recorded'),842,435,24,(CHINESE?'#58bd70':'#70baff'),true);text(t('Duration'),842,470,17,'#a6b6c9');text(session.calories?session.calories+' kcal':t('Not recorded'),842,560,22,(CHINESE?'#58bd70':'#70baff'),true);text(t('Calories (est.)'),842,595,17,'#a6b6c9');text(plural((session.exercises||[]).length,t('exercise')),842,672,21,(CHINESE?'#58bd70':'#70baff'),true);
    let y=780;text(t('EXERCISE BREAKDOWN'),48,y,18,(CHINESE?'#58bd70':'#70baff'),true);y+=30;panel(y,canvas.height-y-78);y+=44;
    rows.forEach(({ex,title})=>{title.forEach(line=>{text(line,72,y,30,'#f1f5fa',true);y+=38;});(ex.sets||[]).forEach((set,i)=>{const x=72+(i%3)*314,sy=y+Math.floor(i/3)*54;text(i+1,x,sy,18,'#a6b6c9');text(formatSetText(ex,set),x+30,sy,20);if(set.done)text('✓',x+280,sy,18,(CHINESE?'#58bd70':'#70baff'));});y+=Math.ceil((ex.sets||[]).length/3)*54+15;ctx.strokeStyle='#32465e';ctx.beginPath();ctx.moveTo(72,y);ctx.lineTo(1008,y);ctx.stroke();y+=50;});
    if(notes.length){text(t('Session notes'),72,y,26,'#f1f5fa',true);y+=36;notes.forEach(line=>{text(line,72,y,23,'#a6b6c9');y+=34;});}
    text(t('Logged by you. Built one session at a time.'),48,canvas.height-30,18,'#a6b6c9');
    $('workoutImage').src=canvas.toDataURL('image/png');
    canvas.toBlob(blob=>{if(ticket!==imageTicket||!blob)return;imageBlob=blob;if(imageURL)URL.revokeObjectURL(imageURL);imageURL=URL.createObjectURL(blob);$('saveImage').href=imageURL;},'image/png');
  }
  function imageName() {
    try{const raw=localStorage.getItem(CHINESE?'workout-poster-name':'workout-english-image-name');if(!raw)return t('My workout');try{const parsed=JSON.parse(raw);return typeof parsed==='string'?parsed:t('My workout');}catch{return raw;}}
    catch{return t('My workout');}
  }
  function openImage(session) {imageSession=clone(session);imageBlob=null;$('saveImage').removeAttribute('href');$('imageName').value=imageName();buildImage();open('imageDialog');}
  $('imageName').oninput=()=>{write(CHINESE?'workout-poster-name':'workout-english-image-name',$('imageName').value);buildImage();};
  $('shareImage').onclick=async()=>{
    if(!imageBlob)return toast(t('The image is still being prepared. Try again in a moment.'));
    const file=new File([imageBlob],'workout-recap.png',{type:'image/png'});
    try{if(navigator.canShare?.({files:[file]}))await navigator.share({files:[file],title:t('Workout recap')});else $('saveImage').click();}catch(error){if(error.name!=='AbortError')toast(t('Could not share the image. Use Save image instead.'));}
  };
  window.addEventListener('storage',event=>{
    if(event.key!==KEY||!event.newValue)return;
    try{const next=JSON.parse(event.newValue);if(!next.current||!Array.isArray(next.sessions))return;state=next;state.profile||={weight:''};renderWorkout();if(page==='history')renderHistory();if(page==='progress')renderProgress();toast(t('Your log was updated in another tab.'));}catch{}
  });
  document.addEventListener('visibilitychange',()=>{
    if(document.visibilityState==='visible'&&!meaningfulDraft()&&!state.current.dateManuallySet){state.current.date=today();$('workoutDate').value=state.current.date;}
  });
  renderWorkout();
  if(blockedStorage)storageNotice(t('Your saved log could not be read. The original data has been preserved. Export a backup to recover it.'));
  showShared();
  if('serviceWorker' in navigator){const controlled=!!navigator.serviceWorker.controller;let refreshed=false;navigator.serviceWorker.addEventListener('controllerchange',()=>{if(controlled&&!refreshed){refreshed=true;location.reload();}});navigator.serviceWorker.register('./sw.js').then(reg=>{reg.update().catch(()=>{});document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='visible')reg.update().catch(()=>{});});}).catch(()=>{});}
})();
