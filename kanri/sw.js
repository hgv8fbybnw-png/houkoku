// 管理の画面の通知を受け取る所（2026-12-21 チャット。app/sw.js と同じ作り）。合図には中身がないので、届いたら裏側（受付の Apps Script）に中身を聞きにいく
var API = 'https://script.google.com/macros/s/AKfycbxJLZ1uFbm4xQIML9q7rDRLoxX8nmCPPMeRNa-btgZhBKPspeotu8Dzsvyyz6pV1UHnmA/exec';
self.addEventListener('install', function () { self.skipWaiting(); });
self.addEventListener('activate', function (e) { e.waitUntil(self.clients.claim()); });
self.addEventListener('push', function (e) {
  e.waitUntil((async function () {
    var d = {};
    try {
      var s = await self.registration.pushManager.getSubscription();
      var r = await fetch(API, { method: 'POST', body: JSON.stringify({ app: 1, a: 'mita', ep: s ? s.endpoint : '' }) });
      d = await r.json();
    } catch (er) { d = {}; }
    var n = d.n || {};
    await self.registration.showNotification(n.t || '無料案件集 管理', {
      body: n.b || '新しいお知らせがあります', tag: n.id || 'cq', data: n.u || './', icon: '../app/icon-192.png', badge: '../app/icon-192.png'
    });
    try {
      if (Number.isInteger(d.badge) && self.navigator.setAppBadge) { if (d.badge) await self.navigator.setAppBadge(d.badge); else await self.navigator.clearAppBadge(); }
    } catch (er) {}
    var ws = await self.clients.matchAll({ type: 'window', includeUncontrolled: true });
    ws.forEach(function (w) { w.postMessage({ pushed: 1 }); });
  })());
});
self.addEventListener('notificationclick', function (e) {
  e.notification.close();
  var go = String(e.notification.data || './');
  e.waitUntil((async function () {
    var ws = (await self.clients.matchAll({ type: 'window', includeUncontrolled: true })).filter(function (w) { return w.url.indexOf('/kanri/') >= 0; });   // 管理の画面の窓だけ
    if (ws.length) { await ws[0].focus(); ws[0].postMessage({ go: go }); }
    else await self.clients.openWindow(go);
  })());
});
