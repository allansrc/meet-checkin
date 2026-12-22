// Tudo que depende do HTML do Meet fica aqui. O Meet não documenta sua
// estrutura: se a captura parar de funcionar, este é o arquivo a ajustar.
(function (root) {
  const ITEM = '[role="listitem"][data-participant-id]';
  const PRESENTATION = /\b(presentation|presenting|apresentação|apresentando)\b/i;
  const SELF_SUFFIX = /\s*\((you|você)\)\s*$/i;

  // Os ícones do Meet são texto (ex.: "frame_person") desenhado por uma fonte.
  const ICON = 'i, [class*="google-symbols"], [class*="material-icons"], [class*="material-symbols"]';
  const ICON_NAME = /^[a-z0-9]+(_[a-z0-9]+)+$/;

  function clean(text) {
    const name = (text || '').replace(/\s+/g, ' ').trim().replace(SELF_SUFFIX, '');
    return ICON_NAME.test(name) ? '' : name;
  }

  function textWithoutIcons(el) {
    if (el.closest(ICON)) return '';
    const copy = el.cloneNode(true);
    copy.querySelectorAll(ICON).forEach((icon) => icon.remove());
    return copy.textContent;
  }

  function meetingCode(pathname) {
    const match = pathname.match(/^\/([a-z]{3}-[a-z]{4}-[a-z]{3})(?:\/|$)/);
    return match ? match[1] : null;
  }

  function nameOf(el) {
    const label = el.getAttribute('role') === 'listitem' ? el.getAttribute('aria-label') : '';
    if (clean(label)) return clean(label);
    // Sem nome ainda (o vídeo está carregando), a próxima leitura tenta de novo.
    return [...el.querySelectorAll('.notranslate')].map((n) => clean(textWithoutIcons(n))).find(Boolean) || '';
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
    const panelOpen = !!doc.querySelector(ITEM);
    return { people: [...byId.values()], panelOpen, complete: panelOpen && !searching };
  }

  root.MeetDom = { meetingCode, readParticipants, clean };
})(globalThis);
