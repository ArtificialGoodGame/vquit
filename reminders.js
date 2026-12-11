// Topics from the PFE knowledge section, ordered by aggregate uncertainty.
// Each topic pairs an awareness message with a practical next step.
const messages = [
  ['ترخيص البيع موش ضمان أمان','في أمريكا، ترخيص الـFDA لبيع نوع من الفيب ما يعنيش إنّو آمن. كان عندك سؤال على التبطيل، اسأل مختصّ.'],
  ['ردّ بالك من السائل','سائل الفيب بالنيكوتين ينجم يسمّم الصغار كان يبلعوه. خلّيه مسكّر وبعيد على متناولهم.'],
  ['النكهة موش دليل أمان','فمّا نكهات تنجم تاكلها، أمّا استنشاقها ينجم يضرّ رئتيك. جرّب علكة بلا سكّر كي توحشك النكهة.'],
  ['اللي بحذاك يتنفّس زادة','الرذاذ متاع الفيب ينجم يوصل للناس اللي بحذاك. خلّي الدار والكرهبـة بلا فيب.'],
  ['النيكوتين يعمل تعلّق','أغلب أنواع الفيب فيها نيكوتين. كي تجيك الرغبة، خذ وقتك واشرب شوية ماء.'],
  ['موش بخار ماء برك','رذاذ الفيب ينجم يحتوي على جزيئات صغيرة تدخل للرئة. خذ شوية وقت في الهواء الطلق بعيد على الفيب.'],
  ['نهار جديد، فرصة جديدة','حتى كان البارح كان صعيب، تنجم تكمّل اليوم. تفكّر علاش قرّرت تبطّل واختار خطوة صغيرة.']
];
const themeButton = document.querySelector('#theme');
const systemDark = matchMedia('(prefers-color-scheme: dark)');
let preferences = {};
let sending = false;
function persistPreferences() {
  try { localStorage.setItem('vquit-preferences',JSON.stringify(preferences)); }
  catch { flash('التغيير هذا مؤقّت خاطر التخزين موش متاح.'); }
}
function applyTheme() {
  const dark = preferences.dark ?? systemDark.matches;
  document.documentElement.dataset.theme = dark?'dark':'light';
  themeButton.innerHTML = icon(dark?'sun':'moon');
  themeButton.title = dark?'نفعّل الوضع الفاتح':'نفعّل الوضع الليلي';
  themeButton.setAttribute('aria-label',themeButton.title);
  document.querySelector('meta[name=theme-color]').content = dark?'#10221f':'#fcf9f2';
}
function resetPreferences() {
  preferences = {};
  try { localStorage.removeItem('vquit-preferences'); } catch {}
  applyTheme();
}
function setupPreferences() {
  try { preferences = JSON.parse(localStorage.getItem('vquit-preferences')) || {}; } catch {}
  applyTheme();
  themeButton.onclick = () => {
    preferences.dark = document.documentElement.dataset.theme !== 'dark';
    persistPreferences();
    applyTheme();
  };
  systemDark.addEventListener('change',applyTheme);
  document.addEventListener('visibilitychange',()=>sendDaily());
  window.addEventListener('pageshow',()=>sendDaily());
  setInterval(()=>sendDaily(),15000);
  navigator.serviceWorker?.ready.then(()=>sendDaily());
}
function dailyIndex() {
  const today = Date.parse(dateKey(Date.now()));
  const first = Date.parse(preferences.firstDay || dateKey(Date.now()));
  return Math.abs(Math.round((today-first)/day)) % messages.length;
}
function dailyCard() {
  if(!preferences.firstDay) {
    preferences.firstDay = dateKey(Date.now());
    persistPreferences();
  }
  const [title,body]=messages[dailyIndex()];
  return `<article class="card tint reminder"><h2>${icon('bell')}رسالة اليوم</h2>
    <strong>${title}</strong><p>${body}</p>${button('الرسائل والتذكير','reminders')}</article>`;
}
function canNotify() {
  return 'Notification' in window && 'serviceWorker' in navigator && 'ServiceWorkerRegistration' in window &&
    'showNotification' in ServiceWorkerRegistration.prototype && Notification.permission!=='denied';
}
function reminders() {
  const toggle = preferences.alerts ? 'نوقّف الإشعارات' : 'نفعّل الإشعارات';
  return `<h1>رسائل التوعية</h1>
  <section class="card schedule"><h2>تذكير على ريتمك</h2>
    <p>كي يكون التطبيق محلول قدّامك، تنجم توصلك حتى لثلاثة إشعارات في النهار، الصباح وبعد الظهر والعشيّة. نختاروا التوقيت حسب عاداتك ومتابعة البارح، وبين كلّ إشعار والآخر ثلاث ساعات على الأقلّ.</p>
    <small>الإشعار ينجم يظهر على شاشة القفل.</small>
    ${canNotify() || preferences.alerts ? button(toggle,'alerts',preferences.alerts?'secondary':'primary'):'<small>الإشعارات موش متاحة. تلقى رسالة اليوم ديما في الرئيسية.</small>'}
  </section>
  <h2>رسائل الأسبوع</h2>${messages.map(([title,body],i)=>card((i===dailyIndex()?'اليوم · ':'')+title,body)).join('')}`;
}
async function toggleAlerts() {
  if(preferences.alerts) preferences.alerts=false;
  else {
    try {
      if(!canNotify() || await Notification.requestPermission()!=='granted') {
        show('reminders');
        return flash('ما تفعّلوش الإشعارات. تلقى رسالة اليوم في الرئيسية.');
      }
      preferences.alerts=true;
    } catch { return flash('الإشعارات موش متاحة في المتصفّح هذا.'); }
  }
  persistPreferences();
  show('reminders');
  if(preferences.alerts) sendDaily();
}
// Local wall-clock minutes. Use the prior day's routine only when available.
function reminderMinute(now, currentPlan) {
  const yesterday = new Date(now);
  yesterday.setDate(yesterday.getDate()-1);
  const last = new Date(dateKey(currentPlan.lastCheck)===dateKey(now) ? currentPlan.previousCheck : currentPlan.lastCheck);
  if (Number.isFinite(last.getTime()) && dateKey(last) === dateKey(yesterday)) {
    return Math.max(480, Math.min(1200, last.getHours()*60 + last.getMinutes()-30));
  }
  // First vape at waking, after breakfast, later in the day, or occasionally.
  return [480, 540, 720, 1080][currentPlan.answers[1]] ?? 720;
}
function reminderSlot(now,currentPlan,sent) {
  const minutes = now.getHours()*60 + now.getMinutes();
  const today = dateKey(now);
  // Older versions saved only a date. Resume the new schedule the next day.
  if(minutes<480 || minutes>=1260 || sent===today) return -1;
  const anchor=reminderMinute(now,currentPlan);
  const schedule=[540,840,1140];
  const nearest=anchor<690 ? 0 : anchor<990 ? 1 : 2;
  schedule[nearest]=Math.max(schedule[nearest]-60,Math.min(schedule[nearest]+60,anchor));
  // Only the most recent slot is eligible, even after a long absence.
  let slot=2;
  while(slot>=0 && minutes<schedule[slot]) slot--;
  if(sent?.date===today && slot<=sent.slot) return -1;
  if(sent?.time && now.getTime()-sent.time<3*3600000) return -1;
  return slot;
}
function reminderMessage(slot) {
  const index=dailyIndex();
  if(slot===1) return ['وقت الرغبة، جرّب هالحاجة',tips[plan.answers[2]]];
  return messages[(index+(slot===2?3:0))%messages.length];
}
async function showWebAlert([title,body]) {
  const registration=await navigator.serviceWorker.getRegistration();
  if(!registration?.active || Notification.permission!=='granted') throw Error();
  await registration.showNotification(title,{body,lang:'ar-TN',dir:'rtl',icon:'icon192.png',tag:'vquit-daily'});
}
async function sendDaily() {
  const now=new Date();
  if(!plan || !preferences.alerts || document.hidden || sending) return;
  const slot=reminderSlot(now,plan,preferences.sent);
  if(slot<0) return;
  sending=true;
  try {
    await showWebAlert(reminderMessage(slot));
    preferences.sent={date:dateKey(now),slot,time:now.getTime()};
  } catch {
    preferences.alerts=false;
    flash('ما نجّمناش نبعثوا الإشعار. ثبّت في إعدادات المتصفّح.');
    if(screen==='reminders') show('reminders');
  } finally {
    sending=false;
    persistPreferences();
  }
}

