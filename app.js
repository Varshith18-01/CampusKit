'use strict';
const $=id=>document.getElementById(id),key='campuskit-v2',days=['Monday','Tuesday','Wednesday','Thursday','Friday','Saturday','Sunday'];
const empty=()=>({items:[],classes:[],minutes:0,theme:'light',subjects:[]});
let state=empty();
function valid(s) {
  return Boolean(s &&
    Array.isArray(s.items) && s.items.every(x => x && typeof x.title === 'string' &&
      typeof x.kind === 'string' && typeof x.date === 'string' && typeof x.done === 'boolean') &&
    Array.isArray(s.classes) && s.classes.every(x => x && typeof x.title === 'string' &&
      days.includes(x.day) && typeof x.time === 'string' && typeof x.end === 'string' &&
      typeof x.room === 'string') &&
    Number.isFinite(s.minutes) && s.minutes >= 0 && ['light', 'dark'].includes(s.theme) &&
    (s.subjects === undefined || (Array.isArray(s.subjects) && s.subjects.every(CampusMath.validSubject))));
}
try{const saved=JSON.parse(localStorage.getItem(key));if(valid(saved))state={...saved,subjects:saved.subjects||[]};else if(!saved){for(const [k,kind] of [['campus-exams','Exam'],['campus-tasks','Placement']]){const old=JSON.parse(localStorage.getItem(k)||'[]');if(Array.isArray(old))old.filter(x=>typeof x==='string').forEach(x=>{const m=kind==='Exam'?x.match(/^(\d{4}-\d{2}-\d{2}) — (.*)$/):null;state.items.push({title:m?m[2]:x,date:m?m[1]:'',kind,done:false})})}}}catch{}
function save() {
  const warning = $('saveWarning');
  try {
    localStorage.setItem(key, JSON.stringify(state));
    $('storageStatus').textContent = 'Changes saved on this device.';
    warning.hidden = true;
  } catch {
    $('storageStatus').textContent = 'Storage unavailable. Export a backup.';
    warning.hidden = false;
    warning.textContent = 'Changes are only in this tab. Export a backup in Settings before closing it.';
  }
  render();
}
function el(tag,txt,cls){const n=document.createElement(tag);if(txt!==undefined)n.textContent=txt;if(cls)n.className=cls;return n}
function blank(node,msg){node.append(el('p',msg,'muted'))}
function row(node,title,detail,remove,toggle,done){const r=el('div',undefined,'entry'),d=el('div');if(toggle){const c=el('input');c.type='checkbox';c.checked=done;c.setAttribute('aria-label','Complete '+title);c.onchange=toggle;r.append(c)}d.append(el('strong',title,done?'done':''),el('small',detail));r.append(d);if(remove){const b=el('button','Remove','secondary');b.onclick=remove;r.append(b)}node.append(r)}
function render(){document.documentElement.dataset.theme=state.theme;$('examCount').textContent=state.items.filter(x=>x.kind==='Exam'&&!x.done&&(!x.date||x.date>=CampusMath.localDate())).length;$('taskCount').textContent=state.items.filter(x=>!x.done).length;$('focusCount').textContent=state.minutes;const u=$('upcoming'),l=$('items'),w=$('week');u.replaceChildren();l.replaceChildren();w.replaceChildren();const sorted=state.items.map((x,i)=>({x,i})).sort((a,b)=>(a.x.date||'9999').localeCompare(b.x.date||'9999'));const open=sorted.filter(a=>!a.x.done).slice(0,5);if(!open.length)blank(u,'Nothing planned yet. Add your first task or exam.');open.forEach(({x})=>row(u,x.title,x.kind+' · '+(x.date||'No due date')));const f=$('filter').value;const visible=sorted.filter(({x})=>f==='All'||(f==='Open'?!x.done:x.done));if(!visible.length)blank(l,'No tasks in this view.');visible.forEach(({x,i})=>row(l,x.title,x.kind+' · '+(x.date||'No due date'),()=>{state.items.splice(i,1);save()},()=>{x.done=!x.done;save()},x.done));for(const day of days){const p=el('div',undefined,'panel');p.append(el('h2',day));const classes=state.classes.map((x,i)=>({x,i})).filter(a=>a.x.day===day).sort((a,b)=>a.x.time.localeCompare(b.x.time));if(!classes.length)blank(p,'No classes scheduled.');classes.forEach(({x,i})=>row(p,x.title,x.time+'–'+x.end+(x.room?' · '+x.room:''),()=>{state.classes.splice(i,1);save()}));w.append(p)}renderSubjects()}
function route() {
  const pages = document.querySelectorAll('.page');
  const hash = location.hash.slice(1);
  const id = Array.from(pages).some(p => p.id === hash) ? hash : 'overview';
  pages.forEach(p => { p.hidden = p.id !== id; });
  document.querySelectorAll('nav a').forEach(a => {
    if (a.hash === '#' + id) a.setAttribute('aria-current', 'page');
    else a.removeAttribute('aria-current');
  });
}
window.addEventListener('hashchange',route);$('today').textContent=new Intl.DateTimeFormat(undefined,{dateStyle:'full'}).format(new Date());$('theme').onclick=()=>{state.theme=state.theme==='light'?'dark':'light';save()};$('filter').onchange=render;
function form(id,fn){$(id).onsubmit=e=>{e.preventDefault();fn(Object.fromEntries(new FormData(e.target)),e.target)}}
form('itemForm',(v,f)=>{if(!v.title.trim())return;state.items.push({...v,title:v.title.trim(),done:false});f.reset();save()});
form('classForm',(v,f)=>{if(!v.title.trim())return;if(v.end<=v.time){alert('End time must be after start time.');return}if(state.classes.some(x=>CampusMath.overlaps(x,v))){alert('This class overlaps another scheduled class.');return}state.classes.push({...v,title:v.title.trim()});f.reset();save()});
const parse=s=>s.split(',').map(x=>x.trim()===''?NaN:Number(x));
form('gradeForm',v=>{const result=CampusMath.weightedGpa(parse(v.points),parse(v.credits));$('gout').textContent=result===null?'Enter matching grade points (0–10) and positive credits.':'Weighted GPA: '+result.toFixed(2)});
function readCounts(values) {
  const s = {att: Number(values.att), total: Number(values.total), target: Number(values.target)};
  if (values.remaining !== '') s.remaining = Number(values.remaining);
  return s;
}

