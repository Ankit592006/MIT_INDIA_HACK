const { spawn } = require('child_process');
const path = require('path');

const startServicesPath = path.resolve(__dirname, 'start-services.ts');

console.log('🚀 Launching E-Sanjivini backend services...');

const tsNodeCompilerOptions = JSON.stringify({
  module: 'commonjs',
  moduleResolution: 'node',
  skipLibCheck: true
});

const proc = spawn(`npx.cmd ts-node "${startServicesPath}"`, {
  cwd: __dirname,
  shell: true,
  env: {
    ...process.env,
    TS_NODE_COMPILER_OPTIONS: tsNodeCompilerOptions
  }
});

proc.stdout.on('data', (data) => {
  const output = data.toString().trim();
  if (output) console.log(output);
});

proc.stderr.on('data', (data) => {
  const error = data.toString().trim();
  if (error) console.error(error);
});

proc.on('close', (code) => {
  console.log(`Services manager exited with code ${code}`);
});

// Terminate child process when root server process is stopped
process.on('SIGINT', () => {
  proc.kill();
  process.exit();
});
process.on('SIGTERM', () => {
  proc.kill();
  process.exit();
});
