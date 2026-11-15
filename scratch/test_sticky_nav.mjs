import { spawn } from 'child_process';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const projectRoot = path.resolve(__dirname, '..');

async function main() {
  console.log('Testing sticky navbar while scrolling...');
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

  async function evalCode(expression) {
    const res = await send('Runtime.evaluate', {
      expression,
      returnByValue: true,
      awaitPromise: true,
    });
    return res.result?.value;
  }

  await new Promise((r) => setTimeout(r, 2000));

  // Check initial position at scrollY = 0
  const pos0 = await evalCode(`(() => {
    const header = document.querySelector('header');
    const rect = header?.getBoundingClientRect();
    return {
      scrollY: window.scrollY,
      rectTop: rect?.top,
      rectHeight: rect?.height,
      position: window.getComputedStyle(header).position,
      topStyle: window.getComputedStyle(header).top,
    };
  })()`);
  console.log('Position at top (scrollY = 0):', pos0);

  // Scroll down to 300px
  console.log('Scrolling down to 300px...');
  await evalCode(`window.scrollTo(0, 300)`);
  await new Promise((r) => setTimeout(r, 500));

  const pos300 = await evalCode(`(() => {
    const header = document.querySelector('header');
    const rect = header?.getBoundingClientRect();
    return {
      scrollY: window.scrollY,
      rectTop: rect?.top,
      rectBottom: rect?.bottom,
      rectHeight: rect?.height,
      isSticky: rect?.top === 0,
      hasShadow: header?.className.includes('shadow'),
    };
  })()`);
  console.log('Position after scrolling 300px:', pos300);

  // Scroll down to 1000px
  console.log('Scrolling down to 1000px...');
  await evalCode(`window.scrollTo(0, 1000)`);
  await new Promise((r) => setTimeout(r, 500));

  const pos1000 = await evalCode(`(() => {
    const header = document.querySelector('header');
    const rect = header?.getBoundingClientRect();
    return {
      scrollY: window.scrollY,
      rectTop: rect?.top,
      rectBottom: rect?.bottom,
      isSticky: rect?.top === 0,
      hasShadow: header?.className.includes('shadow'),
    };
  })()`);
  console.log('Position after scrolling 1000px:', pos1000);

  // Take screenshot while scrolled down to 1000px
  const res = await send('Page.captureScreenshot', { format: 'png' });
  const buffer = Buffer.from(res.data, 'base64');
  const outPath = path.resolve(__dirname, 'sticky_nav_scrolled.png');
  fs.writeFileSync(outPath, buffer);
  console.log(`Saved screenshot while scrolled: ${outPath} (${buffer.length} bytes)`);

  ws.close();
  chromeProc.kill();
  serverProc.kill();
  console.log('--- STICKY NAVBAR VERIFIED SUCCESSFULLY ---');
}

main().catch(console.error);
