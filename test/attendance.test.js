const test = require('node:test');
const assert = require('node:assert/strict');
const A = require('../src/attendance.js');

const MIN = 60000;
const ana = { id: 'd/1', name: 'Ana' };
const bia = { id: 'd/2', name: 'Bia' };

test('registra a entrada e o tempo', () => {
  const s = A.createSession('abc-defg-hij', 0);
  A.update(s, [ana], true, 0);
  A.update(s, [ana, bia], true, 5 * MIN);
  A.update(s, [ana, bia], true, 10 * MIN);
  assert.deepEqual(s.people.map((p) => [p.name, p.firstSeen, A.minutes(p)]), [['Ana', 0, 10], ['Bia', 5 * MIN, 5]]);
});

test('ausência só é saída com a lista completa', () => {
  const s = A.createSession('x', 0);
  A.update(s, [ana, bia], true, 0);
  A.update(s, [ana], false, MIN);
  assert.equal(s.people[1].present, true);
  A.update(s, [ana], true, 2 * MIN);
  assert.equal(s.people[1].present, false);
});

test('tolera sumiço breve da lista', () => {
  const s = A.createSession('x', 0);
  A.update(s, [ana], true, 0);
  A.update(s, [], true, 5000);
  assert.equal(s.people[0].present, true);
});

test('quem volta com outro id continua na mesma linha, sem contar a ausência', () => {
  const s = A.createSession('x', 0);
  A.update(s, [ana], true, 0);
  A.update(s, [ana], true, 5 * MIN);
  A.update(s, [], true, 6 * MIN);
  A.update(s, [{ id: 'd/9', name: 'Ana' }], true, 20 * MIN);
  A.update(s, [{ id: 'd/9', name: 'Ana' }], true, 25 * MIN);
  assert.equal(s.people.length, 1);
  assert.equal(A.minutes(s.people[0]), 10);
});

test('homônimos simultâneos ficam separados', () => {
  const s = A.createSession('x', 0);
  A.update(s, [ana, { id: 'd/3', name: 'Ana' }], true, 0);
  assert.equal(s.people.length, 2);
});

test('retoma a sessão recente da mesma sala', () => {
  const s = A.createSession('x', 0);
  assert.equal(A.findResumable([s], 'x', 10 * MIN), s);
  assert.equal(A.findResumable([s], 'x', 31 * MIN), undefined);
  assert.equal(A.findResumable([s], 'y', 0), undefined);
});

test('CSV escapa separadores e fórmulas', () => {
  const s = A.createSession('x', 0);
  A.update(s, [{ id: '1', name: '=HYPERLINK("a";"b")' }, { id: '2', name: 'Silva; Rui' }], true, 0);
  const csv = A.toCsv(s);
  assert.ok(csv.startsWith('\uFEFFNome;'));
  assert.ok(csv.includes(`"'=HYPERLINK(""a"";""b"")"`));
  assert.ok(csv.includes('"Silva; Rui"'));
});
