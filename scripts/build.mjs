// Builds the static site (web/dist) that Vercel serves, including bridge.mjs:
// the single-file helper the start scripts download and run with Node.js.
import { build } from 'esbuild';
import { copyFile, mkdir, readFile, rm, writeFile } from 'node:fs/promises';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { LOCAL_FILES } from '../bridge/assets.mjs';
import { frameKeyHash } from '../bridge/render.mjs';
import { PORT } from '../bridge/service.mjs';

const root = new URL('../', import.meta.url);
const at = (path) => fileURLToPath(new URL(path, root));

export function siteCsp() {
  return `default-src 'none'; script-src 'self' ${frameKeyHash}; style-src 'self' 'unsafe-inline'; font-src 'self'; `
    + `img-src 'self' data: https://app.paper.design/file-assets/; connect-src 'self' http://127.0.0.1:${PORT}; `
    + `frame-src 'self' about:; base-uri 'none'; form-action 'none'`;
}

export async function buildAll({ quiet = false } = {}) {
  const { version } = JSON.parse(await readFile(at('package.json'), 'utf8'));
  await rm(at('web/dist'), { recursive: true, force: true });
  await mkdir(at('web/dist'), { recursive: true });

  await build({
    entryPoints: { app: at('web/src/app.js'), phone: at('web/src/phone.js') },
    outdir: at('web/dist'), bundle: true, format: 'esm', platform: 'browser', target: 'es2022',
    minify: true, legalComments: 'none', logLevel: quiet ? 'warning' : 'info',
  });
  for (const file of ['style.css', 'InterVariable.ttf', 'Inter-LICENSE.txt', 'Lucide-LICENSE.txt']) {
    await copyFile(at('web/' + file), at('web/dist/' + file));
  }
  // Vercel pages carry their CSP in a meta tag. The bridge's local copy gets
  // its CSP from a header instead, because it must allow the relay site.
  const pages = {};
  for (const page of ['index.html', 'phone.html']) {
    const template = await readFile(at('web/' + page), 'utf8');
    pages[page] = template;
    await writeFile(at('web/dist/' + page), template.replace('<!--CSP-->', `<meta http-equiv="Content-Security-Policy" content="${siteCsp()}">`));
  }

  const assets = {};
  for (const [path, mime] of Object.entries(LOCAL_FILES)) {
    const bytes = path === '/index.html'
      ? Buffer.from(pages['index.html'].replace('<!--CSP-->', ''))
      : await readFile(at('web/dist' + path));
    assets[path] = { mime, base64: bytes.toString('base64') };
  }
  await build({
    entryPoints: [at('bridge/cli.mjs')], outfile: at('web/dist/bridge.mjs'),
    bundle: true, format: 'esm', platform: 'node', target: 'node22', minify: true, legalComments: 'none',
    logLevel: quiet ? 'warning' : 'info',
    define: { PAPER_MIRROR_VERSION: JSON.stringify(version), PAPER_MIRROR_ASSETS: JSON.stringify(assets) },
    // Bundled CommonJS (React) still calls require() for Node built-ins.
    banner: { js: "import { createRequire as __pmRequire } from 'node:module'; const require = __pmRequire(import.meta.url);" },
  });
}

if (import.meta.url === pathToFileURL(process.argv[1]).href) await buildAll();
