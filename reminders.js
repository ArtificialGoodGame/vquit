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
  const time = preferences.time || (preferences.alerts?'00:00':'09:00');
  return `<h1>رسائل التوعية</h1>
  <section class="card schedule"><h2>تذكير كلّ نهار</h2>
    <p>توصلك رسالة كي يكون التطبيق محلول قدّامك، وإلّا أوّل ما تحلّو بعد الوقت اللي تختارو في نفس النهار.</p>
    <label>وقت التذكير<input type="time" id="dailyTime" value="${time}" required></label>
    <small>الإشعار ينجم يظهر على شاشة القفل.</small>
    ${canNotify() || preferences.alerts ? button(toggle,'alerts',preferences.alerts?'secondary':'primary'):'<small>الإشعارات موش متاحة. ثبّت في إعدادات المتصفّح. رسالة اليوم تلقاها ديما في الرئيسية.</small>'}
    ${preferences.alerts ? button('نجرّب إشعار توّا','previewAlert','primary'):''}
  </section>
  <details class="card"><summary>تذكير بالروزنامة والتطبيق مسكّر (اختياري)</summary>
  <div class="schedule">
    <p>اختار وقت وحمّل ملفّ الأسبوع الجاي. افتحو وزيد المواعيد لروزنامتك، بداية من غدوة.</p>
    <label>وقت التذكير<input type="time" id="reminderTime" value="${time}" required></label>
    ${button('نحمّل 7 تذكيرات','calendar','primary')}
    <small>الملفّ فيه رسائل عامّة برك. الروزنامة تنجم تتزامن مع حسابك. ثبّت في التنبيهات وفسّخ المواعيد من الروزنامة كي تحبّ توقّفها.</small>
  </div></details>
  <h2>رسائل الأسبوع</h2>${messages.map(([title,body],i)=>card((i===dailyIndex()?'اليوم · ':'')+title,body)).join('')}`;
}
document.addEventListener('change',event=>{
  const field=event.target;
  if(field.id!=='dailyTime' || !field.reportValidity()) return;
  preferences.time=field.value;
  persistPreferences();
  flash('تسجّل وقت التذكير');
  sendDaily();
});
async function toggleAlerts() {
  if(preferences.alerts) preferences.alerts=false;
  else {
    const field=document.querySelector('#dailyTime');
    if(!field.reportValidity()) return;
    preferences.time=field.value;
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
async function showWebAlert([title,body],preview) {
  const registration=await navigator.serviceWorker.getRegistration();
  if(!registration?.active || Notification.permission!=='granted') throw Error();
  await registration.showNotification(preview?'تجربة · '+title:title,{
    body,lang:'ar-TN',dir:'rtl',icon:'icon192.png',tag:preview?'vquit-preview':'vquit-daily'
  });
}
async function sendDaily(preview=false) {
  const now=new Date();
  const today=dateKey(now);
  const clock=pad(now.getHours())+':'+pad(now.getMinutes());
  if(!plan || !preferences.alerts || document.hidden || sending) return;
  if(!preview && (preferences.sent===today || clock<(preferences.time || '00:00'))) return;
  sending=true;
  try {
    await showWebAlert(messages[dailyIndex()],preview);
    if(!preview) preferences.sent=today;
  } catch {
    preferences.alerts=false;
    flash('ما نجّمناش نبعثوا الإشعار. ثبّت في إعدادات المتصفّح.');
    if(screen==='reminders') show('reminders');
  } finally {
    sending=false;
    persistPreferences();
  }
}
// Fold iCalendar lines by UTF-8 byte length without splitting Arabic characters.
function foldLine(line) {
  const encoder=new TextEncoder();
  let length=0, result='';
  for(const char of line) {
    const size=encoder.encode(char).length;
    if(length+size>75) {
      result+='\r\n ';
      length=1;
    }
    result+=char;
    length+=size;
  }
  return result;
}
function downloadCalendar() {
  const field=document.querySelector('#reminderTime');
  if(!field.reportValidity()) return;
  const time=field.value.replace(':','')+'00';
  const stamp=new Date().toISOString().replace(/[-:]/g,'').split('.')[0]+'Z';
  const lines=['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//Vquit//Awareness//AR','CALSCALE:GREGORIAN'];
  for(let i=1;i<=7;i++) {
    const date=new Date();
    date.setDate(date.getDate()+i);
    const local=dateKey(date).replaceAll('-','');
    const [title,body]=messages[(dailyIndex()+i)%messages.length];
    lines.push('BEGIN:VEVENT','UID:vquit-'+local+'@artificialgoodgame.github.io','DTSTAMP:'+stamp,
      'DTSTART:'+local+'T'+time,'DURATION:PT5M','SUMMARY:Vquit · '+title,'DESCRIPTION:'+body,
      'TRANSP:TRANSPARENT','BEGIN:VALARM','ACTION:DISPLAY','TRIGGER:PT0S','DESCRIPTION:'+body,
      'END:VALARM','END:VEVENT');
  }
  lines.push('END:VCALENDAR','');
  const file=new Blob([lines.map(foldLine).join('\r\n')],{type:'text/calendar;charset=utf-8'});
  const link=document.createElement('a');
  link.href=URL.createObjectURL(file);
  link.download='Vquit.ics';
  link.click();
  setTimeout(()=>URL.revokeObjectURL(link.href),60000);
}
