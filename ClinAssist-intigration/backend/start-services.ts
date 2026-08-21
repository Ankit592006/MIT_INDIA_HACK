import { spawn, ChildProcess } from 'child_process';
import path from 'path';

// Services to start
const SERVICES = [
  { name: 'API_GATEWAY', path: 'api-gateway/src/app.ts' },
  { name: 'AUTH_SERVICE', path: 'services/auth-service/src/app.ts' },
  { name: 'MEDICAL_INTAKE', path: 'services/medical-intake-service/src/app.ts' },
  { name: 'DISEASE_PRED', path: 'services/disease-prediction-service/src/app.ts' },
  { name: 'LOCATION_DOC', path: 'services/location-doctor-service/src/app.ts' },
  { name: 'RISK_ALERT', path: 'services/risk-alert-service/src/app.ts' },
  { name: 'MED_DOCUMENT', path: 'services/medical-document-service/src/app.ts' }
];

const processes: { name: string; proc: ChildProcess }[] = [];

console.log('🚀 Starting E-Sanjivini Core Backend Services...');

// Configure ts-node compiler overrides for running the typescript scripts directly
const tsNodeCompilerOptions = JSON.stringify({
  module: 'commonjs',
  moduleResolution: 'node',
  skipLibCheck: true
});

SERVICES.forEach(service => {
  const servicePath = path.resolve(__dirname, service.path);
  
  // Spawn ts-node for each service
  const proc = spawn('npx.cmd', ['ts-node', `"${servicePath}"`], {
    cwd: __dirname,
    shell: true,
    env: {
      ...process.env,
      TS_NODE_COMPILER_OPTIONS: tsNodeCompilerOptions
    }
  });

  processes.push({ name: service.name, proc });

  // Handle stdout
  proc.stdout?.on('data', data => {
    const output = data.toString().trim();
    if (output) {
      console.log(`[${service.name}] ${output}`);
    }
  });

  // Handle stderr
  proc.stderr?.on('data', data => {
    const error = data.toString().trim();
    if (error) {
      console.error(`[${service.name} ERROR] ${error}`);
    }
  });

  proc.on('close', code => {
    console.log(`[${service.name}] exited with code ${code}`);
  });
});

// Terminate all children on exit
process.on('SIGINT', () => {
  console.log('\n🛑 Stopping all services...');
  processes.forEach(p => p.proc.kill());
  process.exit();
});

process.on('SIGTERM', () => {
  console.log('\n🛑 Stopping all services...');
  processes.forEach(p => p.proc.kill());
  process.exit();
});
