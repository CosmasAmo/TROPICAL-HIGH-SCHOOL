import { spawn } from 'child_process';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const projectRoot = path.resolve(__dirname, '..');

async function testScreenshot() {
  console.log('Starting server on port 5088 for visual screenshot verification...');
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

  serverProc.stdout.on('data', (d) => console.log('STDOUT:', d.toString().trim()));
  serverProc.stderr.on('data', (d) => console.error('STDERR:', d.toString().trim()));

  // Wait for server to listen
  await new Promise((r) => setTimeout(r, 4000));

  const chromePath = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
  const screenshotPath = path.resolve(__dirname, 'hero_slider.png');

  console.log('Running Chrome headless to capture hero slider...');
  const chromeProc = spawn(chromePath, [
    '--headless=new',
    '--disable-gpu',
    '--hide-scrollbars',
    '--virtual-time-budget=4000',
    '--window-size=1440,1080',
    `--screenshot=${screenshotPath}`,
    'http://localhost:5088/',
  ]);

  await new Promise((resolve) => {
    chromeProc.on('close', resolve);
  });

  serverProc.kill();
  console.log('Server stopped.');

  if (fs.existsSync(screenshotPath)) {
    const stats = fs.statSync(screenshotPath);
    console.log(`Screenshot captured successfully: ${screenshotPath} (${stats.size} bytes)`);
  } else {
    console.error('Screenshot was not generated.');
  }
}

testScreenshot();
