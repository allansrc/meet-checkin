importScripts('attendance.js');

const PENDING = 'pending:';
// Sem leituras por este tempo, a reunião acabou: você saiu ou fechou a aba.
// Precisa passar de 1 min, o ritmo dos timers em abas em segundo plano.
const END_MINUTES = 1.5;

async function showWarning(tabId, warning) {
  await chrome.action.setBadgeBackgroundColor({ tabId, color: '#b3261e' });
  await chrome.action.setBadgeText({ tabId, text: warning ? '!' : '' });
  await chrome.action.setTitle({ tabId, title: warning || chrome.runtime.getManifest().name });
}

async function exportPending(pendingKey) {
  const key = pendingKey.slice(PENDING.length);
  const { [key]: session, autoCsv = true } = await chrome.storage.local.get([key, 'autoCsv']);
  if (session && autoCsv) {
    await chrome.downloads.download({
      url: 'data:text/csv;charset=utf-8,' + encodeURIComponent(Attendance.toCsv(session)),
      filename: Attendance.fileName(session),
      // Quem volta à mesma reunião gera a lista completa sobre a parcial.
      conflictAction: 'overwrite',
    });
  }
  await chrome.storage.local.remove(pendingKey);
}

chrome.runtime.onMessage.addListener((message, sender) => {
  const tabId = sender.tab?.id;
  if (tabId === undefined) return;
  if (message.type === 'reading') {
    const pendingKey = PENDING + message.key;
    // Cada leitura adia o alarme; ele só dispara quando elas param.
    chrome.alarms.create(pendingKey, { delayInMinutes: END_MINUTES });
    chrome.storage.local.set({ [pendingKey]: true });
  }
  let warning = '';
  if (message.type === 'consent-needed') warning = 'Clique para ativar o registro de presença';
  if (message.type === 'reading' && !message.panelOpen) {
    warning = 'Abra o painel Pessoas no Meet para registrar as saídas';
  }
  // A aba pode ter fechado enquanto a mensagem chegava.
  showWarning(tabId, warning).catch(() => {});
});

chrome.alarms.onAlarm.addListener((alarm) => {
  if (alarm.name.startsWith(PENDING)) return exportPending(alarm.name);
});

// Nada é registrado antes do aceite; ao instalar, ele é apresentado em uma aba.
chrome.runtime.onInstalled.addListener(async () => {
  const { consentAt } = await chrome.storage.local.get('consentAt');
  if (!consentAt) await chrome.tabs.create({ url: chrome.runtime.getURL('src/popup.html') });
});

// O Chrome foi fechado antes de o alarme disparar.
chrome.runtime.onStartup.addListener(async () => {
  const all = await chrome.storage.local.get(null);
  for (const key of Object.keys(all).filter((k) => k.startsWith(PENDING))) await exportPending(key);
});
