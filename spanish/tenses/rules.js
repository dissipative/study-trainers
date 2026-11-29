'use strict';

const rules = {
  present: ['Что происходит сейчас или повторяется регулярно?', 'У частых глаголов встречаются особые формы: tener → tengo, pensar → pienso.'],
  preterite: ['Что произошло в закончившийся период, например ayer («вчера»)?', 'У правильных глаголов на -ar и -ir форма nosotros совпадает с настоящим временем: вчера hablamos — «мы поговорили», обычно hablamos — «мы говорим».'],
  imperfect: ['Что происходило в тот момент или регулярно случалось раньше?', 'Три исключения — ser, ir и ver.'],
  plan: ['Что кто-то собирается сделать или что скоро произойдёт?', 'Спрягается только ir. После a глагол сохраняет форму инфинитива.'],
  perfect: ['Что уже произошло к настоящему моменту? В Испании эту форму часто используют со словами hoy и esta semana.', 'Причастие после haber одинаково для всех лиц. Есть особые причастия: hacer → hecho, ver → visto, escribir → escrito.'],
  subj: ['Чего ты хочешь, на что надеешься? Например, после Espero que… («Надеюсь, что…»).', 'Для многих глаголов основу подсказывает форма yo в настоящем: tengo → tenga. Есть особые формы, например sea от ser.'],
  conditional: ['Что кто-то сделал бы при определённом условии?', 'Некоторые глаголы меняют основу, сохраняя окончания: tener → tendría, hacer → haría.']
};
const models = ['hablar', 'comer', 'vivir'];
function showRule() {
  const tense = $('ruleTense').value;
  const person = Number($('rulePerson').value);
  const examples = models.map(lemma => answers({lemma, tense, person})[0]);
  let pattern;
  if (tense === 'plan') {
    pattern = byLemma.get('ir')[2 + person] + ' + a + инфинитив';
  } else if (tense === 'perfect') {
    pattern = byLemma.get('haber')[2 + person] + ' + причастие: -ar → -ado, -er и -ir → -ido.';
  } else if (tense === 'conditional') {
    pattern = 'К полному инфинитиву прибавь -' + examples[0].slice(models[0].length) + '.';
  } else {
    const endings = models.map((lemma, i) => lemma.slice(-2) + ' → -' + examples[i].slice(lemma.length - 2));
    pattern = 'У правильного глагола замени окончание инфинитива: ' + endings.join(', ') + '.';
  }
  $('ruleUse').textContent = rules[tense][0];
  $('rulePattern').textContent = pattern;
  $('ruleNote').textContent = rules[tense][1];
  $('ruleExamples').replaceChildren(...examples.map((form, i) => {
    const li = document.createElement('li');
    li.textContent = models[i] + ' → ' + (tense === 'subj' ? 'que ' : '') + persons[person] + ' ' + form;
    return li;
  }));
  if (tense === 'imperfect') {
    $('ruleNote').textContent += ' Для ' + persons[person] + ': ' +
      ['ser','ir','ver'].map(lemma => answers({lemma, tense, person})[0]).join(', ') + '.';
  }
}
for (const [id, label] of Object.entries(names)) $('ruleTense').add(new Option(label, id));
['yo · я','tú · ты','él / ella / usted · он, она, Вы','nosotros/as · мы',
 'vosotros/as · вы','ellos / ellas / ustedes · они, вы'].forEach((label, i) => $('rulePerson').add(new Option(label, i)));
$('ruleTense').onchange = $('rulePerson').onchange = showRule;
$('tense').addEventListener('change', () => {
  if (rules[$('tense').value]) {
    $('ruleTense').value = $('tense').value;
    showRule();
  }
});
showRule();