function classCount(n) {
  return n + (n === 1 ? ' class' : ' classes');
}

// Don't display a rounded-up target when the exact fraction still falls short.
function percent(value, target) {
  const rounded = value.toFixed(2);
  return value < target && Number(rounded) >= target ? '<' + target + '%' : rounded + '%';
}

function forecast(s) {
  const current = CampusMath.attendance(s.att, s.total, s.target);
  const now = current ? percent(current.percent, s.target) : 'No classes yet';
  const result = {now, below: Boolean(current && !current.meetsTarget)};
  if (s.remaining === undefined) {
    if (!current) return {...result, headline: 'Record your first class', detail: ''};
    const headline = current.meetsTarget
      ? (current.safeAbsences ? 'You can miss ' + classCount(current.safeAbsences) + ' in a row.' : 'Attend the next class to stay on target.')
      : 'Attend ' + current.required + ' consecutive ' + (current.required === 1 ? 'class.' : 'classes.');
    return {...result, headline, detail: 'Rolling target of ' + s.target + '%.'};
  }
  const term = CampusMath.termAttendance(s.att, s.total, s.target, s.remaining);
  if (!term) return {...result, headline: 'No classes scheduled', detail: 'Enter classes held or classes left.'};
  if (!s.remaining) {
    return {...result, headline: term.reachable ? 'Target met' : 'Below target', detail: 'No classes left.'};
  }
  const best = percent(term.bestPercent, s.target);
  if (!term.reachable) {
    return {...result, headline: 'Target out of reach',
      detail: 'Attending all ' + classCount(s.remaining) + ' left would bring you to ' + best + '.'};
  }
  if (!term.needed) {
    return {...result, headline: 'Target secured',
      detail: 'You will finish at or above ' + s.target + '% even if you miss the remaining ' + classCount(s.remaining) + '.'};
  }
  const margin = s.remaining - term.needed;
  return {...result, headline: 'Attend ' + term.needed + ' of ' + s.remaining,
    detail: (margin ? 'You can miss ' + classCount(margin) + ' by term end.' : 'Every remaining class counts.') +
      ' The highest possible result is ' + best + '.'};
}

function meter(s) {
  const track = el('div', undefined, 'meter');
  track.setAttribute('aria-hidden', 'true');
  const fill = el('span'), goal = el('i');
  fill.style.width = (s.total ? s.att * 100 / s.total : 0) + '%';
  goal.style.left = s.target + '%';
  track.append(fill, goal);
  return track;
}

