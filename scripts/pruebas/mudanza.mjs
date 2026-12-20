// Simula un dispositivo con las versiones viejas guardadas y comprueba la mudanza:
// el SW de despedida borra solo las cachés viejas, se da de baja y no toca Mi Mundo ni los premios.
// Uso: (Edge con --remote-debugging-port=9333) node --experimental-websocket scripts/pruebas/mudanza.mjs
const BASE = 'https://mapiedra.github.io';
const t = await (await fetch(`http://127.0.0.1:9333/json/new?${encodeURIComponent(BASE + '/mi-mundo/')}`, { method: 'PUT' })).json();
const ws = new WebSocket(t.webSocketDebuggerUrl);
let id = 0; const pend = new Map();
ws.onmessage = (e) => { const m = JSON.parse(e.data); if (m.id && pend.has(m.id)) { pend.get(m.id)(m); pend.delete(m.id); } };
await new Promise((r) => (ws.onopen = r));
const send = (method, params = {}) => new Promise((r) => { const i = ++id; pend.set(i, r); ws.send(JSON.stringify({ id: i, method, params })); });
const ev = async (expr) => (await send('Runtime.evaluate', { expression: `(async () => { ${expr} })()`, awaitPromise: true, returnByValue: true })).result?.result?.value;
const ir = async (url, ms = 6000) => { await send('Page.navigate', { url }); await new Promise((r) => setTimeout(r, ms)); };
await send('Page.enable');
await new Promise((r) => setTimeout(r, 3000));
// 1. Premios guardados y nombre, como si ya se hubiera jugado.
await ev(`localStorage.setItem('mi-garage:v1', JSON.stringify({ stars: { seat: 3, audi: 1 } })); localStorage.setItem('mi-pasaporte:v1', JSON.stringify({ stars: { es: 2 } })); localStorage.setItem('mis-numeros:v1', JSON.stringify({ stars: { 7: 4 }, record: 23 })); localStorage.setItem('mi-mundo:v1', JSON.stringify({ nombre: 'Prueba' }));`);
// 2. Abrir Mi Mundo y los dos juegos nuevos para que se instalen sus SW y cachés.
await ir(BASE + '/mi-mundo/?captura', 9000);
await ir(BASE + '/mi-mundo/mi-garage/?captura', 6000);
await ir(BASE + '/mi-mundo/mi-pasaporte/?captura', 6000);
await ir(BASE + '/mi-mundo/mis-numeros/?captura', 6000);
console.log('nuevo:', JSON.stringify(await ev(`return { caches: await caches.keys(), sw: (await navigator.serviceWorker.getRegistrations()).map(r => r.scope.replace('${BASE}', '')) }`)));
// 3. Simular lo viejo: cachés v5/v4 y el SW de la dirección antigua.
await ev(`await (await caches.open('mi-garage-v5')).put('/mi-garage/x', new Response('viejo')); await (await caches.open('mi-pasaporte-v4')).put('/mi-pasaporte/x', new Response('viejo')); await (await caches.open('mis-numeros-v3')).put('/mis-numeros/x', new Response('viejo'));
  await navigator.serviceWorker.register('/mi-garage/sw.js', { scope: '/mi-garage/' }); await navigator.serviceWorker.register('/mi-pasaporte/sw.js', { scope: '/mi-pasaporte/' }); await navigator.serviceWorker.register('/mis-numeros/sw.js', { scope: '/mis-numeros/' });`);
await new Promise((r) => setTimeout(r, 6000));
console.log('tras despedida:', JSON.stringify(await ev(`return { caches: await caches.keys(), sw: (await navigator.serviceWorker.getRegistrations()).map(r => r.scope.replace('${BASE}', '')) }`)));
// 4. Abrir la dirección vieja con un juego y ver adónde llega; y una ruta inexistente (404).
await ir(BASE + '/mi-pasaporte/#/where', 5000);
console.log('vieja →', await ev(`return location.href`));
await ir(BASE + '/mi-garage/js/app.js#/memory', 5000);
console.log('404 →', await ev(`return location.href`));
await ir(BASE + '/mis-numeros/#/trace/7', 5000);
console.log('números →', await ev(`return location.href`));
// 5. Los premios siguen y el centro los cuenta.
await ir(BASE + '/mi-mundo/?captura', 5000);
console.log('centro:', JSON.stringify(await ev(`speechSynthesis.cancel(); return { titulo: document.title, premios: document.querySelector('.hello, main')?.innerText.match(/\\d+ premios?/)?.[0], g: localStorage.getItem('mi-garage:v1'), n: localStorage.getItem('mis-numeros:v1')?.slice(0, 40) }`)));
await ir(BASE + '/mi-mundo/mis-numeros/?captura', 4000);
console.log('números:', await ev(`return document.querySelector('.home-stars')?.textContent`));
ws.close(); process.exit(0);
