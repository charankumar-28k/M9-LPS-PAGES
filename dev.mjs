
import { spawn } from 'node:child_process';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const children = [];
let shuttingDown = false;

function startProcess(name, command, args, cwd, { required = false, restartOnExit = false } = {}) {
  const child = spawn(command, args, {
    cwd,
    stdio: 'inherit',
    shell: false,
  });

  children.push(child);

  child.on('exit', (code, signal) => {
    if (shuttingDown) return;
    if (required) {
      shutdown(code ?? 0);
    } else {
      if (code && code !== 0) {
        console.warn(`[dev] ${name} exited with code ${code}${signal ? ` (${signal})` : ''}`);
      }
      if (restartOnExit) {
        console.log(`[dev] Restarting ${name} in 1s...`);
        setTimeout(() => {
          if (!shuttingDown) startProcess(name, command, args, cwd, { required, restartOnExit });
        }, 1000);
      }
    }
  });

  return child;
}

function shutdown(exitCode = 0) {
  if (shuttingDown) return;
  shuttingDown = true;
  for (const child of children) {
    if (!child.killed) {
      child.kill('SIGTERM');
    }
  }
  process.exit(exitCode);
}

process.on('SIGINT', () => shutdown(0));
process.on('SIGTERM', () => shutdown(0));

startProcess(
  'admin-server',
  process.execPath,
  ['--watch', 'index.js'],
  path.join(__dirname, 'backend', 'admin-server'),
  { restartOnExit: true }
);
startProcess(
  'rm-server',
  process.execPath,
  ['--watch', 'index.js'],
  path.join(__dirname, 'backend', 'rm-server'),
  { restartOnExit: true }
);

const viteBin = path.join(__dirname, 'node_modules', 'vite', 'bin', 'vite.js');
startProcess('vite', process.execPath, [viteBin, ...process.argv.slice(2)], __dirname, { required: true });
