(() => {
  const chinese = document.documentElement.lang.startsWith('zh');
  window.workoutLocale = chinese ? 'zh-CN' : 'en-US';
  const dictionary = {
    'Workout Log':'训练日志', 'WORKOUT LOG':'训练日志', 'WORKOUT':'训练', 'LOG':'日志',
    'Workout':'训练','History':'历史','Progress':'进度',
    'A simple strength training log. Track sets, save your workouts, and see your progress.':'简洁的力量训练日志，记录动作、重量和次数，回顾训练进度。',
    'YOUR NEXT SESSION':'开始一次训练','YOUR WORKOUT IN PROGRESS':'继续本次训练',
    "Let's get stronger.":'开始训练','Keep showing up.':'本次训练',
    'Ready when you are':'随时开始','Draft saved on this device':'草稿已保存在本机','Changes not saved':'改动尚未保存',
    "Log what you lift. See how far you've come.":'记录每一组，看到每一步进步。',
    'Main navigation':'主要导航','Open settings':'打开设置','Date':'训练日期','Duration':'训练时长','optional':'选填','Optional':'选填','min':'分钟',
    'Solo workout':'自主训练','With a trainer':'教练课','Workout type':'训练类型',
    'Every session counts toward your training history.':'每次训练都会保存在历史记录中。',
    'This workout counts toward your 20 trainer sessions.':'本次训练计入 20 节教练课目标。',
    'Solo workouts count toward your overall history and progress.':'自主训练计入历史和整体统计，不占用教练课次数。',
    'Resuming your draft from ':'继续上次草稿，日期为 ',"Use today's date":'改为今天',
    'Exercises':'动作记录','+ Add exercise':'＋ 添加动作','Add exercise':'添加动作','Add exercises':'添加动作',
    '☆ Favorites':'☆ 常用动作','Favorites':'常用动作','Build from my exercises':'今日推荐',
    'Logged volume':'训练容量','Completed sets':'已完成组数','Notes &amp; calorie estimate':'备注与热量估算',
    'Session notes':'训练备注', 'How did it feel? Any cues to remember?':'记录训练感受、教练提醒，或下次想调整的地方',
    'Estimated calories':'热量估算','Add a duration to estimate':'填写时长后自动估算','Private profile not set':'尚未设置估算资料',
    'Set up estimate':'设置估算资料','Edit private profile':'更新估算资料',
    'A rough estimate based on duration and your private profile.':'根据时长和私密资料粗略估算，仅供参考。',
    'Workout insights':'训练总结','AI summary':'AI 总结','A short review of the workout you\'ve actually logged.':'只分析你真实填写的训练记录。',
    'Generate summary':'生成总结','Generating…':'生成中…','Reviewing your logged workout…':'正在分析训练记录…',
    "THE WORK YOU'VE PUT IN":'每一次训练，都值得记录','Your workouts.':'训练历史',
    'Export backup':'导出备份','Export a backup':'导出备份','One session at a time.':'从第一条训练记录开始。',
    'Show older workouts':'显示更早的训练','CONSISTENCY ADDS UP':'持续训练，看见进步','Your progress.':'训练进度',
    'Real numbers, from your saved workouts.':'根据已保存的真实训练记录生成。','Trainer sessions':'教练课进度','Trainer session goal':'20 节教练课目标',
    'Your 20-session goal tracks workouts with a trainer. Solo workouts appear in all other totals.':'20 次目标只统计教练课；自主训练计入其他所有统计。',
    'Your 20 trainer sessions are complete. Keep building on your progress.':'已完成 20 节教练课目标，继续积累训练成果。',
    'Training calendar':'训练日历','Previous month':'上个月','Next month':'下个月',
    'Mon':'一','Tue':'二','Wed':'三','Thu':'四','Fri':'五','Sat':'六','Sun':'日',
    'Tap a highlighted day to see its workouts.':'点击高亮日期，查看当天的训练。','Best logged lifts':'动作最佳重量',
    'Highest recorded weight for each exercise. Compare the same equipment and setup.':'各动作记录过的最高重量；比较时请使用相同器械和设置。',
    'Share progress':'分享进度','Stored on this device':'记录保存在此设备上','Clear draft':'清空草稿','Finish workout':'完成训练',
    'Close exercise library':'关闭动作库','Search exercises':'搜索动作','Search exercises or equipment':'搜索动作或器械',
    'Muscle group':'训练部位','Equipment':'器械','All muscles':'全部部位','All equipment':'全部器械',
    '+ Custom exercise':'＋ 自定义动作','Show more exercises':'显示更多动作','Exercise data: ':'动作数据：',
    '. Demo images: ': '。示范图片：', 'Licenses':'开源许可','Close exercise selection':'关闭动作选择',
    'Settings':'设置','Close settings':'关闭设置','Weight units':'重量单位','Kilograms (kg)':'公斤（kg）','Pounds (lb)':'磅（lb）',
    'Private calorie profile':'私密热量资料','Provider':'模型服务','DeepSeek (cloud)':'DeepSeek 云端','Ollama (on your computer)':'电脑本地 Ollama',
    'Endpoint':'接口地址','Model':'模型名称','API key':'API Key','Enter your API key':'填写 API Key',
    'Your API key is kept only in this page until you close or refresh it. Generating a summary sends the selected workout to your provider. Your private body weight is excluded.':'API Key 仅保留在当前页面，关闭或刷新后清除。生成总结会把所选训练记录发送至模型，不会发送私密体重。',
    "Your computer needs to be on with Ollama running. Allow this site's origin in Ollama before connecting.":'本地模式需要电脑开机并运行 Ollama，同时允许当前网站访问本地服务。',
    'Test connection':'检测连接','Save settings':'保存设置',
    'Workout records are saved in this browser. Export a backup before changing devices or clearing site data.':'训练记录保存在此浏览器中，换设备或清理网站数据前请导出备份。',
    'Close private profile':'关闭私密资料',
    'Set this once to estimate calories. Your body weight stays in this browser and never appears in workout cards, shared links, or AI requests.':'填写一次，之后自动估算热量。体重仅保存在本机浏览器中，不会出现在打卡图、分享链接或 AI 请求中。',
    'Body weight (kg)':'体重（kg）','Body weight (':'体重（','Your body weight':'填写体重',
    'Changing this affects new estimates only. Saved workout totals stay as they were.':'更新只影响之后的估算，已保存的训练记录保持不变。',
    'Save private profile':'保存私密资料','Remove saved body weight':'清除已保存的体重',
    'Workout recap':'训练详情','Close workout recap':'关闭训练详情','Clear this draft?':'清空当前草稿？','Keep it':'保留',
    'Share your workout':'分享训练打卡','Close workout image':'关闭打卡图','Display name':'显示名称','My workout':'我的训练',
    'Workout recap with muscle map and set details':'含肌群图与动作明细的训练打卡图','Save image':'保存图片','Share image':'分享图片',
    'On mobile, you can also press and hold the image to save it. Highlighted muscles reflect your exercise selections.':'手机上也可长按图片保存；肌群高亮来自动作或手动选择的训练部位。',
    'Chest':'胸部','Back':'背部','Back view':'背面','Legs':'腿部','Glutes':'臀部','Shoulders':'肩部','Biceps':'二头肌','Triceps':'三头肌','Core':'核心','Calves':'小腿','Forearms':'前臂',
    'Barbell':'杠铃','Dumbbell':'哑铃','Cable':'绳索','Machine':'器械','Smith machine':'史密斯机','Bodyweight':'自重','Kettlebell':'壶铃','Resistance band':'弹力带','EZ bar':'曲杆','Assisted':'辅助器械','Medicine ball':'药球',
    'Rope':'战绳','Hammer':'锤','Stationary bike':'固定单车','Tire':'轮胎','Ab wheel':'健腹轮','Trap bar':'六角杠铃','Cardio':'有氧',
    'Custom exercise':'自定义动作','Date not recorded':'日期未记录','Invalid saved log':'保存的记录无法读取',
    'This browser could not save your changes. Export a backup before leaving this page.':'浏览器无法保存改动，离开页面前请先导出备份。',
    'Your saved log could not be read. The original data has been preserved. Export a backup to recover it.':'无法读取已保存的记录，原始数据仍已保留，请导出备份以便恢复。',
    'Exercise name':'动作名称','More options for ':'更多操作：','★ Remove favorite':'★ 取消常用','☆ Add to favorites':'☆ 设为常用',
    'Change exercise':'更换动作','Remove exercise':'移除动作','Set':'组','Weight (':'重量（','Reps':'次数','Done':'完成',
    'Set ':'第 ',' weight in ':' 组重量，单位 ',' reps':' 次','Mark set ':'标记第 ',' complete':' 组完成',
    '+ Add set':'＋ 添加一组','Form notes &amp; muscle group':'动作要领与训练部位','Coaching notes for ':'动作要领：',
    'A setup cue or tip to remember':'记录器械设置、发力口诀或动作提醒','From exercise library':'按动作库识别','Choose a muscle':'选择训练部位',
    'Find or change exercise':'查找或更换动作','Watch exercise demo':'查看动作示范',
    'Start with your first exercise.':'添加今天的第一个动作。','Pick from the library or add your own. Log your sets as you train.':'从动作库选择，或自己填写，训练时逐组记录。',
    'Remove this exercise?':'移除此动作？',' and its sets will be removed from this draft.':'和相关组数将从草稿中移除。',
    'Enter an exercise name first.':'请先填写动作名称。','Removed from favorites.':'已取消常用。','Saved to favorites.':'已加入常用动作。',
    'Enter your reps before marking this set complete.':'填写次数后再标记完成。','Remove last set':'移除最后一组','Remove the last set?':'移除最后一组？',
    'Its logged weight and reps will be removed from this draft.':'该组的重量和次数将从草稿中移除。','Remove set':'移除此组',
    'Your saved workouts and private profile will stay on this device.':'已保存的训练和私密资料不会删除。',' matching exercises':' 个匹配动作',
    'Play demo: ':'播放示范：',' demo':'动作示范','▶ Demo':'▶ 示范','■ Pause':'■ 暂停','Use this exercise':'使用此动作','Add to workout':'加入训练',
    'No matches. Try another name or add a custom exercise.':'没有匹配动作，可换个关键词或添加自定义动作。','Exercise added. Enter your weight and reps.':'动作已添加，请填写重量和次数。',
    'Saved form notes':'已保存的动作要领','Your form notes':'我的动作宝典','A cue worth remembering.':'记下值得保留的要领。',
    'Write form notes on an exercise, then finish your workout. They will be saved here for next time.':'在动作中填写要领并完成训练，内容会保存到这里，便于下次查看。',
    'Your favorite exercises':'常用动作','Add':'加入','Remove ':'移除 ',' from favorites':'的常用标记',
    'Keep your go-to lifts here.':'收藏常练的动作。',"Open an exercise's ⋯ menu and choose “Add to favorites” to find it quickly next time.":'打开动作的 ⋯ 菜单，选择“设为常用”，下次就能快速添加。',
    'Browse exercises':'浏览动作库','Favorite':'常用动作','Previously logged':'练过的动作','Build from your exercises':'今日推荐动作',
    "Start with familiar exercises from your favorites and history. Choose what you want to train; you'll log your actual sets yourself.":'从常用和练过的动作中挑选候选动作；请选择今天想练的内容，再记录实际完成的组数。',
    ' · logged in the last 2 days':' · 近两天练过','Add selected exercises':'添加所选动作','Start your collection.':'先积累熟悉的动作。',
    'Add an exercise to your favorites or finish your first workout, and familiar exercises will appear here.':'收藏常用动作或完成一次训练，这里就能推荐你熟悉的动作。',
    'Select at least one exercise.':'请至少选择一个动作。','Choose a valid workout date.':'请选择有效的训练日期。',
    'Enter a valid duration or leave it blank.':'请填写有效时长，或留空。','Add an exercise and log your reps first.':'请先添加动作并填写实际次数。','Give each exercise a name.':'请给每个动作填写名称。',
    'Log at least one set for each exercise. Remove exercises you did not train.':'每个动作至少记录一组，没有练的动作请移除。',
    'Each logged set needs a positive whole number of reps and a nonnegative weight.':'每组次数应为正整数，重量不能小于零。','Workout saved. Nice work.':'训练已保存，继续保持。',
    ' saved workout':' 条训练记录',' saved workouts':' 条训练记录',' exercises':' 个动作',' min':' 分钟',' + more':' 等动作','View workout →':'查看训练 →',
    'Your first workout is waiting.':'还没有训练记录。','Finish a session and your sets, notes, and progress will be saved here.':'完成训练后，动作、组数和备注会保存到这里。','Log a workout':'记录训练',
    'Workouts':'训练次数','Time trained':'累计时长','Log weights and reps to see your best lifts here.':'记录重量和次数后，这里会显示动作最佳重量。',
    ' workout':' 次训练',' session':' 次训练',' sets complete':' 组已完成','Set ':'第 ',' · not checked':' · 未勾选完成',
    'Shared workout':'分享的训练','Create share image':'生成打卡图','Copy workout link':'复制训练链接','Copy summary':'复制打卡文字','AI insights':'AI 总结',
    'Changing the type updates your trainer-session goal. Your sets and notes stay the same.':'修改类型会更新教练课进度，动作、组数和备注保持不变。',
    'Delete this workout':'删除训练','Delete this workout?':'删除这条训练？','This removes ':'将从历史中删除 ',
    ' from your saved log. Export a backup first if you want to keep a copy.':' 这条训练。如需保留副本，请先导出备份。',
    'Delete workout':'删除训练','Workout deleted.':'训练已删除。','Workout type updated.':'训练类型已更新。',
    'Shared for viewing. This workout has not been added to your personal log.':'此训练仅供查看，不会自动加入你的个人记录。',
    'Shared for viewing. These workouts have not been added to your personal log.':'这些训练仅供查看，不会自动加入你的个人记录。',
    'Duration not recorded':'时长未记录',' logged volume':' 训练容量','Notes: ':'备注：','Copied to clipboard.':'已复制到剪贴板。',
    'Clipboard unavailable. Please copy from the displayed recap.':'无法使用剪贴板，请从训练详情中手动复制。','Could not create the share link. Try again.':'生成分享链接失败，请重试。',
    'No exercises':'没有动作记录','Shared training progress':'分享的训练进度',' trainer sessions':' 节教练课','Unsupported share':'无法识别的分享内容',
    'This share link could not be opened. Ask the sender for a new link.':'无法打开分享链接，请让发送者重新分享。','Backup exported. Store it somewhere safe.':'备份已导出，请妥善保存。',
    'Private profile saved. Future calories will be estimated automatically.':'私密资料已保存，之后会自动估算热量。','Remove saved body weight?':'清除已保存的体重？',
    'New calorie estimates will stop until you set up your profile again. Saved workout records stay as they are.':'清除后将停止新的热量估算，直到再次设置；已保存的训练保持不变。',
    'Remove body weight':'清除体重','Saved body weight removed.':'已清除保存的体重。','Free to run locally. Your computer must be on and reachable.':'本地运行不产生 API 费用，但电脑需要开机并允许连接。',
    'Uses your provider account and its API billing.':'使用模型服务账户，按其 API 用量计费。','Settings saved.':'设置已保存。','Connecting…':'连接中…',
    'Connected to your local model service.':'已连接本地模型服务。','Could not connect. Check Ollama, the endpoint, and allowed origins.':'连接失败，请检查 Ollama、接口地址和跨域设置。',
    'Log your actual reps before generating insights.':'请先记录实际次数，再生成总结。','Add your API key in Settings to generate a summary.':'请先在设置中填写 API Key，再生成总结。',
    'Enter a valid HTTP or HTTPS endpoint in Settings.':'请在设置中填写有效的 HTTP 或 HTTPS 接口地址。',
    'API key not accepted. Check it in Settings.':'API Key 无效，请在设置中检查。','Your provider balance is insufficient.':'模型服务账户余额不足。','Endpoint or model not found. Check Settings.':'接口或模型不存在，请检查设置。',
    'Too many requests. Please try again shortly.':'请求过于频繁，请稍后再试。','The provider could not complete this request. Try again shortly.':'模型服务暂时无法完成请求，请稍后再试。',
    'The endpoint did not return a valid summary response.':'接口未返回有效的总结数据。','The provider returned an empty summary.':'模型未返回总结内容。',
    'This workout changed while the summary was generating. Generate it again.':'生成期间训练记录发生变化，请重新生成。','The summary was generated but could not be saved. Export a backup.':'总结已生成，但无法保存，请先导出备份。',
    'Workout insights are ready.':'训练总结已生成。','The request timed out. Check your connection or local model and try again.':'请求超时，请检查网络或本地模型后重试。',
    'Could not reach the model. Check the endpoint, network, and browser permissions.':'无法连接模型，请检查接口、网络及浏览器权限。',
    'Upper chest':'上胸','Lower chest':'中下胸','Quads':'股四头','Front delts':'前束','Adductors':'内收肌','Rear delts':'后束','Lower back':'下背','Traps':'斜方肌','Upper back':'背部','Hamstrings':'腘绳肌',
    'Front':'正面','Not recorded':'未记录','Calories (est.)':'热量估算','EXERCISE BREAKDOWN':'训练动作明细',
    'Logged by you. Built one session at a time.':'训练日志 · 每一步进步，都由你记录。','exercise':'个动作',
    'The image is still being prepared. Try again in a moment.':'图片还在生成，请稍后重试。','Could not share the image. Use Save image instead.':'分享失败，请先保存图片。',
    "✨ Today's picks":'✨ 一键今日推荐','↻ Shuffle':'↻ 换一批',
    'Move up: ':'上移：','Move down: ':'下移：','Moved up.':'已上移。','Moved down.':'已下移。',
    'Reorder exercise':'调整动作顺序','Tracking mode':'记录方式','By reps':'按次数','By time (s)':'按秒数 (s)',
    'Duration (s)':'时长 (s)',' duration in seconds':' 组时长（秒）','Total ':'累计 ',
    'Enter duration in seconds before marking this set complete.':'填写秒数后再标记完成。',
    'Each timed set needs a positive whole number of seconds.':'计时组的秒数应为正整数。',
    'Log at least one set before generating insights.':'请先记录实际组数，再生成总结。',
    'Add an exercise and log your sets first.':'请先添加动作并填写实际组数。',
    'Its logged weight, reps, or duration will be removed from this draft.':'该组已填写的数据将从草稿中移除。',
    'Exercise added. Enter your sets.':'动作已添加，请填写组数数据。',
    "Added today's recommended exercises. Tap Shuffle for another set.":'已一键生成今日推荐动作，不合适可点“换一批”。',
    'Swapped in a fresh set of recommended exercises.':'已为你换一批今日推荐动作。',
    "All available recommended exercises are already in today's workout.":'推荐动作都已在今天的训练列表中了。',
    "Today's workout already has plenty of exercises.":'今天的动作已经不少了，可先记录或移除不需要的动作。',
    'Your log was updated in another tab.':'记录已在另一页面更新。',
    'Write in natural English only. Review the real strength workout provided in four short sections: Workout overview, What went well, What to watch, Next session. Distinguish checked completed sets from unchecked logged sets. Do not invent exercises, feelings, progress comparisons, or measurements. Do not diagnose or prescribe a new training program. Missing data should be described as not recorded. Summarize user-provided notes in English.':'仅用自然中文，基于真实力量训练记录给出四段简洁总结：本次概览、值得保持、需要留意、下次关注。区分已勾选完成与仅填写的组数，不编造动作、感受、进步对比或测量数据，不做诊断或擅自安排新训练计划。缺失的数据说明未记录；用中文概括用户备注。'
  };
  // Apply phrases only to source-defined UI text. User notes and stored records
  // are inserted afterwards and never translated or rewritten by this function.
  const ordered=Object.keys(dictionary).sort((a,b)=>b.length-a.length);
  const escaped=s=>s.replace(/[.*+?^${}()|[\]\\]/g,'\\$&');
  const pattern=new RegExp(ordered.map(key=>escaped(key)).join('|'),'g');
  function phrases(value){
    return value.replace(pattern,(match,offset,original)=>{
      const before=original[offset-1]||'',after=original[offset+match.length]||'';
      if(/[A-Za-z0-9_-]/.test(match[0])&&/[A-Za-z0-9_-]/.test(before))return match;
      if(/[A-Za-z0-9_-]/.test(match.at(-1))&&/[A-Za-z0-9_-]/.test(after))return match;
      return dictionary[match];
    });
  }
  function translate(value){
    if(!chinese)return value;
    if(Object.hasOwn(dictionary,value))return dictionary[value];
    // Keep identifiers, classes, constraints and URLs intact. Translate only
    // visible text and reader-facing attributes, including partial HTML strings.
    const attributes=[];
    const masked=value.replace(/([a-zA-Z][\w:-]*)=(["'])([\s\S]*?)(\2|$)/g,(raw,name,quote,content,end)=>{
      attributes.push(['aria-label','placeholder','title','alt','content'].includes(name)
        ? name+'='+quote+phrases(content)+end : raw);
      return '\u0001'+(attributes.length-1)+'\u0002';
    });
    return phrases(masked).replace(/\u0001(\d+)\u0002/g,(_,i)=>attributes[Number(i)]);
  }
  window.workoutTranslate=translate;
  // Exposed to the local generation script for complete source coverage checks.
  window.workoutDictionary=dictionary;
})();
