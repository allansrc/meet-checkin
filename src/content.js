(function () {
  const TICK_MS = 5000;
  let session = null;
  let busy = false;
  let reading = false;

  async function openSession(code, now) {
    const all = await chrome.storage.local.get(null);
    const sessions = Object.keys(all).filter((k) => k.startsWith(Attendance.PREFIX)).map((k) => all[k]);
    const previous = Attendance.findResumable(sessions, code, now);
    if (!previous) return Attendance.createSession(code, now);
    Attendance.closeOpenIntervals(previous);
    return previous;
  }

  async function tick() {
    // A extensão foi recarregada ou removida: este script ficou órfão.
    if (!chrome.runtime?.id) return clearInterval(timer);
    if (busy) return;
    busy = true;
    try {
      const { consentAt } = await chrome.storage.local.get('consentAt');
      if (!consentAt) return await chrome.runtime.sendMessage({ type: 'consent-needed' });
      const code = MeetDom.meetingCode(location.pathname);
      const { people, panelOpen, complete } = MeetDom.readParticipants(document);
      if (!code || people.length === 0) {
        if (reading) await chrome.runtime.sendMessage({ type: 'idle' });
        reading = false;
        return;
      }
      const now = Date.now();
      if (session?.code !== code) session = await openSession(code, now);
      Attendance.update(session, people, complete, now);
      session.complete = complete;
      await chrome.storage.local.set({ [session.key]: session });
      reading = true;
      await chrome.runtime.sendMessage({ type: 'reading', key: session.key, panelOpen });
    } catch (error) {
      console.warn('[Check-in Check-out]', error);
    } finally {
      busy = false;
    }
  }

  const timer = setInterval(tick, TICK_MS);
  tick();
})();
