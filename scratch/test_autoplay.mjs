import { spawn } from 'child_process';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const projectRoot = path.resolve(__dirname, '..');

async function main() {
  console.log('Testing 3-second autoplay transitions...');
  const serverProc = spawn('node', ['server/src/server.js'], {
    cwd: projectRoot,
    env: {
      ...process.env,
      PORT: '5088',
      NODE_ENV: 'production',
      SERVE_CLIENT: 'true',
    },
    stdio: ['ignore', 'pipe', 'pipe'],
  });

  await new Promise((r) => setTimeout(r, 3000));

  const chromePath = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
  const cdpPort = 9222;

  const chromeProc = spawn(chromePath, [
    '--headless=new',
    '--disable-gpu',
    `--remote-debugging-port=${cdpPort}`,
    '--window-size=1440,1080',
    'http://localhost:5088/',
  ]);

  let wsUrl = null;
  for (let i = 0; i < 20; i++) {
    await new Promise((r) => setTimeout(r, 300));
    try {
      const res = await fetch(`http://127.0.0.1:${cdpPort}/json/list`);
      const tabs = await res.json();
      if (tabs.length && tabs[0].webSocketDebuggerUrl) {
        wsUrl = tabs[0].webSocketDebuggerUrl;
        break;
      }
    } catch {}
  }

  const ws = new WebSocket(wsUrl);
  let msgId = 1;
  const pending = new Map();

  ws.onmessage = (event) => {
    const data = JSON.parse(event.data);
    if (data.id && pending.has(data.id)) {
      const { resolve, reject } = pending.get(data.id);
      pending.delete(data.id);
      if (data.error) reject(data.error);
      else resolve(data.result);
    }
  };

  await new Promise((resolve) => (ws.onopen = resolve));

  function send(method, params = {}) {
    const id = msgId++;
    return new Promise((resolve, reject) => {
      pending.set(id, { resolve, reject });
      ws.send(JSON.stringify({ id, method, params }));
    });
  }

  async function evalCode(expression) {
    const res = await send('Runtime.evaluate', {
      expression,
      returnByValue: true,
      awaitPromise: true,
    });
    return res.result?.value;
  }

  // Wait 1.5s after initial page render
  await new Promise((r) => setTimeout(r, 1500));
  const t0 = await evalCode(`document.querySelector('section[aria-label*="Academic"] h1')?.textContent?.trim()`);
  console.log('Slide at t=1.5s:', t0);

  // Wait 3.2s for first auto advance
  await new Promise((r) => setTimeout(r, 3200));
  const t1 = await evalCode(`document.querySelector('section[aria-label*="Academic"] h1')?.textContent?.trim()`);
  console.log('Slide at t=4.7s (auto-advanced):', t1);

  // Wait another 3.2s for second auto advance
  await new Promise((r) => setTimeout(r, 3200));
  const t2 = await evalCode(`document.querySelector('section[aria-label*="Academic"] h1')?.textContent?.trim()`);
  console.log('Slide at t=7.9s (auto-advanced):', t2);

  const passed = t0 !== t1 && t1 !== t2;
  console.log('Autoplay 3-second cycle verification passed:', passed);

  ws.close();
  chromeProc.kill();
  serverProc.kill();
}

main().catch(console.error);
