const main = document.querySelector('main');
const tools = document.querySelector('#tools');
const nav = document.querySelector('nav');
const notice = document.querySelector('#notice');
const key = 'vquit-v1';
const day = 86400000;
const slides = [
  ['كلّ نفس يفرّق','تحبّ تبطّل الفيب؟ نعاونك تعمل خطّة على قياسك، خطوة بخطوة.'],
  ['شنوّة في البخار؟','بخار الفيب ينجم فيه مواد تضرّ رئتيك. كي تبطّل، تنقّص من تعرّضك ليها.'],
  ['الرغبة تجي وتعدّي','النيكوتين ينجم يخلّيك تتعلّق بالفيب. وقت تجيك الرغبة، جرّب اشرب شوية ماء وبدّل الجوّ.'],
  ['إنت تختار البداية','تنجم تبطّل توّا وإلّا تختار نهار يناسبك. نبدأو باللي يهمّك إنت.']
];
const questions = [
  ['علاش تحبّ تبطّل؟',['على خاطر صحّتي','باش نوفّر فلوس','باش نرجّع التحكّم في حياتي','على خاطر الناس اللي نحبّهم']],
  ['وقتاش تستعمل الفيب أوّل مرّة في نهارك؟',['أوّل ما نفيق','بعد الفطور','بعد ساعات','موش كلّ يوم']],
  ['شنوّة أكثر حاجة تخلّيك تشتهي الفيب؟',['الستراس','القعدة مع صحابي','الملل','القهوة وإلّا بعد الماكلة']]
];
const tips = [
  'حطّ ساقيك على الأرض، رخّي كتافك وخوذ شهيق وزفير بالراحة. عاود على راحتك.',
  'حضّر جملة بسيطة تقولها كي يعرضوا عليك الفيب، كيما «يعيشك، أنا بطّلت». اقعد شوية مع صاحب يساندك.',
  'بدّل البلاصة، اخرج اعمل دورة صغيرة وإلّا اشغل يديك بحاجة تحبّها.',
  'بدّل روتينك. بعد الماكلة اغسل سنّيك، وجرّب تشرب قهوتك في بلاصة أخرى.'
];
const paths = {
  bell:'M5 10a7 7 0 0 1 14 0v4l2 4H3l2-4ZM10 21h4',
  moon:'M21 14A9 9 0 0 1 10 3 9 9 0 1 0 21 14Z',
  sun:'M17 12a5 5 0 1 1-10 0 5 5 0 1 1 10 0M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1 1m12 12 1 1M5 19l1-1M18 6l1-1',
  left:'M20 12H4m7-7-7 7 7 7', right:'M4 12h16m-7-7 7 7-7 7',
  home:'M3 10 12 3l9 7v11h-6v-7H9v7H3Z',
  book:'M12 6Q7 3 2 5v14q5-2 10 1 5-3 10-1V5q-5-2-10 1v14',
  help:'M12 21C-9 7 8-2 12 7 16-2 33 7 12 21Z',
  settings:'M3 7h6m4 0h8M3 17h11m4 0h3M9 5h4v4H9Zm5 10h4v4h-4Z'
};
const icon = name => '<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="'+paths[name]+'"/></svg>';
const button = (label,action,style='') => `<button type="button" class="${style}" data-action="${action}">${label}</button>`;
const card = (title,body) => `<article class="card"><h2>${title}</h2><p>${body}</p></article>`;
const pad = n => String(n).padStart(2,'0');
function dateKey(time) {
  const d = new Date(time);
  return [d.getFullYear(),pad(d.getMonth()+1),pad(d.getDate())].join('-');
}
let plan;
try { plan = JSON.parse(localStorage.getItem(key)); } catch { plan = null; }
let answers = [...(plan?.answers || [])];
let screen, step, messageTimer;
function flash(text) {
  notice.textContent = text;
  clearTimeout(messageTimer);
  messageTimer = setTimeout(() => notice.textContent='',3500);
}
function save(next) {
  try {
    if (next) localStorage.setItem(key, JSON.stringify(next));
    else localStorage.removeItem(key);
    plan = next;
    return true;
  } catch {
    flash('ما نجّمنّاش نسجّلوا. ثبّت في مساحة التخزين وإعدادات المتصفّح.');
    return false;
  }
}
function intro(i) {
  tools.innerHTML = button('تخطّى','question:0');
  return `<section class="hero"><div class="copy">
    <div class="dots">${slides.map((_,n)=>`<button aria-label="الصورة ${n+1}" class="${i===n?'current':''}" data-action="intro:${n}"></button>`).join('')}</div>
    <h1>${slides[i][0]}</h1><p>${slides[i][1]}</p>
    <div class="actions">${button((i===3?'نعمل خطّتي':'التالي')+icon('left'),i===3?'question:0':'intro:'+(i+1),'primary')}
    ${i?button('السابق','intro:'+(i-1)):''}</div></div>
    <img src="scene${i}.webp" draggable="false" alt=""></section>`;
}
function question(i) {
  tools.innerHTML = button(icon('right')+'رجوع',i?'question:'+(i-1):plan?'settings':'intro:3');
  return `<progress value="${i+1}" max="4"></progress><small>خطّتي · ${i+1} من 4</small>
    <h1>${questions[i][0]}</h1>
    ${questions[i][1].map((label,n)=>`<button class="choice" aria-pressed="${answers[i]===n}" data-action="answer:${n}">${label}</button>`).join('')}
    <small>إجاباتك تقعد على جهازك برك.</small>`;
}
function planForm() {
  tools.innerHTML = button(icon('right')+'رجوع','question:2');
  const future = plan?.start > Date.now();
  const started = plan && !future;
  return `<progress value="4" max="4"></progress><h1>خطّتي باش نبطّل</h1>
  <form><fieldset><legend>وقتاش تحبّ تبطّل؟</legend>
  ${started?`<label><input type="radio" name="when" value="keep" checked> نخلّي بدايتي (${dateKey(plan.start)})</label>`:''}
  <label><input type="radio" name="when" value="now" ${!plan?'checked':''}> توّا</label>
  <label><input type="radio" name="when" value="later" ${future?'checked':''}> نختار نهار</label>
  <input type="date" name="date" aria-label="نهار التبطيل" min="${dateKey(Date.now())}" value="${future?dateKey(plan.start):''}" ${future?'required':'hidden disabled'}>
  ${started?'<small>كان تبدّل البداية، العدّادات والمتابعة يرجعوا للصفر.</small>':''}</fieldset>
  <label>قدّاش تصرف على الفيب في الأسبوع بالدينار؟
  <input name="cost" type="number" inputmode="decimal" min="0" max="100000" step="0.001" placeholder="اختياري" value="${plan?.cost??''}"></label>
  <label>هدفي بالأيّام<input name="goal" type="number" min="1" max="3650" required value="${plan?.goal||7}"></label>
  <button class="primary">نسجّل خطّتي</button></form>`;
}
main.onchange = e => {
  if (e.target.name==='when') {
    const field = e.target.form.elements.date;
    field.required = e.target.value==='later';
    field.hidden = field.disabled = !field.required;
  }
};
main.onsubmit = e => {
  e.preventDefault();
  const values = new FormData(e.target);
  const now = Date.now();
  const keep = values.get('when')==='keep';
  const start = values.get('when')==='later' ? Math.max(now,new Date(values.get('date')+'T00:00').getTime()) : now;
  const base = keep ? plan : {start,last:start,streak:start,freezes:[],checks:{}};
  if (save({...base,answers:[...answers],goal:Number(values.get('goal')),cost:values.get('cost')===''?null:Number(values.get('cost'))})) show('home');
};
function remaining(now) {
  return plan.freezes.filter(t=>t>now-30*day);
}
function dashboard() {
  const now = Date.now();
  const future = plan.start>now;
  const check = plan.checks[dateKey(now)];
  const days = Math.max(0,Math.floor((now-plan.streak)/day));
  const wake = ['حضّر كاس ماء بحذاك قبل ما ترقد.','بعد الفطور، جرّب تخرج تتمشّى شوية.','حضّر حاجة تشغل بيها يديك في وقت الراحة.','لاحظ في أنهي نهارات تجيك الرغبة أكثر.'];
  return `<h1>${future?'نحضّر لبدايتي':'نهار بنهار'}</h1>
    <section class="timer">${future?'باقي على نهار التبطيل':'وقتي من غير فيب'}
    <div class="clock">${['نهار','ساعة','دقيقة','ثانية'].map(unit=>'<div><b></b>'+unit+'</div>').join('')}</div>
    ${future?dateKey(plan.start):questions[0][1][plan.answers[0]]}</section>
    <div class="grid"><div class="card">وفّرت تقريبًا<strong id="money"></strong>${plan.cost===null?button('نزيد المصروف','edit'):''}</div>
    <div class="card">سلسلة التقدّم<strong>${days} / ${plan.goal} يوم</strong>
    <progress value="${Math.min(days,plan.goal)}" max="${plan.goal}"></progress>
    <small>${days>=plan.goal?'وصلت لهدفك! · ':''}باقي ${2-remaining(now).length} فرص حماية</small></div></div>
    ${button('شهِيت الفيب، عاونّي','tips:'+plan.answers[2],'primary')}
    ${dailyCard()}
    ${future?'':`<section class="card stackless"><h2>كيفاش نهارك؟</h2><p>${check?feedback[check]:'سجّل كيفاش عديت نهارك لحدّ توّا.'}</p>
    <div class="actions">${button(check?'نبدّل إجابتي':'نسجّل نهاري','check','secondary')}${button('استعملت الفيب','slip')}</div></section>`}
    ${card('نصيحة ليك',wake[plan.answers[1]])}
    <small>التوفير تقدير حسب مصروفك في الأسبوع ووقتك من غير فيب من آخر مرّة.</small>`;
}
let homeDate, countingDown;
function tick() {
  if(screen!=='home') return;
  const now = Date.now();
  if (homeDate!==dateKey(now) || countingDown!==(plan.start>now)) return show('home');
  const elapsed = countingDown?plan.start-now:Math.max(0,now-plan.last);
  const seconds = Math.floor(elapsed/1000);
  const values = [Math.floor(seconds/86400),Math.floor(seconds/3600)%24,Math.floor(seconds/60)%60,seconds%60];
  main.querySelectorAll('.clock b').forEach((node,i)=>node.textContent=pad(values[i]));
  document.querySelector('#money').textContent = plan.cost===null?'—':((countingDown?0:elapsed)*plan.cost/(7*day)).toFixed(3)+' د.ت';
}
const feedback = {good:'يعطيك الصحّة، كمّل على ريتمك.',hard:'حتى كان صعيبة، كلّ محاولة تحسب. جرّب نصيحة تعاونك.',slip:'صارت، وتنجم تكمّل. شوف شنوة حرّك الرغبة وحضّر روحك للمرّة الجاية.'};
function checkin() {
  return '<h1>كيفاش تحسّ اليوم؟</h1>'+button('لاباس، الأمور ماشية','good','choice')+
    button('الرغبة قويّة اليوم','hard','choice')+button('استعملت الفيب','slip','choice');
}
function slip() {
  const left = 2-remaining(Date.now()).length;
  return `<h1>نعاودو نكمّلو</h1><p>نسجّلوا استعمال توّا؟ عدّاد الوقت من غير فيب وتقدير التوفير يرجعوا للصفر.</p>
    ${card('حماية السلسلة',left?'السلسلة متاعك تتواصل. باش تستعمل فرصة من '+left+' باقية.':'استعملت الزوز فرص. سلسلة جديدة تبدأ توّا.')}
    <small>عندك زوز فرص في كلّ فترة متحرّكة متاع 30 يوم. الحماية تخصّ سلسلة التقدّم برك.</small>
    ${button('إي، نسجّل','confirmSlip','primary')}${button('نرجع','home')}`;
}
function record(kind) {
  const now = Date.now();
  if(now<plan.start) return show('home');
  const next = {...plan,lastCheck:now,checks:{...plan.checks,[dateKey(now)]:kind}};
  if(plan.lastCheck && dateKey(plan.lastCheck)!==dateKey(now)) next.previousCheck=plan.lastCheck;
  if(kind==='slip') {
    next.last = now;
    next.freezes = remaining(now);
    if(next.freezes.length<2) next.freezes.push(now);
    else next.streak = now;
  }
  if(save(next)) show('home');
}
function cravings(i) {
  return `<h1>شنوّة حرّك الرغبة؟</h1><div class="card tint"><h2>${questions[2][1][i]}</h2><p>${tips[i]}</p></div>
  ${questions[2][1].map((label,n)=>`<button class="choice" aria-pressed="${i===n}" data-action="tips:${n}">${label}</button>`).join('')}
  ${button('نرجع لخطّتي','home','primary')}`;
}
function learn() {
  return '<h1>نفهم أكثر</h1>'+card('علاش صعيب نبطّل؟','برشة أنواع فيب فيها نيكوتين. كي يتعوّد عليه بدنك، تنجم تحسّ برغبة قويّة وقت تبطّل.')+
    card('شنوّة ينجم يصير كي نبطّل؟','تنجم تقلق وإلّا تلقى صعوبة في التركيز والنوم. كان الأعراض تعبتك، احكي مع مختصّ.')+
    card('نحضّر روحي','نحّي الفيب ولوازمو من قدّامك. احكي مع شخص تثق فيه وقلّو كيفاش ينجم يعاونك.')+
    button('نصائح وقت الرغبة','tips:'+plan.answers[2],'secondary')+
    button(icon('bell')+'رسائل التوعية','reminders','secondary')+
    '<a href="https://www.fda.gov/consumers/consumer-updates/it-really-fda-approved" target="_blank" rel="noreferrer">FDA ↗</a>'+
    '<small>المصادر العلمية على الإنترنت</small><a href="https://smokefree.gov/quit-vaping-resources" target="_blank" rel="noreferrer">Smokefree.gov ↗</a><a href="https://www.cdc.gov/tobacco/e-cigarettes/health-effects.html" target="_blank" rel="noreferrer">CDC ↗</a>';
}
function help() {
  return `<h1>شكون يعاونني في صفاقس؟</h1><p>عيّط واسأل على عيادة الإقلاع عن التدخين، وإذا ينجموا يعاونوك باش تبطّل الفيب. ثبّت في المواعيد قبل ما تمشي.</p>
    <a href="tel:+21674244511">الهادي شاكر · قسم الصدرية <bdi dir="ltr">74 244 511</bdi></a>
    <a href="tel:+21674236798">مركز الصحّة الأساسية محمد علي <bdi dir="ltr">74 236 798</bdi></a>
    <small>الأرقام من دليل قديم وتنجم تكون تبدّلت. التطبيق للتوعية، وإذا تستحقّ نصيحة طبّية احكي مع مختصّ.</small>
    <a href="https://www.isst.nat.tn/uploads/FCK_files/Liste%20des%20consultations%20de%20sevrage%20tabagique%282%29.pdf#page=4" target="_blank" rel="noreferrer">دليل العيادات على الإنترنت ↗</a>`;
}
function settings() {
  return '<h1>خطّتي</h1>'+card('علاش نبطّل؟',questions[0][1][plan.answers[0]])+
    button(icon('bell')+'رسائل التوعية والتذكير','reminders','secondary')+
    card('نهار البداية',dateKey(plan.start))+button('نعدّل الهدف والمصروف والتاريخ','edit','primary')+
    button('نبدّل إجاباتي','question:0','secondary')+
    '<p>معلوماتك تتسجّل كان في المتصفّح هذا. كان تفسخ بيانات الموقع، تتمسح خطّتك.</p>'+button('نفسخ بياناتي','reset','danger');
}
const pages = {intro,question,edit:planForm,home:dashboard,check:checkin,slip,tips:cravings,learn,help,settings,reminders,
  reset:()=>'<h1>نفسخوا كلّ شي؟</h1><p>الخطّة والتقدّم وإجاباتك باش يتمسحوا من الجهاز هذا.</p>'+button('نخلّي بياناتي','settings','primary')+button('إي، نفسخ الكلّ','erase','danger')};
