// Regras de presença, sem DOM nem APIs do Chrome (também usadas nos testes).
(function (root) {
  const PREFIX = 'session:';
  // Voltar à mesma sala dentro deste prazo continua a mesma lista.
  const RESUME_MS = 30 * 60 * 1000;
  // Tolerância antes de marcar saída: o Meet redesenha a lista às vezes.
  const LEAVE_GRACE_MS = 15 * 1000;

  function createSession(code, now) {
    return { key: `${PREFIX}${code}:${now}`, code, startedAt: now, updatedAt: now, people: [] };
  }

  function findResumable(sessions, code, now) {
    return sessions
      .filter((s) => s.code === code && now - s.updatedAt < RESUME_MS)
      .sort((a, b) => b.updatedAt - a.updatedAt)[0];
  }

  function markLeft(person) {
    if (!person.present) return;
    person.totalMs += person.lastSeen - person.since;
    person.present = false;
  }

  // Encerra os intervalos abertos, para não contar o tempo sem observação.
  function closeOpenIntervals(session) {
    session.people.forEach(markLeft);
  }

  // `complete` indica que `seen` é a lista inteira. Só então ausência é saída:
  // sem o painel de pessoas, o Meet mostra apenas parte dos participantes.
  function update(session, seen, complete, now) {
    for (const { id, name } of seen) {
      let person =
        session.people.find((p) => p.ids.includes(id)) ||
        // Quem sai e volta recebe outro id; homônimos simultâneos ficam separados.
        session.people.find((p) => !p.present && p.name === name);
      if (!person) {
        person = { name, ids: [], firstSeen: now, lastSeen: now, since: now, totalMs: 0, present: true };
        session.people.push(person);
      }
      if (!person.ids.includes(id)) person.ids.push(id);
      if (!person.present) {
        person.present = true;
        person.since = now;
      }
      person.name = name;
      person.lastSeen = now;
    }
    if (complete) {
      session.people.filter((p) => now - p.lastSeen >= LEAVE_GRACE_MS).forEach(markLeft);
    }
    session.updatedAt = now;
  }

  function minutes(person) {
    const open = person.present ? person.lastSeen - person.since : 0;
    return Math.round((person.totalMs + open) / 60000);
  }

  function csvCell(value) {
    let text = String(value);
    // Nomes vêm de terceiros: impede que a planilha os execute como fórmula.
    if (/^[=+\-@\t\r]/.test(text)) text = `'${text}`;
    return /[";\r\n]/.test(text) ? `"${text.replace(/"/g, '""')}"` : text;
  }

  // Ponto e vírgula e BOM: abre certo no Excel em português.
  function toCsv(session) {
    const date = (ms) => new Date(ms).toLocaleDateString('pt-BR');
    const time = (ms) => new Date(ms).toLocaleTimeString('pt-BR');
    const rows = session.people.map((p) => [
      p.name, session.code, date(p.firstSeen), time(p.firstSeen), time(p.lastSeen), minutes(p),
    ]);
    const header = ['Nome', 'Reunião', 'Data', 'Entrada', 'Visto por último', 'Minutos'];
    return '\uFEFF' + [header, ...rows].map((r) => r.map(csvCell).join(';')).join('\r\n') + '\r\n';
  }

  const api = { PREFIX, createSession, findResumable, closeOpenIntervals, update, minutes, toCsv };
  root.Attendance = api;
  if (typeof module !== 'undefined') module.exports = api;
})(globalThis);
