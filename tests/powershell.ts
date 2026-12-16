import { execFile } from 'node:child_process';

// Runs a PowerShell script file the way the helper runs its own (Windows
// only), without blocking this process, which may be serving what the script
// downloads.
export function powershell(file: string, env: Record<string, string> = {}) {
  return new Promise<{ status: number | null, output: string }>((done) => {
    execFile('powershell.exe', ['-NoProfile', '-NonInteractive', '-ExecutionPolicy', 'Bypass', '-File', file], { env: { ...process.env, ...env }, windowsHide: true, timeout: 120_000 },
      (error, stdout, stderr) => done({ status: error ? (typeof error.code === 'number' ? error.code : null) : 0, output: `${stdout}${stderr}` }));
  });
}
