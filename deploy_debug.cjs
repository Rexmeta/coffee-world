const { spawn } = require('child_process');
const fs = require('fs');

const logFile = 'deploy_full.log';
const log = fs.createWriteStream(logFile, { flags: 'a' });

log.write(`--- Deployment Start: ${new Date().toISOString()} ---\n`);

process.env.PATH = "C:\\Program Files\\nodejs;" + process.env.PATH;
process.env.CLOUDFLARE_API_TOKEN = "cfut_jE1rPENZ7MQzKMMI3l1VgvRv4sYqgdIDsFz4Hkfvd4a60b34";

// Use 'npx' directly as it should be in the path now
const child = spawn('npx.cmd', ['-y', 'wrangler', 'pages', 'deploy', 'dist', '--project-name', 'coffee-world', '--branch', 'main'], {
  stdio: ['pipe', 'pipe', 'pipe'],
  shell: true
});

child.stdout.on('data', (data) => {
  process.stdout.write(data);
  log.write(data);
});

child.stderr.on('data', (data) => {
  process.stderr.write(data);
  log.write(data);
});

child.on('close', (code) => {
  log.write(`\nProcess exited with code ${code}\n`);
  log.end();
});

// Automatically say "yes" to any prompts
setTimeout(() => {
  if (!child.killed) {
    child.stdin.write('y\n');
    log.write('\nSent "y" to stdin\n');
  }
}, 5000);
