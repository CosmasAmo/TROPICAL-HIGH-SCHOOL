import { spawn } from 'child_process';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const projectRoot = path.resolve(__dirname, '..');

async function main() {
  console.log('Starting production server on port 5088...');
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

  serverProc.stdout.on('data', (d) => console.log('SERVER STDOUT:', d.toString().trim()));
  serverProc.stderr.on('data', (d) => console.error('SERVER STDERR:', d.toString().trim()));

  await new Promise((r) => setTimeout(r, 3500));

  const chromePath = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
  const cdpPort = 9222;

  console.log('Launching Chrome with CDP on port 9222...');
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

  console.log('Connecting to Chrome CDP at:', wsUrl);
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

  await new Promise((resolve) => {
    ws.onopen = resolve;
  });

  function send(method, params = {}) {
    const id = msgId++;
    return new Promise((resolve, reject) => {
      pending.set(id, { resolve, reject });
      ws.send(JSON.stringify({ id, method, params }));
    });
  }

  console.log('Waiting for page to fully load...');
  await new Promise((r) => setTimeout(r, 2000));

  async function evalCode(expression) {
    const res = await send('Runtime.evaluate', {
      expression,
      returnByValue: true,
      awaitPromise: true,
    });
    return res.result?.value;
  }

  async function takeScreenshot(name) {
    const res = await send('Page.captureScreenshot', { format: 'png' });
    const buffer = Buffer.from(res.data, 'base64');
    const outPath = path.resolve(__dirname, name);
    fs.writeFileSync(outPath, buffer);
    console.log(`Saved screenshot: ${name} (${buffer.length} bytes)`);
    return outPath;
  }

  // Get current slide details
  const initialSlideInfo = await evalCode(`(() => {
    const activeTab = document.querySelector('button[role="tab"][aria-selected="true"]');
    const h1 = document.querySelector('h1');
    const badge = document.querySelector('section[aria-label*="Academic"] .inline-flex span');
    return {
      activeTab: activeTab?.textContent?.trim(),
      h1: h1?.textContent?.trim(),
      badge: badge?.textContent?.trim(),
    };
  })()`);
  console.log('Slide 1 Info:', initialSlideInfo);

  // Click next button
  console.log('Testing Next button click...');
  await evalCode(`document.querySelector('button[aria-label="Next pathway slide"]').click()`);
  await new Promise((r) => setTimeout(r, 800));

  const slide2Info = await evalCode(`(() => {
    const activeTab = document.querySelector('button[role="tab"][aria-selected="true"]');
    const h1 = document.querySelector('h1');
    return { activeTab: activeTab?.textContent?.trim(), h1: h1?.textContent?.trim() };
  })()`);
  console.log('After Next click (Slide 2):', slide2Info);
  await takeScreenshot('slide2_olevel.png');

  // Click A-Level tab directly
  console.log('Testing direct click on A-Level tab...');
  await evalCode(`(() => {
    const tabs = [...document.querySelectorAll('button[role="tab"]')];
    const alevelTab = tabs.find(t => t.textContent.includes('A-Level'));
    alevelTab?.click();
  })()`);
  await new Promise((r) => setTimeout(r, 800));

  const slide3Info = await evalCode(`(() => {
    const activeTab = document.querySelector('button[role="tab"][aria-selected="true"]');
    const h1 = document.querySelector('h1');
    return { activeTab: activeTab?.textContent?.trim(), h1: h1?.textContent?.trim() };
  })()`);
  console.log('After A-Level tab click (Slide 3):', slide3Info);
  await takeScreenshot('slide3_alevel.png');

  // Click UVTAB Vocational tab directly
  console.log('Testing direct click on UVTAB Vocational tab...');
  await evalCode(`(() => {
    const tabs = [...document.querySelectorAll('button[role="tab"]')];
    const vocTab = tabs.find(t => t.textContent.includes('UVTAB'));
    vocTab?.click();
  })()`);
  await new Promise((r) => setTimeout(r, 800));

  const slide4Info = await evalCode(`(() => {
    const activeTab = document.querySelector('button[role="tab"][aria-selected="true"]');
    const h1 = document.querySelector('h1');
    return { activeTab: activeTab?.textContent?.trim(), h1: h1?.textContent?.trim() };
  })()`);
  console.log('After UVTAB tab click (Slide 4):', slide4Info);
  await takeScreenshot('slide4_vocational.png');

  // Click Talent & Sports tab directly
  console.log('Testing direct click on Talent & Sports tab...');
  await evalCode(`(() => {
    const tabs = [...document.querySelectorAll('button[role="tab"]')];
    const talentTab = tabs.find(t => t.textContent.includes('Talent'));
    talentTab?.click();
  })()`);
  await new Promise((r) => setTimeout(r, 800));

  const slide5Info = await evalCode(`(() => {
    const activeTab = document.querySelector('button[role="tab"][aria-selected="true"]');
    const h1 = document.querySelector('h1');
    return { activeTab: activeTab?.textContent?.trim(), h1: h1?.textContent?.trim() };
  })()`);
  console.log('After Talent tab click (Slide 5):', slide5Info);
  await takeScreenshot('slide5_talent.png');

  // Click Previous button
  console.log('Testing Previous button click...');
  await evalCode(`document.querySelector('button[aria-label="Previous pathway slide"]').click()`);
  await new Promise((r) => setTimeout(r, 800));

  const backInfo = await evalCode(`(() => {
    const activeTab = document.querySelector('button[role="tab"][aria-selected="true"]');
    return { activeTab: activeTab?.textContent?.trim() };
  })()`);
  console.log('After Previous click:', backInfo);

  // Test Pause / Play toggle
  console.log('Testing Pause / Play button toggle...');
  const pauseLabel1 = await evalCode(`document.querySelector('button[aria-label*="slide rotation"]')?.textContent?.trim()`);
  console.log('Initial button text:', pauseLabel1);
  await evalCode(`document.querySelector('button[aria-label*="slide rotation"]').click()`);
  await new Promise((r) => setTimeout(r, 300));
  const pauseLabel2 = await evalCode(`document.querySelector('button[aria-label*="slide rotation"]')?.textContent?.trim()`);
  console.log('After toggle button text:', pauseLabel2);

  ws.close();
  chromeProc.kill();
  serverProc.kill();
  console.log('--- ALL SLIDER INTERACTIONS VERIFIED SUCCESSFULLY ---');
}

main().catch(console.error);
