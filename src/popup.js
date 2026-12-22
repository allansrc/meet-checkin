const $ = (id) => document.getElementById(id);
const LIVE_MS = 15000;
const time = (ms) => new Date(ms).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });

let sessions = [];
let selectedKey = null;

const selected = () => sessions.find((s) => s.key === selectedKey);
const isLive = (s) => Date.now() - s.updatedAt < LIVE_MS;

function element(tag, text, className = '') {
  const el = document.createElement(tag);
  el.textContent = text;
  el.className = className;
  return el;
}

function statusText(session) {
  if (!session) return 'Nenhuma reunião registrada. Entre em uma reunião do Meet para começar.';
  const total = session.people.length;
  const count = `${total} ${total === 1 ? 'pessoa' : 'pessoas'}`;
  if (!isLive(session)) return count;
  return session.complete
    ? `Registrando agora: ${count}`
    : `Registrando agora: ${count}. Abra o painel Pessoas no Meet para captar todos e registrar as saídas.`;
}

function renderPerson(session, person, live) {
  const li = document.createElement('li');
  const exit = {
    left: `saiu às ${time(person.leftAt)}`,
    present: live ? 'na reunião' : `presente até o fim (${time(person.lastSeen)})`,
    unknown: `saída não confirmada, visto às ${time(person.lastSeen)}`,
  }[Attendance.status(session, person)];
  li.append(
    element('span', person.name),
    element('span', `${Attendance.minutes(person)} min`, 'minutes'),
    element('small', `Entrou às ${time(person.firstSeen)}, ${exit}`),
  );
  return li;
}

async function render() {
  const all = await chrome.storage.local.get(null);
  $('consent').hidden = !!all.consentAt;
  $('attendance').hidden = !all.consentAt;
  sessions = Object.keys(all)
    .filter((k) => k.startsWith(Attendance.PREFIX))
    .map((k) => all[k])
    .sort((a, b) => b.updatedAt - a.updatedAt);
  if (!selected()) selectedKey = sessions[0]?.key ?? null;
  const session = selected();
  const live = !!session && isLive(session);

  $('sessions').hidden = !session;
  $('sessions').replaceChildren(...sessions.map((s) => {
    const date = new Date(s.startedAt).toLocaleDateString('pt-BR');
    return new Option(`${date} ${time(s.startedAt)} · ${s.code}`, s.key, false, s.key === selectedKey);
  }));
  const status = statusText(session);
  if ($('status').textContent !== status) $('status').textContent = status;
  $('people').replaceChildren(...(session?.people ?? []).map((p) => renderPerson(session, p, live)));
  $('auto-csv').checked = all.autoCsv ?? true;
  $('export').disabled = !session;
  // A lista em andamento seria regravada em segundos pela aba do Meet.
  $('delete').disabled = !session || live;
  $('delete').title = live ? 'Disponível depois que a reunião terminar' : '';
}

$('accept').addEventListener('click', () => {
  chrome.storage.local.set({ consentAt: Date.now() });
});

$('sessions').addEventListener('change', (event) => {
  selectedKey = event.target.value;
  render();
});

$('export').addEventListener('click', () => {
  const session = selected();
  const link = document.createElement('a');
  link.href = URL.createObjectURL(new Blob([Attendance.toCsv(session, isLive(session))], { type: 'text/csv;charset=utf-8' }));
  link.download = Attendance.fileName(session);
  link.click();
  setTimeout(() => URL.revokeObjectURL(link.href), 1000);
});

$('auto-csv').addEventListener('change', (event) => {
  chrome.storage.local.set({ autoCsv: event.target.checked });
});

$('delete').addEventListener('click', async () => {
  if (!confirm('Apagar esta lista de presença? Não dá para desfazer.')) return;
  await chrome.storage.local.remove(selectedKey);
  render();
});

chrome.storage.onChanged.addListener(render);
render();
