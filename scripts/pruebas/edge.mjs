// Ayuda para las pruebas: abre Edge sin ventana y lo maneja por su puerto de depuración.
// Cada página arranca limpia, sin voz y con el azar fijado, para que las capturas de
// «antes» y «después» se puedan comparar píxel a píxel.
// Lo usan foto.mjs, trazos.mjs y juegos.mjs (con node --experimental-websocket).
import { spawn } from 'node:child_process';
import { mkdtemp, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const EDGE = process.env.EDGE || 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe';
export const BASE = process.env.BASE || 'http://localhost:5175/mi-mundo';
export const espera = (ms) => new Promise((r) => setTimeout(r, ms));

/** Conexión con el navegador o con una página. @param {string} url @param {(m: any) => void} [alAviso] */
async function conectar(url, alAviso) {
  const ws = new WebSocket(url);
  let id = 0;
  const pend = new Map();
  ws.onmessage = (e) => { const m = JSON.parse(e.data); if (m.id) { pend.get(m.id)?.(m); pend.delete(m.id); } else alAviso?.(m); };
  await new Promise((r) => { ws.onopen = r; });
  return { ws, send: (method, params = {}) => new Promise((r) => { const i = ++id; pend.set(i, r); ws.send(JSON.stringify({ id: i, method, params })); }) };
}

export async function abrirEdge(puerto = 9400 + Math.floor(Math.random() * 400)) {
  const perfil = await mkdtemp(join(tmpdir(), 'mm-edge-'));
  const proc = spawn(EDGE, ['--headless=new', '--disable-gpu', '--no-first-run', '--hide-scrollbars',
    '--disable-background-timer-throttling', '--disable-renderer-backgrounding', '--disable-backgrounding-occluded-windows', '--force-device-scale-factor=1',
    `--remote-debugging-port=${puerto}`, `--user-data-dir=${perfil}`, 'about:blank'], { stdio: 'ignore' });
  const raiz = `http://127.0.0.1:${puerto}`;
  let version;
  for (let i = 0; ; i++) {
    try { version = await (await fetch(`${raiz}/json/version`)).json(); break; } catch (e) { if (i > 60) throw e; await espera(250); }
  }

  // Cada página va en su propio contexto (su localStorage), para poder abrir varias a la vez
  const navegador = await conectar(version.webSocketDebuggerUrl);

  /**
   * @param {{ ancho?: number, alto?: number, dpr?: number, almacen?: Record<string, any>, semilla?: boolean, sinSW?: boolean }} [o]
   */
  async function pagina({ ancho = 1280, alto = 800, dpr = 1, almacen = {}, semilla = true, sinSW = true } = {}) {
    const { browserContextId } = (await navegador.send('Target.createBrowserContext')).result;
    const { targetId } = (await navegador.send('Target.createTarget', { url: 'about:blank', browserContextId, width: ancho, height: alto })).result;
    const errores = [];
    const { ws, send } = await conectar(`ws://127.0.0.1:${puerto}/devtools/page/${targetId}`, (m) => {
      if (m.method === 'Runtime.exceptionThrown') errores.push(m.params.exceptionDetails.exception?.description || m.params.exceptionDetails.text);
      if (m.method === 'Log.entryAdded' && m.params.entry.level === 'error') errores.push(`${m.params.entry.text} ${m.params.entry.url || ''}`);
    });
    const ev = async (expr) => {
      const r = (await send('Runtime.evaluate', { expression: `(async () => { ${expr} })()`, awaitPromise: true, returnByValue: true })).result;
      if (r?.exceptionDetails) throw new Error(r.exceptionDetails.exception?.description || r.exceptionDetails.text);
      return r?.result?.value;
    };
    await send('Page.enable'); await send('Runtime.enable'); await send('Log.enable'); await send('Network.enable');
    if (sinSW) await send('Network.setBypassServiceWorker', { bypass: true });
    await send('Emulation.setDeviceMetricsOverride', { width: ancho, height: alto, deviceScaleFactor: dpr, mobile: false });
    await send('Page.addScriptToEvaluateOnNewDocument', { source: `
      ${semilla ? `{ let s = 7; Math.random = () => { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646; }; }` : ''}
      // Voz de mentira: apunta lo que se dice y termina enseguida
      window.__dicho = [];
      if (window.speechSynthesis) speechSynthesis.speak = (u) => { if (u.text.trim()) window.__dicho.push(u.text); setTimeout(() => u.onend?.(), 5); };
      ${sinSW ? `if (navigator.serviceWorker) navigator.serviceWorker.register = () => Promise.reject(new Error('prueba'));` : ''}
      if (location.origin !== 'null' && !sessionStorage.getItem('__listo')) {
        sessionStorage.setItem('__listo', '1');
        for (const [k, v] of Object.entries(${JSON.stringify(almacen)})) localStorage.setItem(k, JSON.stringify(v));
      }` });
    return {
      send, ev, errores,
      async ir(url, ms = 900) {
        await send('Page.navigate', { url: 'about:blank' });
        await send('Page.navigate', { url: url.startsWith('http') ? url : `${BASE}/${url}` });
        for (let i = 0; i < 60; i++) { await espera(100); if (await ev(`return document.readyState === 'complete' && !!document.querySelector('main')?.childElementCount`).catch(() => false)) break; }
        await espera(ms);
      },
      async foto() { return Buffer.from((await send('Page.captureScreenshot', { format: 'png' })).result.data, 'base64'); },
      async cerrar() { ws.close(); await navegador.send('Target.disposeBrowserContext', { browserContextId }); },
    };
  }

  return {
    raiz, pagina,
    async cerrar() { proc.kill(); await espera(600); await rm(perfil, { recursive: true, force: true }).catch(() => {}); },
  };
}
