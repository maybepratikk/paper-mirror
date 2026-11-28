import { macScript, siteFromRequest, windowsScript } from './_lib/scripts.js';

// /start and /install (Mac, Linux) and /start.ps1 and /install.ps1 (Windows)
// are rewritten here by vercel.json.
export function GET(request) {
  const site = siteFromRequest(request);
  if (!site) return new Response('echo "Invalid site address."\n', { status: 400, headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
  const params = new URL(request.url).searchParams;
  const options = { install: params.get('mode') === 'install' };
  const script = params.get('os') === 'windows' ? windowsScript(site, options) : macScript(site, options);
  return new Response(script, {
    headers: { 'Content-Type': 'text/plain; charset=utf-8', 'Cache-Control': 'no-store' },
  });
}
