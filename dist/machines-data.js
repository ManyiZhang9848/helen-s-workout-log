// Official commercial selectorized & plate/cable machine atlas data
// Images stored locally under dist/machines/ from Precor (Resolute / Discovery) and Nautilus (Inspiration / Instinct)
window.WORKOUT_MACHINES = [
  {
    id: 'chest-press',
    zh: '坐姿固定推胸机',
    en: 'Converging Chest Press Machine',
    aliases: ['坐姿推胸机', '固定器械推胸', '胸推机', '推胸器械', 'Chest Press', 'Converging Chest Press', 'RSL0414'],
    brand: 'Precor 必确',
    series: 'Resolute RSL0414',
    officialUrl: 'https://www.precor.com/en-US/products/RSL0414',
    img: 'machines/chest-press.png',
    group: 'chest',
    musclesZh: '胸大肌 · 三头肌 · 三角肌前束',
    musclesEn: 'Pectorals · Triceps · Front Delts',
    setupZh: '调节座椅高度，使握把大致对齐胸肌中下沿（乳头连线水平）；踩稳地面，肩胛骨微收贴紧靠背。',
    setupEn: 'Adjust seat so handles align with mid-to-lower chest; keep feet planted and shoulder blades retracted.',
    exercises: [
      { zh: '器械坐姿推胸（宽握）', en: 'Lever Chest Press (Wide Grip)', catalogId: '0576', noteZh: '外侧宽握侧重胸大肌整体厚度，推到微屈肘不锁死', noteEn: 'Wide grip emphasizes overall pec thickness; keep soft elbows at lockout' },
      { zh: '器械窄距对握推胸', en: 'Neutral-Grip Machine Chest Press', catalogId: '0577', noteZh: '掌心相对（对握）更友好好肩关节，兼顾中缝与上胸发力', noteEn: 'Neutral palms-facing grip reduces shoulder stress and highlights inner chest' },
      { zh: '单臂交替固定推胸', en: 'Single-Arm Converging Chest Press', catalogId: '1299', noteZh: '利用独立力臂单边轮流推举，改善左右发力不均', noteEn: 'Use independent arms unilaterally to fix side-to-side imbalances' }
    ]
  },
  {
    id: 'pec-fly',
    zh: '蝴蝶机 / 反向飞鸟一体机',
    en: 'Pec Fly & Rear Delt Machine',
    aliases: ['蝴蝶机', '夹胸机', '坐姿飞鸟机', '反向飞鸟机', 'Pec Deck', 'Pec Fly', 'Rear Delt', 'RSL0505'],
    brand: 'Precor 必确',
    series: 'Resolute RSL0505',
    officialUrl: 'https://www.precor.com/en-US/products/RSL0505',
    img: 'machines/pec-fly.png',
    group: 'chest',
    musclesZh: '胸大肌 · 三角肌后束',
    musclesEn: 'Pectorals · Rear Delts',
    setupZh: '做夹胸时插销将力臂调至后方与肩微后平齐；做反向飞鸟时将力臂调到最前方、面对靠背坐。',
    setupEn: 'Set cam arms slightly back for chest fly; set arms forward and face the pad for rear-delt fly.',
    exercises: [
      { zh: '蝴蝶机夹胸', en: 'Lever Seated Pec Fly', catalogId: '0596', noteZh: '沉肩挺胸，手臂微弯像抱大树一样向内夹拢，顶峰停顿 1 秒', noteEn: 'Keep chest proud with soft elbows, squeeze together at peak contraction' },
      { zh: '蝴蝶机反向飞鸟（练后束）', en: 'Lever Seated Reverse Fly (Rear Delt)', catalogId: '0602', noteZh: '面向靠背、大臂外展约 75–90°，避免耸肩用斜方肌代偿', noteEn: 'Face pad with arms out; avoid shrugging to isolate rear deltoids' },
      { zh: '对握坐姿反向飞鸟', en: 'Parallel-Grip Reverse Fly', catalogId: '0601', noteZh: '竖握把手对腕肩更自然，主要强化三角肌后束与上背线条', noteEn: 'Vertical neutral handles feel smooth on shoulders for rear delt shaping' }
    ]
  },
  {
    id: 'lat-pulldown',
    zh: '高位下拉固定器械',
    en: 'Diverging Lat Pulldown Machine',
    aliases: ['高位下拉', '下拉机', '分动式高位下拉', '背阔肌下拉机', 'Lat Pulldown', 'Pulldown Machine', 'Nautilus IPPD3'],
    brand: 'Nautilus 诺德士',
    series: 'Inspiration IPPD3',
    officialUrl: 'https://www.corehandf.com/products/nautilus-inspiration-lat-pull-down',
    img: 'machines/lat-pulldown.png',
    group: 'back',
    musclesZh: '背阔肌 · 大圆肌 · 肱二头肌',
    musclesEn: 'Lats · Teres Major · Biceps',
    setupZh: '先调好压腿垫卡紧大腿防起身；坐直微后仰约 10–15°，先沉肩再下拉。',
    setupEn: 'Lock thigh pad snugly; keep torso tall with a slight lean and depress shoulders before pulling.',
    exercises: [
      { zh: '分动式高位下拉', en: 'Diverging Lat Pulldown', catalogId: '0150', noteZh: '沿弧线向锁骨上方拉下，感受手肘往裤兜方向收紧', noteEn: 'Pull along the diverging arc toward upper chest, driving elbows down' },
      { zh: '反握固定高位下拉', en: 'Reverse-Grip Machine Lat Pulldown', catalogId: '0673', noteZh: '掌心朝向自己、肩同宽握距，更容易调动下背阔与二头协助', noteEn: 'Supinated shoulder-width grip recruits lower lats effectively' },
      { zh: '单臂固定下拉', en: 'Single-Arm Machine Pulldown', catalogId: '0579', noteZh: '单侧独立力臂下拉，行程更深，提升背阔肌收缩感', noteEn: 'Unilateral pulling allows fuller stretch and deeper lat contraction' }
    ]
  },
  {
    id: 'seated-row',
    zh: '固定坐姿划船机',
    en: 'Diverging Seated Row Machine',
    aliases: ['坐姿划船机', '固定划船机', '胸垫划船', '中背划船机', 'Seated Row', 'Machine Row', 'RSL0310'],
    brand: 'Precor 必确',
    series: 'Resolute RSL0310',
    officialUrl: 'https://www.precor.com/en-US/products/RSL0310',
    img: 'machines/seated-row.png',
    group: 'back',
    musclesZh: '背阔肌 · 菱形肌 · 斜方肌中下束',
    musclesEn: 'Lats · Rhomboids · Mid Traps',
    setupZh: '调节胸垫距离，使双手前伸能刚好抓到把手；调高座椅以匹配把手高度，避免弯腰借力。',
    setupEn: 'Adjust chest pad for a slight forward reach and set seat height so chest rests comfortably.',
    exercises: [
      { zh: '器械坐姿对握划船', en: 'Lever Narrow-Grip Seated Row', catalogId: '0588', noteZh: '窄对握贴近身体向后拉，重点刺激背阔肌与中下背厚度', noteEn: 'Pull elbows close to ribs to emphasize lats and mid-back thickness' },
      { zh: '器械宽握水平划船', en: 'Lever Seated Row (Wide Grip)', catalogId: '1350', noteZh: '使用上方横握把手，手肘略微外展，主练上背菱形肌与后束', noteEn: 'Use horizontal upper grips with flared elbows to target upper back' },
      { zh: '器械单臂交替划船', en: 'Alternating Seated Machine Row', catalogId: '0571', noteZh: '一手固定撑住另一手划船，减少躯干晃动且对称刺激', noteEn: 'Brace with one side while rowing with the other to boost stability' }
    ]
  },
  {
    id: 'back-extension',
    zh: '坐姿下背伸展机',
    en: 'Back Extension Machine',
    aliases: ['下背机', '竖脊肌训练机', '坐姿挺身机', '腰背伸展机', 'Back Extension', 'Lower Back Machine', 'RSL0313'],
    brand: 'Precor 必确',
    series: 'Resolute RSL0313',
    officialUrl: 'https://www.precor.com/en-US/products/RSL0313',
    img: 'machines/back-extension.png',
    group: 'back',
    musclesZh: '竖脊肌（下背）· 臀大肌',
    musclesEn: 'Erector Spinae · Glutes',
    setupZh: '调节脚踏板并将后背滚轴放在肩胛骨下缘高度；扣好安全带或踩紧脚踏避免身体前滑。',
    setupEn: 'Position lumbar pad just below shoulder blades and brace feet firmly on footplate.',
    exercises: [
      { zh: '器械坐姿下背伸展', en: 'Lever Back Extension', catalogId: '0573', noteZh: '控制速度匀速向后推压滚轴，不要猛甩过伸下腰椎', noteEn: 'Extend smoothly against the roller pad without hyperextending the spine' },
      { zh: '轻重量核心后链激活', en: 'Controlled Posterior Chain Warm-up', catalogId: '0593', noteZh: '选轻配重慢下 3 秒控制回放，增强腰背耐力与稳定性', noteEn: 'Use light weight with slow eccentrics to strengthen lower-back endurance' }
    ]
  },
  {
    id: 'shoulder-press',
    zh: '坐姿推肩机',
    en: 'Converging Shoulder Press Machine',
    aliases: ['推肩机', '肩推机', '坐姿推举机', '固定推肩', 'Shoulder Press', 'Overhead Press Machine', 'RSL0515'],
    brand: 'Precor 必确',
    series: 'Resolute RSL0515',
    officialUrl: 'https://www.precor.com/en-US/products/RSL0515',
    img: 'machines/shoulder-press.png',
    group: 'shoulders',
    musclesZh: '三角肌前束/中束 · 肱三头肌',
    musclesEn: 'Front & Side Delts · Triceps',
    setupZh: '调节座椅让把手起始高度在耳朵与下巴之间，双握把分别提供标准正握与更护肩的对握。',
    setupEn: 'Set seat so handles start near chin/ear level; choose neutral grips for extra shoulder comfort.',
    exercises: [
      { zh: '器械坐姿双臂推肩', en: 'Lever Shoulder Press', catalogId: '0603', noteZh: '贴紧靠背不拱腰，向上沿汇合弧线推起并在顶部留一点微屈', noteEn: 'Press upward smoothly while keeping ribs down against the backrest' },
      { zh: '器械单臂交替推肩', en: 'Lever One-Arm Shoulder Press', catalogId: '0590', noteZh: '单手交替推举能迫使核心收紧并纠正左右肩力量差距', noteEn: 'Unilateral pressing improves core bracing and shoulder symmetry' }
    ]
  },
  {
    id: 'lateral-raise',
    zh: '站姿/坐姿固定侧平举机',
    en: 'Lateral Raise Machine',
    aliases: ['侧平举机', '飞鸟侧平举机', '中束训练机', '肩中束器械', 'Lateral Raise', 'Side Raise Machine', 'RSL0502'],
    brand: 'Precor 必确',
    series: 'Resolute RSL0502',
    officialUrl: 'https://www.precor.com/en-US/products/RSL0502',
    img: 'machines/lateral-raise.png',
    group: 'shoulders',
    musclesZh: '三角肌中束',
    musclesEn: 'Side Deltoids',
    setupZh: '将肩关节中心大致对齐器械转轴红点，小臂外侧紧贴阻力软垫，手肘略微领先手腕抬起。',
    setupEn: 'Align shoulder joints with the pivot cams and press elbows/forearms gently into the pads.',
    exercises: [
      { zh: '器械固定侧平举', en: 'Lever Lateral Raise', catalogId: '0584', noteZh: '保持沉肩不耸斜方肌，将手臂外展至与肩齐平即可，慢放控制', noteEn: 'Raise arms smoothly out to shoulder height without shrugging your traps' },
      { zh: '单侧高次数中束雕刻', en: 'Unilateral Machine Lateral Raise', catalogId: '0584', noteZh: '单手扶持手柄稳住躯干、另一侧专攻 12–15 次泵感', noteEn: 'Hold frame for stability and perform high-rep sets one side at a time' }
    ]
  },
  {
    id: 'leg-press',
    zh: '坐姿固定倒蹬 / 腿举机',
    en: 'Selectorized Leg Press Machine',
    aliases: ['倒蹬机', '坐姿腿举机', '蹬腿机', '压腿机', 'Leg Press', 'Seated Leg Press', 'Nautilus IPLP3'],
    brand: 'Nautilus 诺德士',
    series: 'Inspiration IPLP3',
    officialUrl: 'https://www.corehandf.com/products/nautilus-inspiration-leg-press',
    img: 'machines/leg-press.png',
    group: 'legs',
    musclesZh: '股四头肌 · 臀大肌 · 小腿',
    musclesEn: 'Quads · Glutes · Calves',
    setupZh: '调整座椅前后位置使起动时膝盖屈曲约 90°；全脚掌贴实踏板，蹬直时膝关节切勿彻底锁死。',
    setupEn: 'Set sled start around 90° knee bend; keep heels flat on footplate and stop just short of lockout.',
    exercises: [
      { zh: '坐姿双脚腿举（偏臀腿均衡）', en: 'Machine Leg Press (Mid/High Stance)', catalogId: '0739', noteZh: '双脚踩在踏板偏中上位置，下落贴近胸腹，蹬起时脚后跟发力', noteEn: 'Higher foot placement shifts more emphasis toward glutes and hamstrings' },
      { zh: '单腿坐姿倒蹬', en: 'Single-Leg Machine Press', catalogId: '1425', noteZh: '降重做单腿，改善左右腿力差并大幅降低腰椎压力', noteEn: 'Lower load for single-leg presses to build unilateral leg stability' },
      { zh: '腿举踏板小腿提踵', en: 'Calf Press on Leg Press', catalogId: '1392', noteZh: '只把前脚掌踩在踏板下沿，充分下压拉伸后再用力踮起挤压小腿', noteEn: 'Place balls of feet on bottom edge of plate for seated calf raises' }
    ]
  },
  {
    id: 'leg-extension',
    zh: '坐姿腿屈伸机',
    en: 'Seated Leg Extension Machine',
    aliases: ['腿屈伸', '坐姿踢腿机', '股四头训练机', 'Leg Extension', 'Quad Machine', 'Nautilus NL-S1010'],
    brand: 'Nautilus 诺德士',
    series: 'Instinct NL-S1010',
    officialUrl: 'https://www.corehandf.com/products/nautilus-instinct-leg-extension',
    img: 'machines/leg-extension.png',
    group: 'legs',
    musclesZh: '股四头肌',
    musclesEn: 'Quadriceps',
    setupZh: '膝窝贴近座垫前缘并与红色转轴对齐；小腿滚轴压在脚踝正上方（胫骨下端），抓紧两侧手柄。',
    setupEn: 'Align knees with the cam pivot and place shin roller just above your ankles; grip side handles.',
    exercises: [
      { zh: '坐姿双腿腿屈伸', en: 'Lever Leg Extension', catalogId: '0585', noteZh: '向上踢直停顿 1 秒挤压大腿前侧，3 秒慢放不借惯性甩动', noteEn: 'Extend to full contraction, pause briefly, and lower under 3-second control' },
      { zh: '单腿坐姿腿屈伸', en: 'Single-Leg Machine Extension', catalogId: '0585', noteZh: '轻重量单腿练习，适合刻画股内侧肌与弱侧追赶', noteEn: 'Train one leg at a time to fix quad strength differences' }
    ]
  },
  {
    id: 'leg-curl',
    zh: '坐姿腿弯举机',
    en: 'Seated Leg Curl Machine',
    aliases: ['坐姿腿弯举', '大腿后侧机', '勾腿机', '腘绳肌器械', 'Seated Leg Curl', 'Leg Curl', 'Nautilus NL-S1011'],
    brand: 'Nautilus 诺德士',
    series: 'Instinct NL-S1011',
    officialUrl: 'https://www.corehandf.com/products/nautilus-instinct-leg-curl',
    img: 'machines/leg-curl.png',
    group: 'legs',
    musclesZh: '腘绳肌（大腿后侧）',
    musclesEn: 'Hamstrings',
    setupZh: '膝盖对齐机器转轴，下压大腿固定滚轴锁紧大腿；脚踝滚轴放在跟腱上方小腿肚下缘。',
    setupEn: 'Align knees with pivot axis, lock thigh pad snugly over quads, and set ankle pad behind heels.',
    exercises: [
      { zh: '坐姿双腿腿弯举', en: 'Lever Seated Leg Curl', catalogId: '0599', noteZh: '大腿贴紧凳面不要抬起屁股，用力向下向后勾到底并保持脚背勾起', noteEn: 'Keep hips pinned back and curl heels smoothly under the seat' },
      { zh: '单腿坐姿腿弯举', en: 'Single-Leg Seated Curl', catalogId: '0599', noteZh: '双脚交替或单腿成组完成，防止优势腿包办全部发力', noteEn: 'Perform unilateral leg curls to isolate each hamstring evenly' }
    ]
  },
  {
    id: 'hip-abductor',
    zh: '坐姿髋外展机',
    en: 'Hip Abduction / Outer Thigh Machine',
    aliases: ['髋外展机', '开合机外展', '臀外侧机', '外展器械', 'Hip Abduction', 'Outer Thigh', 'Abductor', 'RSL0621'],
    brand: 'Precor 必确',
    series: 'Resolute RSL0621',
    officialUrl: 'https://www.precor.com/en-US/products/RSL0621',
    img: 'machines/hip-abductor.png',
    group: 'glutes',
    musclesZh: '臀中肌 · 臀小肌 · 臀外侧上缘',
    musclesEn: 'Glute Medius · Outer Glutes',
    setupZh: '把膝外侧抵住软垫外翼，拉起调节杆使双腿自然并拢作为起点；可挺直坐或前倾变换侧重点。',
    setupEn: 'Set thigh pads inward to start position, place outer knees against pads, and brace core.',
    exercises: [
      { zh: '直立背靠坐姿髋外展', en: 'Upright Seated Hip Abduction', catalogId: '0597', noteZh: '后背贴紧靠背，膝盖向两侧用力推开并在最宽处停顿 1 秒', noteEn: 'Keep torso upright against backrest and squeeze outer glutes at peak open' },
      { zh: '身体微前倾髋外展（练饱满上臀）', en: 'Forward-Lean Hip Abduction', catalogId: '0597', noteZh: '身体离背前倾约 30° 抓紧前面手柄，让臀大肌上束和臀中肌收缩感翻倍', noteEn: 'Lean torso slightly forward while holding front frame to emphasize upper glutes' }
    ]
  },
  {
    id: 'hip-adductor',
    zh: '坐姿髋内收机',
    en: 'Hip Adduction / Inner Thigh Machine',
    aliases: ['髋内收机', '夹腿机', '大腿内侧机', '内收器械', 'Hip Adduction', 'Inner Thigh', 'Adductor', 'RSL0620'],
    brand: 'Precor 必确',
    series: 'Resolute RSL0620',
    officialUrl: 'https://www.precor.com/en-US/products/RSL0620',
    img: 'machines/hip-adductor.png',
    group: 'legs',
    musclesZh: '大腿内收肌群 · 骨盆稳定肌',
    musclesEn: 'Adductors (Inner Thigh)',
    setupZh: '选择舒适的初始张开角度（切忌拉伤），让大腿内侧软垫贴在膝内侧偏上位置。',
    setupEn: 'Select a comfortable starting stretch angle and rest inner knees smoothly against the pads.',
    exercises: [
      { zh: '器械坐姿髋内收（夹腿）', en: 'Lever Seated Hip Adduction', catalogId: '0598', noteZh: '发力平稳向中间夹紧，合拢后控制离心回放，避免重量片撞响', noteEn: 'Squeeze pads smoothly together and resist on the return without slamming stack' }
    ]
  },
  {
    id: 'glute-extension',
    zh: '后蹬臀部训练机',
    en: 'Standing Glute Extension Machine',
    aliases: ['臀部后蹬机', '固定后踢机', '翘臀机', '单腿后蹬机', 'Glute Kickback Machine', 'Glute Extension', 'RSL0618'],
    brand: 'Precor 必确',
    series: 'Resolute RSL0618',
    officialUrl: 'https://www.precor.com/en-US/products/RSL0618',
    img: 'machines/glute-extension.png',
    group: 'glutes',
    musclesZh: '臀大肌 · 腘绳肌',
    musclesEn: 'Glute Maximus · Hamstrings',
    setupZh: '支撑脚踩稳平台，胸部轻贴前垫保持脊柱中立；工作腿屈膝踩在后蹬滚轴或踏板上。',
    setupEn: 'Plant standing leg firmly, rest chest on angled pad, and place working foot on rear pedal.',
    exercises: [
      { zh: '固定器械单腿后蹬（练臀大肌）', en: 'Machine Standing Glute Kickback', catalogId: '0593', noteZh: '靠臀部发力向后上方蹬直，切勿用挺腰代偿，顶点收紧臀大肌 1 秒', noteEn: 'Drive foot back and up with the glute while keeping core braced and spine neutral' }
    ]
  },
  {
    id: 'biceps-curl',
    zh: '固定坐姿二头弯举机',
    en: 'Biceps Curl Machine',
    aliases: ['二头弯举机', '牧师凳固定器械', '手臂弯举机', 'Bicep Curl Machine', 'Preacher Curl', 'RSL0204'],
    brand: 'Precor 必确',
    series: 'Resolute RSL0204',
    officialUrl: 'https://www.precor.com/en-US/products/RSL0204',
    img: 'machines/biceps-curl.png',
    group: 'arms',
    musclesZh: '肱二头肌 · 肱肌',
    musclesEn: 'Biceps · Brachialis',
    setupZh: '调节座椅，使大臂后侧完全平贴托垫、手肘刚好对齐机器转轴点；腋下不要留空隙。',
    setupEn: 'Adjust seat so backs of upper arms rest flat and elbows line up cleanly with the pivot.',
    exercises: [
      { zh: '器械坐姿二头弯举', en: 'Lever Bicep Curl', catalogId: '0575', noteZh: '大臂死死贴在斜垫上只动前臂，全程保持张力不借肩起身', noteEn: 'Keep upper arms pinned to the pad and curl smoothly through full range' },
      { zh: '器械牧师凳对握/反握弯举', en: 'Lever Hammer/Reverse Preacher Curl', catalogId: '1615', noteZh: '如果把手可旋转调整，微内旋可着重雕刻肱肌与前臂外侧线条', noteEn: 'Neutral or rotating handle position hits brachialis and forearm flexors' }
    ]
  },
  {
    id: 'triceps-extension',
    zh: '固定坐姿三头臂屈伸机',
    en: 'Triceps Extension Machine',
    aliases: ['三头肌训练机', '坐姿下压机', '拜拜肉训练机', 'Triceps Machine', 'Seated Dip Machine', 'Nautilus IPTE3'],
    brand: 'Nautilus 诺德士',
    series: 'Inspiration IPTE3',
    officialUrl: 'https://www.corehandf.com/products/nautilus-inspiration-triceps-extension',
    img: 'machines/triceps-extension.png',
    group: 'arms',
    musclesZh: '肱三头肌（手臂后侧）',
    musclesEn: 'Triceps Brachii',
    setupZh: '调高或调低座椅让后背稳贴靠背，手肘对准垫上转轴并向身体内侧收紧。',
    setupEn: 'Align elbows with the pivot axis and rest back comfortably against the upright pad.',
    exercises: [
      { zh: '器械坐姿三头臂屈伸', en: 'Lever Triceps Extension', catalogId: '0607', noteZh: '手肘保持固定在垫上不外撇，向下伸直挤压大臂后侧三头肌', noteEn: 'Keep elbows anchored and extend forearms fully to isolate triceps' },
      { zh: '器械坐姿双杠臂屈伸下压', en: 'Lever Seated Dip', catalogId: '1451', noteZh: '握住双侧下压手柄垂直向下推，对整体三头围度提升非常直接', noteEn: 'Press handles straight down for heavy, joint-friendly triceps work' }
    ]
  },
  {
    id: 'ab-crunch',
    zh: '坐姿固定卷腹机',
    en: 'Abdominal Crunch Machine',
    aliases: ['卷腹机', '腹肌训练机', '腹部屈曲机', 'Ab Crunch Machine', 'Abdominal Machine', 'RSL0714'],
    brand: 'Precor 必确',
    series: 'Resolute RSL0714',
    officialUrl: 'https://www.precor.com/en-US/products/RSL0714',
    img: 'machines/ab-crunch.png',
    group: 'core',
    musclesZh: '腹直肌（上腹/核心）',
    musclesEn: 'Rectus Abdominis (Core)',
    setupZh: '调节座椅使骨盆稳坐、腰窝对齐靠垫支点；双脚轻勾住底部脚垫，不要用手死拽把手。',
    setupEn: 'Adjust seat so mid-back/rib cage lines up with pivot; hook feet lightly without pulling with arms.',
    exercises: [
      { zh: '器械坐姿负重卷腹', en: 'Lever Seated Crunch', catalogId: '0595', noteZh: '呼气时主动把胸口卷向肚脐，吸气时慢放回正，避免屈髋硬拉', noteEn: 'Exhale while curling ribs toward pelvis; avoid turning it into a hip hinge' },
      { zh: '器械高次数核心卷腹', en: 'High-Rep Machine Ab Crunch', catalogId: '1452', noteZh: '选合适片重完成 15–20 次匀速卷腹，顶峰呼尽余气停顿 1 秒', noteEn: 'Control 15–20 reps per set with a brief squeeze at peak flexion' }
    ]
  },
  {
    id: 'smith-machine',
    zh: '史密斯机（固定轨道综合架）',
    en: 'Smith Machine (Linear Track)',
    aliases: ['史密斯机', '史密斯架', '固定轨道深蹲架', 'Smith Machine', 'Smith Rack', 'DPL0802'],
    brand: 'Precor 必确',
    series: 'Discovery DPL0802',
    officialUrl: 'https://www.precor.com/en-US/products/DPL0802',
    img: 'machines/smith-machine.png',
    group: 'legs',
    musclesZh: '全身复合（腿臀 · 胸 · 肩）',
    musclesEn: 'Full Body (Legs/Glutes · Chest · Shoulders)',
    setupZh: '注意两侧安全挂钩限位块务必调到最低安全高度；深蹲时双脚可比自由深蹲略微向前踩半步。',
    setupEn: 'Always set safety stops below your bottom depth; step slightly forward on squats to match the track.',
    exercises: [
      { zh: '史密斯深蹲', en: 'Smith Machine Squat', catalogId: '0770', noteZh: '固定轨道极稳，适合找蹲深发力感，下蹲保持膝盖朝向脚尖', noteEn: 'Guided vertical path adds stability for building squat depth cleanly' },
      { zh: '史密斯卧推 / 上斜卧推', en: 'Smith Bench / Incline Press', catalogId: '0748', noteZh: '配合可调哑铃凳，安全冲击胸肌上束与中束力量', noteEn: 'Pair with an adjustable bench for safe flat or incline pressing' },
      { zh: '史密斯坐姿推肩', en: 'Smith Seated Shoulder Press', catalogId: '0765', noteZh: '垂直上推杠铃至头顶前方，注意收肋骨避免下背过度反弓', noteEn: 'Keep torso braced on upright bench while pressing vertically' },
      { zh: '史密斯臀推 / 罗马尼亚硬拉', en: 'Smith Hip Thrust / Deadlift', catalogId: '0756', noteZh: '靠长凳即可精准刺激臀大肌，轨道稳定省去平衡杠铃麻烦', noteEn: 'Great setup for heavy hip thrusts or RDLs with guided bar control' }
    ]
  },
  {
    id: 'cable-crossover',
    zh: '龙门架 / 双滑轮多功能拉力器',
    en: 'Dual Adjustable Pulley (Cable Crossover)',
    aliases: ['龙门架', '大飞鸟', '双滑轮拉力器', '小飞鸟', '绳索架', 'Cable Machine', 'Dual Pulley', 'Functional Trainer'],
    brand: 'Precor 必确',
    series: 'Resolute FTS / RDAP',
    officialUrl: 'https://www.precor.com/en-US/strength/selectorized/resolute',
    img: 'machines/cable-crossover.png',
    group: 'back',
    musclesZh: '全身肌群（背 · 胸 · 肩 · 手臂 · 臀）',
    musclesEn: 'Full Body (Back · Chest · Shoulders · Arms · Glutes)',
    setupZh: '调节滑轮柱高低位置、更换不同把手（直杆、V把、双股绳、D把、脚踝扣）即可解锁数十个全身动作。',
    setupEn: 'Slide pulleys up/down and swap attachments (rope, V-bar, D-handle, ankle strap) for endless exercises.',
    exercises: [
      { zh: '龙门架绳索三头下压', en: 'Cable Triceps Pushdown', catalogId: '0201', noteZh: '滑轮调至最高处，大臂夹紧体侧向下压直双股绳或直杆', noteEn: 'High pulley; pin elbows at sides and press down until arms straighten' },
      { zh: '龙门架绳索夹胸', en: 'Cable Crossover Chest Fly', catalogId: '0155', noteZh: '滑轮调至中/高位，弓步站稳向前下方画弧合拢挤压胸肌', noteEn: 'Step forward into staggered stance and sweep handles together cleanly' },
      { zh: '龙门架绳索面拉（练后束与体态）', en: 'Cable Face Pull', catalogId: '0154', noteZh: '滑轮调至眉眼高度，大拇指朝后将绳索拉向鼻梁/太阳穴两侧', noteEn: 'Set at eye level and pull toward temples to build rear delts & posture' },
      { zh: '绳索单臂侧平举', en: 'Cable One-Arm Lateral Raise', catalogId: '0178', noteZh: '滑轮调最低位，全程提供比哑铃更连贯的张力刺激肩中束', noteEn: 'Low pulley keeps constant tension on side delts even at the bottom' },
      { zh: '龙门架坐姿低位划船', en: 'Cable Low Seated Row', catalogId: '0180', noteZh: '配 V 把坐姿划船或直臂下压，背阔肌持续受力极佳', noteEn: 'Use V-bar or straight bar for continuous tension rowing and lat work' }
    ]
  }
];
