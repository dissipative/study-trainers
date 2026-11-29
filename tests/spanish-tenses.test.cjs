'use strict';
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const test = require('node:test');
const vm = require('node:vm');

const dir = path.join(__dirname, '..', 'spanish', 'tenses');
const scripts = ['verbs.js', 'trainer.js'].map(file => fs.readFileSync(path.join(dir, file), 'utf8')).join('\n');
const storageKey = 'study-trainers.spanish-tenses.v1';
function load(storage = new Map()) {
  const nodes = new Map();
  const element = () => ({
    value: '', textContent: '', add() {}, append() {}, replaceChildren() {}, focus() {}, querySelector() { return null; }
  });
  const document = {
    createElement: element,
    getElementById(id) {
      if (!nodes.has(id)) nodes.set(id, element());
      return nodes.get(id);
    }
  };
  const context = vm.createContext({
    document, Option: function () {}, window: {addEventListener() {}},
    localStorage: {getItem: key => storage.get(key) ?? null, setItem: (key, value) => storage.set(key, value)}
  });
  vm.runInContext(scripts, context);
  return expression => JSON.parse(vm.runInContext('JSON.stringify(' + expression + ')', context));
}

test('only approved alternatives are accepted for Spain', () => {
  const evaluate = load();
  for (const [lemma, accepted] of Object.entries({
    elegir: 'elegido', escribir: 'escrito', sustituir: 'sustituido', suscribir: 'suscrito',
    describir: 'descrito', corregir: 'corregido', inscribir: 'inscrito'
  })) {
    assert.deepEqual(evaluate(`answers({lemma: '${lemma}', tense: 'perfect', person: 0})`), ['he ' + accepted]);
  }
  assert.deepEqual(evaluate("answers({lemma: 'complacer', tense: 'preterite', person: 2})"), ['complació', 'complugo']);
  assert.deepEqual(evaluate("answers({lemma: 'complacer', tense: 'preterite', person: 5})"), ['complacieron']);
  assert.deepEqual(evaluate("answers({lemma: 'complacer', tense: 'subj', person: 2})"), ['complazca']);
});

test('restricted paradigms are respected without duplicating verbs or changing the session size', () => {
  const evaluate = load();
  assert.deepEqual(evaluate("eligiblePersons('atañer', 'present')"), [2, 5]);
  assert.deepEqual(evaluate("eligiblePersons('llover', 'plan')"), [2]);
  assert.deepEqual(evaluate("eligiblePersons('soler', 'conditional')"), []);
  assert.deepEqual(evaluate("eligiblePersons('soler', 'perfect')"), [0, 1, 2, 3, 4, 5]);
  const generated = evaluate(`(() => {
    Math.random = () => 0; // Predictable ordering, with the restricted entries at the front.
    verbRows.splice(0, 0, ...['soler', 'atañer', 'llover'].map(lemma => byLemma.get(lemma)));
    return makeQuestions({mode:'forms', pool:25, tense:'conditional'});
  })()`);
  assert.equal(generated.length, 10);
  assert.equal(new Set(generated.map(q => q.lemma)).size, 10);
  assert.equal(generated.some(q => q.lemma === 'soler'), false);
  assert.equal(generated.find(q => q.lemma === 'atañer').person, 2);
  assert.equal(generated.find(q => q.lemma === 'llover').person, 2);
});

test('wrong answer survives reload and cannot be scored twice', () => {
  const storage = new Map();
  storage.set(storageKey, JSON.stringify({history: [], misses: {}, session: {
    settings: {mode: 'forms', pool: 1000, tense: 'perfect'},
    questions: [{lemma: 'corregir', tense: 'perfect', person: 0}], index: 0, score: 0, result: null
  }}));
  let run = load(storage);
  assert.equal(run("(check('he correcto'), state.session.result.correct)"), false);
  run = load(storage);
  assert.equal(run("(check('he corregido'), state.session.score)"), 0);
  assert.equal(run("(next(), state.history[0].total)"), 1);
  assert.equal(run("Object.keys(state.misses).length"), 1);
  assert.equal(run("(start(true), check('HE CORREGIDO'), state.session.score)"), 1);
  assert.equal(run("Object.keys(state.misses).length"), 0);
});

test('a stale second tab cannot overwrite newer results', () => {
  const storage = new Map();
  const first = load(storage);
  const second = load(storage);
  const finish = "(state.session.questions.forEach(() => {check('not an answer'); next();}), state.history.length)";
  const start = "($('mode').value = 'forms', $('pool').value = '25', $('tense').value = 'present', start(false), !!state.session)";
  assert.equal(first(start), true);
  assert.equal(second("(start(false), state.session.questions.length)"), 10);
  assert.equal(first(finish), 1);
  assert.equal(second('(check(\'not an answer\'), state.session === null)'), true);
  assert.equal(second(start), true);
  assert.equal(second(finish), 2);
  assert.equal(first('(start(false), state.history.length)'), 2);
  assert.equal(JSON.parse(storage.get(storageKey)).history.length, 2);
});
