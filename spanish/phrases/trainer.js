const $ = id => document.getElementById(id);
const key = 'spanish.phrases.v1';
const cards = new Map();
for (const [level, rows] of Object.entries(phrases)) {
  for (const [name, forms, meaning, options, ...examples] of rows) {
    for (let i = 0; i < examples.length; i += 2) {
      const id = name + '-' + i / 2;
      cards.set(id, {id, level, forms: forms.split('/'), meaning,
        options: options.split('|'), ru: examples[i], es: examples[i + 1]});
    }
  }
}

let state = {level:'A1', mode:'pick', history:[], errors:[], run:null};
try {
  const saved = localStorage.getItem(key);
  if (saved) state = JSON.parse(saved);
} catch { $('warning').hidden = false; }

function save() {
  try { localStorage.setItem(key, JSON.stringify(state)); }
  catch { $('warning').hidden = false; }
}

function shuffle(items) {
  const result = [...items];
  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
}

function item(text) {
  const li = document.createElement('li');
  li.textContent = text;
  return li;
}

function show(panel) {
  for (const id of ['quiz','setup','results']) $(id).hidden = panel !== id;
  $('history').hidden = panel === 'quiz' || !state.history.length;
}

function score(session) {
  return session.correct + '/' + session.count + ' очков · ' +
    Math.round(100 * session.correct / session.count) + '%';
}

function historyList() {
  $('sessions').replaceChildren(...state.history.slice(-10).reverse().map(s =>
    item([new Date(s.date).toLocaleString('ru-RU'), s.level,
      s.mode === 'pick' ? 'Выбор' : 'Ввод', s.kind, score(s)].join(' · '))));
}

function mistakes() {
  return state.errors.filter(id => cards.get(id).level === state.level);
}

function setup() {
  show('setup');
  $('level').value = state.level;
  $('mode').value = state.mode;
  $('listTitle').textContent = 'Список конструкций · ' + state.level + ' (' + phrases[state.level].length + ')';
  $('list').replaceChildren(...phrases[state.level].map(([name]) => {
    const c = cards.get(name + '-0');
    const li = item(c.forms[0] + ' — ' + c.meaning);
    const example = document.createElement('div');
    example.lang = 'es';
    example.textContent = c.es.replace('_', c.forms[0]);
    li.append(example);
    return li;
  }));
  $('retry').hidden = !mistakes().length;
  $('retry').textContent = 'Повторить ошибки (' + mistakes().length + ')';
  historyList();
}

function begin(ids, kind) {
  if (!ids.length || state.run) return;
  state.run = {ids, kind, index:0, correct:0, feedback:null};
  save();
  question();
}

function question() {
  show('quiz');
  const r = state.run;
  const c = cards.get(r.ids[r.index]);
  const done = Boolean(r.feedback);
  $('counter').textContent = state.level + ' · Фраза ' + (r.index + 1) + ' из ' + r.ids.length + ' · Верно ' + r.correct;
  $('progress').max = r.ids.length;
  $('progress').value = r.index + Number(done);
  $('prompt').textContent = c.ru;
  $('sentence').textContent = c.es.replace('_', done ? r.feedback.solution : '_____');
  $('choices').replaceChildren();
  $('choices').hidden = done || state.mode !== 'pick';
  $('writing').hidden = done || state.mode !== 'type';
  $('skip').hidden = done;
  $('next').hidden = $('feedback').hidden = !done;
  if (done) {
    const f = r.feedback;
    $('feedback').classList.toggle('miss', !f.ok);
    $('feedback').textContent = (f.ok ? 'Верно!' : 'Твой ответ: ' + (f.answer || 'пропуск')) +
      '\n' + c.forms[0] + ' — ' + c.meaning;
    $('next').textContent = r.index + 1 === r.ids.length ? 'Результат' : 'Дальше';
    $('next').focus();
  } else if (state.mode === 'pick') {
    for (const option of shuffle([c.forms[0], ...c.options])) {
      const button = document.createElement('button');
      button.textContent = option;
      button.onclick = () => check(option);
      $('choices').append(button);
    }
    $('prompt').focus();
  } else {
    $('answer').value = '';
    $('answer').focus();
  }
}

function normalize(text) {
  return text.normalize('NFC').toLowerCase().replace(/[¿?¡!.,]/g,'').trim().replace(/\s+/g,' ');
}

function check(answer) {
  const r = state.run;
  if (!r || r.feedback) return;
  const id = r.ids[r.index];
  const c = cards.get(id);
  const solution = c.forms.find(form => normalize(form) === normalize(answer));
  r.feedback = {ok:!!solution, solution:solution || c.forms[0], answer};
  if (solution) {
    r.correct++;
    state.errors = state.errors.filter(x => x !== id);
  } else if (!state.errors.includes(id)) state.errors.push(id);
  save();
  question();
}

function finish() {
  const r = state.run;
  if (!r) return;
  const count = r.index + Number(!!r.feedback);
  state.run = null;
  if (!count) { save(); setup(); return; }
  const {level,mode,history} = state;
  const session = {level, mode, kind:r.kind, date:new Date().toISOString(), count, correct:r.correct};
  const previous = history.findLast(s => s.level === level && s.mode === mode &&
    s.kind === r.kind && s.count === count);
  history.push(session);
  save();
  historyList();
  show('results');
  $('score').textContent = score(session);
  $('comparison').textContent = previous ? 'В прошлый раз с теми же настройками — ' + score(previous) : 'Первое занятие с такими настройками.';
  $('review').hidden = !mistakes().length;
  $('practice').hidden = mode !== 'pick';
  $('practice').onclick = () => {
    state.mode = 'type';
    begin(shuffle(r.ids.slice(0,count)), 'По памяти после выбора');
  };
  $('score').focus();
}

$('level').onchange = $('mode').onchange = () => {
  state.level = $('level').value;
  state.mode = $('mode').value;
  save();
  setup();
};
$('start').onclick = () => begin(shuffle(phrases[state.level]).slice(0,10)
  .map(([name]) => name + '-' + Math.floor(Math.random()*2)), 'Практика');
$('retry').onclick = $('review').onclick = () => begin(shuffle(mistakes()).slice(0,10), 'Ошибки');
$('skip').onclick = () => check('');
$('writing').onsubmit = event => {
  event.preventDefault();
  if ($('answer').value.trim()) check($('answer').value.trim());
};
$('next').onclick = () => {
  const r = state.run;
  if (!r?.feedback) return;
  if (r.index + 1 === r.ids.length) return finish();
  r.index++;
  r.feedback = null;
  save();
  question();
};
$('end').onclick = finish;
$('home').onclick = setup;
for (const char of 'áéíóúñü') {
  const b = document.createElement('button');
  b.type = 'button';
  b.textContent = char;
  b.onclick = () => {
    const input = $('answer');
    input.setRangeText(char, input.selectionStart, input.selectionEnd, 'end');
    input.focus();
  };
  $('accents').append(b);
}
save();
if (state.run) question();
else setup();
