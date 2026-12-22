const test = require('node:test');
const assert = require('node:assert/strict');
require('../src/meet-dom.js');

test('ícone do Meet não vira nome de participante', () => {
  assert.equal(MeetDom.clean('frame_person'), '');
  assert.equal(MeetDom.clean(' Ana  Souza (Você) '), 'Ana Souza');
  assert.equal(MeetDom.clean('ana'), 'ana');
});