function countError(s) {
  if (s.att > s.total) return 'Attended cannot exceed classes held.';
  if (s.total + (s.remaining ?? 0) > 1000000) return 'Classes held and left together cannot exceed 1,000,000.';
  return '';
}

function preview() {
  const box = $('projection'), f = $('previewForm');
  const s = readCounts(Object.fromEntries(new FormData(f)));
  const error = f.matches(':invalid') ? 'Enter whole class counts and a target from 1 to 99%.' : countError(s);
  box.replaceChildren(el('span', 'Semester goal', 'eyebrow'));
  if (error) {
    box.append(el('p', error));
    return null;
  }
  const plan = forecast(s);
  const legend = el('div', undefined, 'section-heading');
  legend.append(el('span', s.total ? 'Now ' + plan.now : plan.now), el('span', 'Target ' + s.target + '%'));
  box.append(el('strong', plan.headline), el('p', plan.detail), meter(s), legend);
  return s;
}

$('previewForm').oninput = preview;
form('previewForm', () => {
  const counts = preview();
  if (!counts) return;
  location.hash = 'grades';
  route();
  startSubjectForm(counts);
  $('subjectStatus').textContent = 'Name the subject to save these counts.';
});
preview();

$('attForm').oninput = () => { $('aout').textContent = ''; };
form('attForm', values => {
  const s = readCounts(values);
  const error = countError(s);
  if (error) {
    $('aout').textContent = error;
    return;
  }
  const plan = forecast(s);
  $('aout').textContent = [plan.now, plan.headline, plan.detail].filter(Boolean).join(' · ');
});

// Keep only the most recent mark per subject in memory. Neither backups nor
// browser storage include undo history or a second copy of student records.
const previousMark = new WeakMap();
let editing = null;

function startSubjectForm(s = {}, edit = false) {
  const f = $('subjectForm');
  f.reset();
  editing = edit ? s : null;
  $('submitSubject').textContent = edit ? 'Save changes' : 'Add subject';
  $('cancelEdit').hidden = !edit;
  $('subjectStatus').textContent = '';
  for (const key of ['title', 'att', 'total', 'remaining', 'target']) {
    if (s[key] !== undefined) f.elements.namedItem(key).value = s[key];
  }
  if (edit || s.att !== undefined) {
    f.scrollIntoView({block: 'nearest'});
    f.elements.namedItem('title').focus();
  }
}

$('cancelEdit').onclick = () => {
  const index = state.subjects.indexOf(editing);
  startSubjectForm();
  renderSubjects();
  focusAction(index, 'edit');
};

function focusAction(index, action) {
  const card = $('subjects').children[index];
  const button = card?.querySelector('[data-action="' + action + '"]:enabled');
  (button || card?.querySelector('button:enabled') || $('submitSubject')).focus();
}

function mark(s, index, action) {
  const undo = action === 'undo';
  const next = undo ? previousMark.get(s) : CampusMath.logClass(s, action === 'present');
  if (!next) return;
  previousMark.delete(s);
  if (!undo) previousMark.set(next, s);
  state.subjects[index] = next;
  const plan = forecast(next);
  $('subjectStatus').textContent = s.title + (undo ? ' mark undone. ' : ' marked ' + action + '. ') +
    plan.now + ' · ' + plan.headline;
  save();
  focusAction(index, undo ? 'present' : action);
}

