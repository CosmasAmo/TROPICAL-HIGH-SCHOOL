import { spawn } from 'child_process';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const projectRoot = path.resolve(__dirname, '..');

async function main() {
  console.log('Starting server for updated slider verification...');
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

  if (!wsUrl) {
    console.error('Failed to get Chrome WebSocket URL');
    chromeProc.kill();
    serverProc.kill();
    process.exit(1);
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

  // Wait 2.5 seconds for page load and initial image load
  await new Promise((r) => setTimeout(r, 2500));

  async function evalCode(expression) {
    const res = await send('Runtime.evaluate', {
      expression,
      returnByValue: true,
      awaitPromise: true,
    });
    return res.result?.value;
  }

  const domCheck = await evalCode(`(() => {
    const section = document.querySelector('section[aria-label*="Academic"]');
    const img = section?.querySelector('img');
    const h1 = section?.querySelector('h1');
    return {
      sectionHeight: section?.offsetHeight,
      imgSrc: img?.src,
      imgNaturalWidth: img?.naturalWidth,
      imgComplete: img?.complete,
      h1: h1?.textContent?.trim()
    };
  })()`);
  console.log('DOM Check on Slide 1:', domCheck);

  const res = await send('Page.captureScreenshot', { format: 'png' });
  const buffer = Buffer.from(res.data, 'base64');
  const outPath = path.resolve(__dirname, 'hero_slider_clean.png');
  fs.writeFileSync(outPath, buffer);
  console.log(`Saved screenshot: ${outPath} (${buffer.length} bytes)`);

  ws.close();
  chromeProc.kill();
  serverProc.kill();
}

main().catch(console.error);