function show(name,i=0) {
  screen=name;
  step=i;
  tools.innerHTML = ['tips','check','slip','reset','reminders'].includes(name)?button('رجوع',name==='reset'?'settings':'home'):'';
  const tabs = {home:'الرئيسية',book:'نتعلّم',help:'مساعدة',settings:'خطّتي'};
  nav.hidden = !['home','learn','help','settings'].includes(name);
  nav.innerHTML = Object.entries(tabs).map(([id,label])=>{
    const target = id==='book'?'learn':id;
    return button(icon(id)+label,target,target===name?'active':'');
  }).join('');
  homeDate=dateKey(Date.now());
  countingDown=plan?.start>Date.now();
  main.className = name==='intro'?'':'stack';
  main.innerHTML = pages[name](i);
  tick();
  main.focus({preventScroll:true});
  window.scrollTo(0,0);
}
document.addEventListener('click',e=>{
  const action = e.target.closest('[data-action]')?.dataset.action;
  if (!action) return;
  const [name,value] = action.split(':');
  if(name==='answer') {
    answers[step]=Number(value);
    return step===2?show('edit'):show('question',step+1);
  }
  if(name==='erase') {
    if(save(null)) { answers=[]; resetPreferences(); show('intro'); }
    return;
  }
  if(name==='confirmSlip') return record('slip');
  if(name==='alerts') return toggleAlerts();
  if(name==='good'||name==='hard') return record(name);
  if(name==='settings') answers=[...plan.answers];
  show(name,Number(value||0));
});
let touch;
main.addEventListener('touchstart',e=>touch=e.touches[0],{passive:true});
main.addEventListener('touchend',e=>{
  if(screen!=='intro'||!touch) return;
  const dx=e.changedTouches[0].clientX-touch.clientX;
  const dy=e.changedTouches[0].clientY-touch.clientY;
  if(Math.abs(dx)>Math.max(45,Math.abs(dy))) show('intro',Math.min(3,Math.max(0,step+Math.sign(dx))));
});
setupPreferences();
show(plan?'home':'intro');
setInterval(tick,1000);
if ('serviceWorker' in navigator && location.protocol!=='file:') {
  navigator.serviceWorker.register('./sw.js').catch(()=>flash('ما كمّلش التحميل للاستعمال بلا إنترنت. عاود حلّ التطبيق بالإنترنت.'));
}