function renderSubjects() {
  const container = $('subjects'), list = $('attendanceList');
  const hasSubjects = state.subjects.length > 0;
  $('preview').hidden = hasSubjects;
  $('attendancePanel').hidden = !hasSubjects;
  container.replaceChildren();
  list.replaceChildren();
  if (!hasSubjects) blank(container, 'No subjects yet.');
  state.subjects.forEach((s, index) => {
    const plan = forecast(s);
    const title = el('h3', s.title);
    title.id = 'course-' + index;
    const card = el('div', undefined, 'subject-card');
    card.setAttribute('role', 'group');
    card.setAttribute('aria-labelledby', title.id);
    const heading = el('div', undefined, 'section-heading');
    heading.append(title, el('strong', plan.now, plan.below ? 'below' : ''));
    const counts = s.att + ' / ' + s.total + ' classes attended · Target ' + s.target + '%' +
      (s.remaining === undefined ? '' : ' · ' + s.remaining + ' left');
    card.append(heading, el('p', counts, 'muted'), meter(s), el('strong', plan.headline));
    if (plan.detail) card.append(el('p', plan.detail, 'muted'));

    const actions = el('div', undefined, 'fields');
    function addAction(action, label, onClick, disabled = false) {
      const button = el('button', label, action === 'present' ? '' : 'secondary');
      button.dataset.action = action;
      button.disabled = disabled;
      button.onclick = onClick;
      actions.append(button);
    }
    const locked = editing === s || s.total >= 1000000;
    addAction('present', 'Present', () => mark(s, index, 'present'), locked);
    addAction('absent', 'Absent', () => mark(s, index, 'absent'), locked);
    if (previousMark.has(s)) addAction('undo', 'Undo', () => mark(s, index, 'undo'), editing === s);
    addAction('edit', 'Edit', () => {
      startSubjectForm(s, true);
      renderSubjects();
    }, Boolean(editing));
    addAction('remove', 'Remove', () => {
      if (!confirm('Remove ' + s.title + ' and its attendance record?')) return;
      state.subjects.splice(index, 1);
      $('subjectStatus').textContent = s.title + ' removed.';
      save();
      focusAction(Math.min(index, state.subjects.length - 1), 'present');
    }, editing === s);
    card.append(actions);
    container.append(card);

    const summary = el('div', undefined, 'subject-summary');
    const info = el('div');
    info.append(el('strong', s.title), el('small', plan.now + ' · Target ' + s.target + '%'));
    summary.append(info, meter(s), el('span', plan.headline, plan.below ? 'below' : ''));
    list.append(summary);
  });
}

form('subjectForm', values => {
  const s = {title: values.title.trim(), ...readCounts(values)};
  if (!CampusMath.validSubject(s)) {
    $('subjectStatus').textContent = countError(s) || 'Enter a subject name and valid whole numbers.';
    return;
  }
  if (state.subjects.some(x => x !== editing && x.title.trim().toLowerCase() === s.title.toLowerCase())) {
    $('subjectStatus').textContent = 'This subject is already tracked.';
    return;
  }
  const index = editing ? state.subjects.indexOf(editing) : state.subjects.length;
  if (index < 0) return;
  const message = s.title + (editing ? ' updated.' : ' added.');
  state.subjects[index] = s;
  startSubjectForm();
  $('subjectStatus').textContent = message;
  save();
  focusAction(index, 'present');
});

let deadline=0,interval=0,remaining=1500,session=25;function clock(){const n=Math.max(0,remaining);$('clock').textContent=String(Math.floor(n/60)).padStart(2,'0')+':'+String(n%60).padStart(2,'0')}function reset(){clearInterval(interval);interval=0;session=Math.min(120,Math.max(1,Math.round(+$('duration').value||25)));remaining=session*60;$('duration').disabled=false;$('start').textContent='Start session';$('timerStatus').textContent='';clock()}$('duration').onchange=reset;$('reset').onclick=reset;$('start').onclick=()=>{if(interval){clearInterval(interval);interval=0;remaining=Math.max(0,Math.ceil((deadline-Date.now())/1000));$('start').textContent='Resume';clock();return}if(!remaining)reset();$('duration').disabled=true;deadline=Date.now()+remaining*1000;$('start').textContent='Pause';interval=setInterval(()=>{remaining=Math.max(0,Math.ceil((deadline-Date.now())/1000));clock();if(!remaining){clearInterval(interval);interval=0;state.minutes+=session;save();$('start').textContent='Start session';$('duration').disabled=false;$('timerStatus').textContent='Session complete. Take a short break.'}},250)};
$('export').onclick=()=>{const url=URL.createObjectURL(new Blob([JSON.stringify(state,null,2)],{type:'application/json'})),a=el('a');a.href=url;a.download='campuskit-backup.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000)};
$('import').onchange = async event => {
  const input = event.target;
  try {
    const file = input.files[0];
    if (!file) return;
    if (file.size > 2000000) throw Error();
    const data = JSON.parse(await file.text());
    if (!valid(data)) throw Error();
    if (confirm('Replace current CampusKit data with this backup?')) {
      state = {...data, subjects: data.subjects || []};
      startSubjectForm();
      save();
    }
  } catch {
    $('storageStatus').textContent = 'Invalid backup file. Your records have not changed.';
  } finally {
    input.value = '';
  }
};
route();
render();
if('serviceWorker' in navigator){navigator.serviceWorker.register('./sw.js').then(()=>navigator.serviceWorker.ready).then(()=>{$('offlineStatus').textContent='Offline cache ready. Your workspace can open without a network connection.'}).catch(()=>{$('offlineStatus').textContent='Offline setup unavailable in this browser; online use still works.'})}
