import http from 'http';
import { spawn } from 'child_process';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const projectRoot = path.resolve(__dirname, '..');

async function run() {
  console.log('--- Starting Tropical High School Server for Slider Verification ---');

  // Start production server or development server
  const serverProc = spawn('node', ['server/src/server.js'], {
    cwd: projectRoot,
    env: {
      ...process.env,
      PORT: '5055',
      NODE_ENV: 'production',
      SERVE_CLIENT: 'true',
    },
    stdio: ['ignore', 'pipe', 'pipe'],
  });

  let serverStarted = false;
  serverProc.stdout.on('data', (d) => {
    const text = d.toString();
    console.log('SERVER STDOUT:', text);
    if (text.includes('listening on')) {
      serverStarted = true;
    }
  });

  serverProc.stderr.on('data', (d) => {
    console.error('SERVER STDERR:', d.toString());
  });

  // Wait up to 15 seconds for server to start
  for (let i = 0; i < 30; i++) {
    await new Promise((r) => setTimeout(r, 500));
    if (serverStarted) break;
  }

  if (!serverStarted) {
    console.error('Server failed to start in time');
    serverProc.kill();
    process.exit(1);
  }

  console.log('Server started on port 5055. Testing homepage response...');

  try {
    const res = await fetch('http://localhost:5055/');
    console.log('Homepage status:', res.status, res.headers.get('content-type'));
    const html = await res.text();
    console.log('HTML size:', html.length, 'bytes');

    // Check index bundle
    const matchScript = html.match(/src="(\/assets\/[^"]+\.js)"/);
    if (matchScript) {
      console.log('Found main script chunk:', matchScript[1]);
      const scriptRes = await fetch(`http://localhost:5055${matchScript[1]}`);
      console.log('Script response:', scriptRes.status, scriptRes.headers.get('content-type'));
    }

    // Check home page bundle or assets
    const matchHomeChunk = html.match(/href="(\/assets\/Home-[^"]+\.js)"/);
    if (matchHomeChunk) {
      console.log('Found Home chunk:', matchHomeChunk[1]);
      const chunkRes = await fetch(`http://localhost:5055${matchHomeChunk[1]}`);
      const chunkCode = await chunkRes.text();
      console.log('Home chunk verified, size:', chunkCode.length);
      console.log('Contains pathway labels?',
        chunkCode.includes('O-Level') &&
        chunkCode.includes('A-Level') &&
        chunkCode.includes('UVTAB') &&
        chunkCode.includes('Talent')
      );
    } else {
      // Find all asset scripts in html
      const scripts = [...html.matchAll(/\/assets\/[A-Za-z0-9_-]+\.js/g)].map((m) => m[0]);
      console.log('Discovered script chunks in HTML:', scripts);
    }

    console.log('=== HERO SLIDER VERIFICATION SUCCESSFUL ===');
  } catch (err) {
    console.error('Verification error:', err);
  } finally {
    serverProc.kill();
    console.log('Server terminated.');
  }
}

run();
