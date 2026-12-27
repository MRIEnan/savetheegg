// live গেম সার্ভার। গেমের পাতাও এখান থেকেই দেওয়া যায়, তাই এক কমান্ডেই নিজের কম্পিউটারে খেলা যায়
const path = require('path'), http = require('http'), express = require('express');
const { Server } = require('@colyseus/core'), { WebSocketTransport } = require('@colyseus/ws-transport'), { Yard, stats } = require('./yard.js'), { api, useRooms } = require('./api.js'), Seen = require('./seen.js');
const port = +process.env.PORT || 2567, began = Date.now();
// নিজের কম্পিউটারে চালালে একই Wi-Fi-র ফোনের জন্য ঠিকানা। Render-এ এটা দেওয়া হয় না
const lan = () => { const a = Object.values(require('os').networkInterfaces()).flat().find(i => i.family === 'IPv4' && !i.internal && /^(192\.168|10)\./.test(i.address)); return process.env.RENDER || !a ? {} : { lan: `http://${a.address}:${port}` }; };
const server = new Server({
  greet: false, transport: new WebSocketTransport({ server: http.createServer(), pingInterval: 3000, pingMaxRetries: 2, maxPayload: 4096 }),
  express: app => {
    app.disable('x-powered-by');
    // ১০ মিনিট পরপর টোকা এখানে আসবে। ডেটাবেস এখানে কখনো ছোঁয়া যাবে না
    app.get('/health', (q, r) => r.set({ 'Cache-Control': 'no-store', 'Access-Control-Allow-Origin': '*' }).json({ ok: true, up: Math.round((Date.now() - began) / 1000), ...stats(), ...lan() }));
    // গেম নতুন ঠিকানায় গেলে পুরোনো service-এ MOVED_TO বসালে সব লিংক (ঘরের কোডসহ) নতুন ঠিকানায় যায়
    const moved = (process.env.MOVED_TO || '').replace(/\/+$/, ''); if (/^https:\/\/[\w.-]+$/.test(moved)) app.use((q, r, next) => q.method === 'GET' && !q.path.startsWith('/api') ? r.redirect(302, moved + '/' + q.originalUrl.replace(/^\/+/, '')) : next());
    app.set('trust proxy', 1); app.use('/api', api);
    app.use(express.static(path.join(__dirname, '..', 'game'), { setHeaders: r => r.setHeader('Cache-Control', 'no-cache') }));
  }
});
server.define('yard', Yard); useRooms(() => stats().rooms); server.onShutdown(() => Seen.flush()); // বন্ধ হওয়ার আগে জমা হিসাব তুলে রাখে
server.listen(port).then(() => console.log('Save the Egg! is running: http://localhost:' + port), e => { console.error(e); process.exit(1); });
