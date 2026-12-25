// Comprueba la pantalla «¡Vamos!» con toques reales: sale al abrir Mi Mundo y en cada juego suelto,
// pero no al pasar del centro a un juego ni al volver. Registra lo que dice la voz y si llegó a sonar.
// Uso: (Edge con --remote-debugging-port=9333) node --experimental-websocket scripts/pruebas/entrada.mjs [base]
const BASE = process.argv[2] || 'http://localhost:5175/mi-mundo';
const espera = (ms) => new Promise((r) => setTimeout(r, ms));
async function pestana() {
  const t = await (await fetch('http://127.0.0.1:9333/json/new?about:blank', { method: 'PUT' })).json();
  const ws = new WebSocket(t.webSocketDebuggerUrl);
  let id = 0; const pend = new Map();
  ws.onmessage = (e) => { const m = JSON.parse(e.data); if (pend.has(m.id)) { pend.get(m.id)(m); pend.delete(m.id); } };
  await new Promise((r) => { ws.onopen = r; });
  const send = (method, params = {}) => new Promise((r) => { const i = ++id; pend.set(i, r); ws.send(JSON.stringify({ id: i, method, params })); });
  await send('Page.enable');
  await send('Emulation.setDeviceMetricsOverride', { width: 1280, height: 800, deviceScaleFactor: 1, mobile: true });
  await send('Emulation.setTouchEmulationEnabled', { enabled: true });
  await send('Page.addScriptToEvaluateOnNewDocument', { source: `window.__voz = []; window.__err = [];
    addEventListener('error', (e) => __err.push(e.message)); addEventListener('unhandledrejection', (e) => __err.push(String(e.reason)));
    const habla = speechSynthesis.speak.bind(speechSynthesis);
    speechSynthesis.speak = (u) => { const r = { t: u.text, e: '-' }; if (u.text.trim()) __voz.push(r); u.addEventListener('start', () => { r.e = 'suena'; }); u.addEventListener('error', (e) => { if (r.e !== 'suena') r.e = e.error; }); habla(u); };` });
  const ev = async (expr) => (await send('Runtime.evaluate', { expression: expr, returnByValue: true, awaitPromise: true })).result?.result?.value;
  return {
    ev,
    ir: async (url) => { await send('Page.navigate', { url }); await espera(3500); },
    tocar: async (sel) => {
      const p = await ev(`(() => { const r = document.querySelector(${JSON.stringify(sel)}).getBoundingClientRect(); return { x: r.x + r.width / 2, y: r.y + r.height / 2 }; })()`);
      await send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [p] });
      await send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
      await espera(3500);
    },
    estado: async (paso) => console.log(paso.padEnd(34), JSON.stringify(await ev(`({ en: location.pathname + location.hash, vamos: !!document.querySelector('#start'), voz: __voz.map((v) => v.t + ' [' + v.e + ']'), completa: !!document.fullscreenElement, errores: __err })`))),
    cerrar: () => ws.close(),
  };
}
const a = await pestana();
await a.ir(`${BASE}/`);
await a.ev(`localStorage.setItem('mi-mundo:v1', JSON.stringify({ nombre: 'Prueba' }))`);
await a.ir(`${BASE}/?x`); await a.estado('Abrir Mi Mundo');
await a.tocar('#go'); await a.estado('Pulsar ¡Vamos!');
for (const juego of ['mi-garage', 'mi-pasaporte', 'mis-numeros', 'mis-letras', 'mis-palabras', 'mis-colores', 'mis-conceptos', 'mis-formas']) {
  await a.tocar(`a[href="${juego}/"]`); await a.estado(`Centro → ${juego}`);
  await a.tocar('.game-card'); await a.estado('  primer toque: un juego');
  await a.tocar('#home');
  await a.tocar('.mundo-btn'); await a.estado('  volver al centro');
}
a.cerrar();
const b = await pestana(); // otra pestaña: juego suelto
for (const juego of ['mi-garage', 'mi-pasaporte', 'mis-numeros', 'mis-letras', 'mis-palabras', 'mis-colores', 'mis-conceptos', 'mis-formas']) { await b.ir(`${BASE}/${juego}/`); await b.estado(`Suelto: ${juego}`); }
await b.tocar('#go'); await b.estado('  pulsar ¡Vamos!');
await b.tocar('.mundo-btn'); await b.estado('  de suelto a Mi Mundo');
process.exit(0);
