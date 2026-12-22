// Tudo que depende do HTML do Meet fica aqui. O Meet não documenta sua
// estrutura: se a captura parar de funcionar, este é o arquivo a ajustar.
(function (root) {
  const ITEM = '[role="listitem"][data-participant-id]';
  const PRESENTATION = /\b(presentation|presenting|apresentação|apresentando)\b/i;
  const SELF_SUFFIX = /\s*\((you|você)\)\s*$/i;

  const clean = (text) => (text || '').replace(/\s+/g, ' ').trim().replace(SELF_SUFFIX, '');

  function meetingCode(pathname) {
    const match = pathname.match(/^\/([a-z]{3}-[a-z]{4}-[a-z]{3})(?:\/|$)/);
    return match ? match[1] : null;
  }

  function nameOf(el) {
    const label = el.getAttribute('role') === 'listitem' ? el.getAttribute('aria-label') : '';
    return clean(label) || clean(el.querySelector('.notranslate')?.textContent);
  }

  function readParticipants(doc) {
    const byId = new Map();
    // O painel vem primeiro: seu nome é mais confiável que o do vídeo.
    const nodes = [...doc.querySelectorAll(ITEM), ...doc.querySelectorAll('[data-participant-id]')];
    for (const el of nodes) {
      const id = el.getAttribute('data-participant-id');
      if (!id || byId.has(id) || PRESENTATION.test(el.innerText || '')) continue;
      const name = nameOf(el);
      if (name) byId.set(id, { id, name });
    }
    // Uma busca digitada no painel filtra a lista, que deixa de ser completa.
    const searching = [...doc.querySelectorAll('input[type="text"], input[type="search"]')].some((i) => i.value);
    return { people: [...byId.values()], complete: !!doc.querySelector(ITEM) && !searching };
  }

  root.MeetDom = { meetingCode, readParticipants };
})(globalThis);
