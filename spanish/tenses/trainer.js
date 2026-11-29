'use strict';
const $ = id => document.getElementById(id);
const names = {
  present: 'Presente', plan: 'Ir a + infinitivo', perfect: 'Pretérito perfecto compuesto',
  preterite: 'Pretérito indefinido', imperfect: 'Pretérito imperfecto',
  subj: 'Presente de subjuntivo', conditional: 'Condicional simple'
};
const core = ['present', 'plan', 'perfect', 'preterite', 'imperfect'];
const persons = ['yo', 'tú', 'él', 'nosotros', 'vosotros', 'ellos'];
const offsets = {present: 2, preterite: 8, imperfect: 14, subj: 20, conditional: 26};
const byLemma = new Map(verbRows.map(row => [row[0], row]));
const allPersons = persons.map((_, index) => index);
const usualSolerTenses = new Set(['present', 'imperfect', 'subj', 'perfect']);
function eligiblePersons(lemma, tense) {
  if (lemma === 'atañer') return [2, 5];
  // Drill the ordinary weather sense, not figurative uses such as “llovieron críticas”.
  if (lemma === 'llover') return [2];
  if (lemma === 'soler' && !usualSolerTenses.has(tense)) return [];
  return allPersons;
}
// Stable keys allow missed situations to survive edits and reordering.
const situations = {
  commute: ['present', 'Обычный маршрут', 'Каждое утро я езжу на работу на метро.', 'Cada mañana voy al trabajo en metro.', 'Речь о нынешней привычке.'],
  live: ['present', 'Где ты живёшь сейчас?', 'Я живу в Валенсии.', 'Vivo en Valencia.', 'Это текущее положение дел.'],
  lesson: ['present', 'Твоё расписание', 'По субботам мы учим испанский.', 'Los sábados estudiamos español.', 'Действие регулярно повторяется сейчас.'],
  phone: ['plan', 'Что собираешься сделать?', 'Скажи именно о намерении позвонить завтра.', 'Mañana voy a llamar al médico.', 'Намерение выражает ir в настоящем + a + инфинитив.'],
  dinner: ['plan', 'Планы на вечер', 'Скажи: «Мы собираемся приготовить ужин».', 'Vamos a preparar la cena.', 'Конструкция vamos a preparar выражает план.'],
  buy: ['plan', 'Перед покупкой', 'Скажи, что собираешься купить билеты.', 'Voy a comprar las entradas.', 'Voy a comprar передаёт намерение.'],
  keys: ['perfect', 'Ключи нашлись', 'Используй составное прошедшее для новости с результатом сейчас.', 'Ya he encontrado las llaves.', 'He + encontrado связывает находку с настоящим.'],
  visits: ['perfect', 'Итог за текущую неделю', 'Неделя ещё идёт. Подведи промежуточный итог в составном прошедшем.', 'Esta semana hemos ido al mercado dos veces.', 'Hemos ido подводит итог к настоящему моменту.'],
  museum: ['perfect', 'Жизненный опыт', 'Спроси в составном прошедшем, бывал ли собеседник в Прадо.', '¿Has estado alguna vez en el Prado?', 'Has estado относится к опыту вплоть до настоящего.'],
  tickets: ['preterite', 'Вчера в кассе', 'Сообщи о разовой завершённой покупке вчера.', 'Ayer compré dos entradas.', 'Покупка произошла в закончившийся период.'],
  move: ['preterite', 'Дата переезда', 'Скажи: «Мы приехали в Испанию в 2020 году».', 'Llegamos a España en 2020.', 'Приезд представлен как отдельное завершённое событие.'],
  rang: ['preterite', 'Звонок во время ужина', 'Телефон зазвонил один раз. Как передать само событие?', 'El teléfono sonó mientras cenábamos.', 'Sonó обозначает событие на фоне ужина.'],
  childhood: ['imperfect', 'Детская привычка', 'В детстве я каждое лето ездил к бабушке.', 'De niño iba a casa de mi abuela cada verano.', 'Iba описывает повторявшееся действие.'],
  rain: ['imperfect', 'Погода как фон', 'Когда я вышел, дождь уже шёл. Как передать, что он шёл?', 'Llovía cuando salí.', 'Llovía описывает фон в момент выхода.'],
  home: ['imperfect', 'Старая квартира', 'Опиши квартиру, в которой вы жили раньше.', 'El piso era pequeño y tenía un balcón.', 'Era и tenía описывают свойства в прошлом.'],
  hope: ['subj', 'Пожелание другу', 'Надеюсь, тебе понравится фильм. Какая форма нужна после Espero que?', 'Espero que te guste la película.', 'После espero que пожелание выражено формой guste.'],
  arrive: ['subj', 'Когда доберёшься', 'Попроси написать, когда собеседник приедет. Какую форму поставить после cuando?', 'Escríbeme cuando llegues.', 'Будущее событие после cuando требует subjuntivo.'],
  polite: ['conditional', 'Вежливая просьба', 'Спроси «Ты мог бы мне помочь?», используя форму «мог бы».', '¿Podrías ayudarme?', 'Podrías смягчает просьбу.'],
  wish: ['conditional', 'Желание', 'Передай «Я хотел бы поехать в Гранаду» с помощью gustar.', 'Me gustaría viajar a Granada.', 'Gustaría выражает желание.']
};
const key = 'study-trainers.spanish-tenses.v1';
const emptyState = () => ({history: [], misses: {}, session: null});
let state = emptyState();
let lastStored = null;
function storageWarning() { $('storageNotice').textContent = 'Хранилище недоступно. Новые результаты останутся только до закрытия страницы.'; }
function syncFromStorage() {
  try {
    const raw = localStorage.getItem(key);
    if (raw === lastStored) return false;
    const saved = raw === null ? emptyState() : JSON.parse(raw);
    if (!saved || !Array.isArray(saved.history) || !saved.misses) return false;
    state = saved;
    lastStored = raw;
    return true;
  } catch { storageWarning(); return false; }
}
function syncBeforeAction() {
  if (!syncFromStorage()) return false;
  render(true);
  return true;
}
function save() {
  try {
    const raw = JSON.stringify(state);
    localStorage.setItem(key, raw);
    lastStored = raw;
  } catch { storageWarning(); }
}
function shuffle(items) {
  const result = [...items];
  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
}
function answers(q) {
  const row = byLemma.get(q.lemma);
  if (q.tense === 'plan') return [byLemma.get('ir')[2 + q.person] + ' a ' + q.lemma];
  if (q.tense === 'perfect') return row[1].split('/').map(part => byLemma.get('haber')[2 + q.person] + ' ' + part);
  return row[offsets[q.tense] + q.person].split('/');
}
function optionsFor(id) {
  const target = situations[id][0];
  return shuffle([target, ...shuffle(Object.keys(names).filter(t => t !== target)).slice(0, 3)]);
}
function makeQuestions(settings) {
  if (settings.mode === 'context') return shuffle(Object.keys(situations)).slice(0,10).map(id => ({id, options: optionsFor(id)}));
  const tenses = settings.tense === 'core' ? core : settings.tense === 'all' ? Object.keys(names) : [settings.tense];
  const slots = Array.from({length: 10}, (_, i) => tenses[i % tenses.length]);
  const unused = shuffle(verbRows.slice(0, settings.pool));
  return shuffle(slots).flatMap(tense => {
    const index = unused.findIndex(([lemma]) => eligiblePersons(lemma, tense).length);
    if (index < 0) return [];
    const [[lemma]] = unused.splice(index, 1);
    const eligible = eligiblePersons(lemma, tense);
    return [{lemma, tense, person: eligible[Math.floor(Math.random() * eligible.length)]}];
  });
}
function questionKey(q) { return q.id || [q.lemma, q.tense, q.person].join('.'); }
function start(review) {
  if (syncBeforeAction() || state.session) return;
  const mode = review ? 'review' : $('mode').value;
  const settings = mode === 'forms' ? {mode, pool: Number($('pool').value), tense: $('tense').value} : {mode};
  const questions = review ? shuffle(Object.values(state.misses)).slice(0,10) : makeQuestions(settings);
  if (!questions.length) return;
  state.session = {settings, questions, index: 0, score: 0, result: null};
  save(); render(true);
}
function normalize(value) { return value.normalize('NFC').trim().toLocaleLowerCase('es').replace(/\s+/g, ' '); }
function check(value = null) {
  if (syncBeforeAction()) return;
  const s = state.session;
  const revealed = value === null;
  if (!s || s.result || (!revealed && !value.trim())) return;
  const q = s.questions[s.index];
  const correct = !revealed && (q.id ? situations[q.id][0] === value : answers(q).includes(normalize(value)));
  s.result = {correct, value, revealed};
  if (revealed) s.revealed = (s.revealed || 0) + 1;
  if (correct) { s.score++; delete state.misses[questionKey(q)]; }
  else state.misses[questionKey(q)] = q;
  save(); render(true);
}
function next() {
  if (syncBeforeAction()) return;
  const s = state.session;
  if (!s?.result) return;
  if (s.index + 1 === s.questions.length) return finish();
  s.index++;
  s.result = null;
  save(); render(true);
}
function finish() {
  if (syncBeforeAction()) return;
  const s = state.session;
  if (!s) return;
  const total = s.index + Number(!!s.result);
  if (total > 0) {
    state.history.push({date: new Date().toISOString(), settings: s.settings, score: s.score, revealed: s.revealed || 0, total});
  }
  state.session = null;
  save(); render(true);
}
function modeName(settings) {
  if (settings.mode === 'review') return 'Повтор ошибок';
  if (settings.mode === 'context') return 'Выбор времени';
  return ($('tense').querySelector('[value="' + settings.tense + '"]')?.textContent || 'Спряжение') + ' · топ-' + settings.pool;
}
function renderHistory() {
  const records = state.history;
  $('history').replaceChildren();
  for (const item of records.slice(-5).reverse()) {
    const li = document.createElement('li');
    li.textContent = new Date(item.date).toLocaleString('ru', {day:'numeric',month:'short',hour:'2-digit',minute:'2-digit'}) + ' · ' + modeName(item.settings) + ' · ' + item.score + '/' + item.total + (item.revealed ? ' · подсмотрено: ' + item.revealed : '');
    $('history').append(li);
  }
  if (!records.length) return;
  const last = records.at(-1);
  const percent = r => Math.round(100 * r.score / r.total);
  let message = 'Последнее занятие: ' + last.score + ' из ' + last.total + ' · точность ' + percent(last) + '%.';
  if (last.revealed) message += ' Подсмотрено: ' + last.revealed + '.';
  const prev = records.slice(0,-1).reverse().find(r => JSON.stringify(r.settings) === JSON.stringify(last.settings));
  if (prev) {
    const delta = percent(last) - percent(prev);
    message += ' Предыдущее с такими настройками: ' + percent(prev) + '% (' + (delta > 0 ? '+' : '') + delta + ' п. п.).';
  }
  $('summary').textContent = message;
}
function render(focus = false) {
  const s = state.session;
  $('setup').hidden = !!s;
  $('exercise').hidden = !s;
  $('review').disabled = !Object.keys(state.misses).length;
  $('review').textContent = 'Повторить трудные задания (' + Object.keys(state.misses).length + ')';
  renderHistory();
  if (!s) { if (focus) $('start').focus(); return; }
  const q = s.questions[s.index];
  const scene = situations[q.id];
  $('counter').textContent = (s.index + 1) + ' / ' + s.questions.length + ' · Верно: ' + s.score;
  $('prompt').textContent = scene ? scene[1] : (q.lemma === 'llover' ? 'Безличная форма' : persons[q.person]) + ' · ' + q.lemma;
  $('hint').textContent = scene ? scene[2] : 'Введи форму без местоимения · ' + names[q.tense];
  const example = scene ? '' : russianExample(q);
  $('translation').textContent = example ? '≈ ' + example + (q.lemma === 'haber' ? ' (В обороте haber de salir.)' : '') : '';
  $('translation').hidden = !example;
  $('actions').hidden = !!s.result;
  $('check').hidden = !!scene;
  $('entry').hidden = !!scene || !!s.result;
  $('choices').replaceChildren();
  if (scene && !s.result) for (const t of q.options) {
    const button = document.createElement('button');
    button.textContent = names[t]; button.onclick = () => check(t); $('choices').append(button);
  }
  $('answer').value = '';
  $('finish').hidden = !!s.result && s.index + 1 === s.questions.length;
  $('next').hidden = !s.result;
  $('next').textContent = s.index + 1 === s.questions.length ? 'Завершить занятие' : 'Дальше';
  let feedback = '';
  if (s.result) {
    feedback = s.result.revealed ? 'Правильный ответ: ' : s.result.correct ? 'Верно. ' : 'Твой ответ: ' + (scene ? names[s.result.value] : s.result.value) + '. Правильный ответ: ';
    feedback += scene ? names[scene[0]] + '. ' + scene[3] + ' ' + scene[4] : answers(q).join(' / ');
  }
  if (s.result?.revealed) feedback += ' · Добавлено в повторение.';
  $('feedback').textContent = feedback;
  if (focus) (s.result ? $('next') : scene ? $('prompt') : $('answer')).focus();
}
for (const [id, label] of Object.entries({core:'Базовые пять', all:'Все семь', ...names})) $('tense').add(new Option(label,id));
$('mode').onchange = () => { $('poolLabel').hidden = $('tenseLabel').hidden = $('mode').value === 'context'; };
for (const letter of 'áéíóúüñ') {
  const b = document.createElement('button');
  b.type = 'button'; b.textContent = letter;
  b.onclick = () => { const field = $('answer'); field.setRangeText(letter,field.selectionStart,field.selectionEnd,'end'); field.focus(); };
  $('accents').append(b);
}
$('start').onclick = () => start(false);
$('review').onclick = () => start(true);
$('entry').onsubmit = event => { event.preventDefault(); check($('answer').value); };
$('reveal').onclick = () => check();
$('next').onclick = next;
$('finish').onclick = finish;
window.addEventListener('storage', event => {
  if ((event.key === key || event.key === null) && syncFromStorage()) render();
});
syncFromStorage();
render();
