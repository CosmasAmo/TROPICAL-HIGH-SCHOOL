import { spawn } from 'child_process';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const projectRoot = path.resolve(__dirname, '..');

async function main() {
  console.log('Testing smooth text transition in hero slider...');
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

  await new Promise((r) => setTimeout(r, 2000));

  // Trigger manual slide transition and observe transition frames
  console.log('Triggering slide change via Next button...');
  await evalCode(`document.querySelector('button[aria-label="Next pathway slide"]').click()`);

  // Sample opacity and transform at intervals: 100ms, 300ms, 600ms, 900ms
  const samples = [];
  const times = [100, 300, 600, 900, 1200];
  let elapsed = 0;

  for (const t of times) {
    await new Promise((r) => setTimeout(r, t - elapsed));
    elapsed = t;
    const state = await evalCode(`(() => {
      const h1 = document.querySelector('section[aria-label*="Academic"] h1');
      const textContainer = h1?.closest('[style*="opacity"], [style*="transform"]');
      const computed = textContainer ? window.getComputedStyle(textContainer) : null;
      return {
        t: ${t},
        h1Text: h1?.textContent?.slice(0, 35),
        opacity: computed?.opacity,
        transform: computed?.transform,
      };
    })()`);
    samples.push(state);
  }

  console.log('Transition Samples:');
  console.table(samples);

  ws.close();
  chromeProc.kill();
  serverProc.kill();
  console.log('Smooth transition verification complete.');
}

main().catch(console.error);
