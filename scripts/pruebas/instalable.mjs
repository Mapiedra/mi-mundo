// Pregunta a Edge (Chromium) si una web es instalable y si su manifest tiene errores.
// Uso: (con Edge abierto en modo depuración, puerto 9333) node --experimental-websocket scripts/pruebas/instalable.mjs <url>
const url = process.argv[2];
const t = await (await fetch(`http://127.0.0.1:9333/json/new?${encodeURIComponent(url)}`, { method: 'PUT' })).json();
const ws = new WebSocket(t.webSocketDebuggerUrl);
let id = 0; const pend = new Map();
ws.onmessage = (e) => { const m = JSON.parse(e.data); if (m.id && pend.has(m.id)) { pend.get(m.id)(m); pend.delete(m.id); } };
await new Promise((r) => (ws.onopen = r));
const send = (method, params = {}) => new Promise((r) => { const i = ++id; pend.set(i, r); ws.send(JSON.stringify({ id: i, method, params })); });
await send('Page.enable');
await new Promise((r) => setTimeout(r, 6000));
const man = await send('Page.getAppManifest');
const inst = await send('Page.getInstallabilityErrors');
console.log(url, '· manifest:', JSON.stringify(man.result?.errors || man.error), '· instalación:', JSON.stringify(inst.result?.installabilityErrors || inst.error));
ws.close(); process.exit(0);
