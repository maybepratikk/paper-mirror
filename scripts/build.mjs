// Builds the static site (web/dist) that Vercel serves, including bridge.mjs:
// the single-file helper the start scripts download and run with Node.js.
import { build } from 'esbuild';
import { appendFile, copyFile, mkdir, readdir, readFile, rm, writeFile } from 'node:fs/promises';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { LOCAL_FILES, shaderRuntimeFile } from '../bridge/assets.mjs';
import { frameKeyHash, pageCsp, scriptHash } from '../bridge/render.mjs';
import { PORT } from '../bridge/service.mjs';

const root = new URL('../', import.meta.url);
const at = (path) => fileURLToPath(new URL(path, root));

// The npm packages esbuild bundled into an output, from its metafile.
function bundledPackages(metafile) {
  const packages = new Set();
  for (const input of Object.keys(metafile.inputs)) {
    const match = input.match(/node_modules\/((?:@[^/]+\/)?[^/]+)\//);
    if (match) packages.add(match[1]);
  }
  return packages;
}

// Bundling strips the licence comments, so every bundled package's licence
// (and NOTICE) goes into one file. A package without a licence file fails the build.
async function noticesFor(packages) {
  const sections = [];
  for (const name of [...packages].sort()) {
    const dir = at('node_modules/' + name + '/');
    const { version, license } = JSON.parse(await readFile(dir + 'package.json', 'utf8'));
    const files = (await readdir(dir)).filter((file) => /^(licen[cs]e|notice)(\.(md|txt))?$/i.test(file)).sort();
    if (!files.some((file) => /^licen/i.test(file))) throw new Error(`No licence file found for ${name}`);
    const texts = await Promise.all(files.map((file) => readFile(dir + file, 'utf8')));
    sections.push(`== ${name} ${version} (${license}) ==\n\n${texts.map((text) => text.trim()).join('\n\n')}`);
  }
  return `Third-party software in Paper Mirror

Paper Mirror is MIT licensed. It bundles these packages, which keep their own
licences. The Inter font and Lucide icons ship with their licences in
Inter-LICENSE.txt and Lucide-LICENSE.txt.

${sections.join('\n\n')}
`;
}

// The first line of a version's CHANGELOG.md entry, as plain text, for the
// update tip ("0.6.4: Keeps your scroll position."). Null without an entry.
export function whatsNew(changelog, version) {
  const section = changelog.split(/^## /m).find((part) => part.startsWith(`${version} `));
  const line = section?.split('\n').find((text) => text.startsWith('- '));
  if (!line) return null;
  const text = line.slice(2).replace(/\[([^\]]*)\]\([^)]*\)/g, '$1').replace(/[`*]/g, '').trim();
  const sentence = text.match(/^.*?[.!?](?=\s|$)/)?.[0] ?? text;
  return sentence.length > 100 ? `${sentence.slice(0, 99).trimEnd()}…` : sentence;
}

export async function buildAll({ quiet = false } = {}) {
  const { version } = JSON.parse(await readFile(at('package.json'), 'utf8'));
  await rm(at('web/dist'), { recursive: true, force: true });
  await mkdir(at('web/dist'), { recursive: true });

  // Shader frames load this separately, so frames stay small (it's ~150 KB gzipped).
  const shaderRuntime = await build({
    entryPoints: { 'shader-runtime': at('web/src/shader-runtime.js') },
    outdir: at('web/dist'), bundle: true, format: 'iife', platform: 'browser', target: 'es2022',
    minify: true, legalComments: 'none', logLevel: quiet ? 'warning' : 'info', metafile: true,
    define: { 'process.env.NODE_ENV': '"production"' },
  });
  // The pages fetch it from an address named after it, which the site keeps for
  // a year (vercel.json) and the helper serves too, and hand it to previews. They
  // are told where it is, its hash, and the hash of the previews' own script,
  // which asks for it. /shader-runtime.js stays for pages opened before a deploy.
  const runtimeBytes = await readFile(at('web/dist/shader-runtime.js'));
  const runtimeFile = shaderRuntimeFile(runtimeBytes);
  await mkdir(at('web/dist/shader-runtime'), { recursive: true });
  await writeFile(at('web/dist' + runtimeFile.path), runtimeBytes);
  const pages = await build({
    entryPoints: { app: at('web/src/app.js'), phone: at('web/src/phone.js') },
    outdir: at('web/dist'), bundle: true, format: 'esm', platform: 'browser', target: 'es2022',
    minify: true, legalComments: 'none', logLevel: quiet ? 'warning' : 'info', metafile: true,
    define: { PAPER_MIRROR_SHADERS: JSON.stringify({ ...runtimeFile, frames: frameKeyHash }) },
  });
  await mkdir(at('web/dist/icons'), { recursive: true });
  // Icons: favicon.svg follows the system's light or dark theme, favicon.ico is
  // the fallback, and the PNGs are for home screens and installed web apps.
  const icons = ['favicon.svg', 'favicon.ico', 'apple-touch-icon.png', 'site.webmanifest',
    ...['icon-192.png', 'icon-512.png', 'icon-maskable-192.png', 'icon-maskable-512.png'].map((file) => 'icons/' + file)];
  for (const file of ['style.css', 'InterVariable.ttf', 'Inter-LICENSE.txt', 'Lucide-LICENSE.txt', ...icons]) {
    await copyFile(at('web/' + file), at('web/dist/' + file));
  }
  // Vercel pages carry their CSP in a meta tag. The bridge's local copy gets
  // its CSP from a header instead, because it must allow the relay site.
  const runtimeHash = scriptHash(runtimeBytes.toString('utf8'));
  const templates = {};
  for (const page of ['index.html', 'phone.html']) {
    const template = await readFile(at('web/' + page), 'utf8');
    templates[page] = template;
    await writeFile(at('web/dist/' + page), template.replace('<!--CSP-->', `<meta http-equiv="Content-Security-Policy" content="${pageCsp({ runtimeHash, connectSrc: `http://127.0.0.1:${PORT}` })}">`));
  }

  const assets = {};
  for (const [path, mime] of Object.entries(LOCAL_FILES)) {
    const bytes = path === '/index.html'
      ? Buffer.from(templates['index.html'].replace('<!--CSP-->', ''))
      : await readFile(at('web/dist' + path));
    assets[path] = { mime, base64: bytes.toString('base64') };
  }
  const bridge = await build({
    entryPoints: [at('bridge/cli.mjs')], outfile: at('web/dist/bridge.mjs'),
    bundle: true, format: 'esm', platform: 'node', target: 'node20', minify: true, legalComments: 'none',
    logLevel: quiet ? 'warning' : 'info', metafile: true,
    define: { PAPER_MIRROR_VERSION: JSON.stringify(version), PAPER_MIRROR_ASSETS: JSON.stringify(assets) },
    // Bundled CommonJS (React) still calls require() for Node built-ins. The
    // version check runs before anything else, so an old Node.js gets a clear
    // message instead of a confusing error.
    banner: { js: "import { createRequire as __pmRequire } from 'node:module'; const require = __pmRequire(import.meta.url);"
      + "if (+process.versions.node.split('.')[0] < 20) { console.error('Paper Mirror needs Node.js 20 or newer, and this is ' + process.version + '. Get the current version at https://nodejs.org, then run this again.'); process.exit(1); }" },
  });

  const notices = await noticesFor(new Set([...[pages, shaderRuntime, bridge].flatMap(({ metafile }) => [...bundledPackages(metafile)])]));
  await writeFile(at('web/dist/THIRD-PARTY-NOTICES.txt'), notices);
  // bridge.mjs runs away from the site (and embeds the shader runtime), so it carries the notices too.
  await appendFile(at('web/dist/bridge.mjs'), `\n/*\n${notices.replaceAll('*/', '* /')}*/\n`);

  // The npm package (npx pmirror): the same single-file helper, with no
  // dependencies. Publish it with: npm publish web/dist/npm
  const npm = at('web/dist/npm/');
  await mkdir(npm, { recursive: true });
  await copyFile(at('web/dist/bridge.mjs'), npm + 'bridge.mjs');
  await copyFile(at('LICENSE'), npm + 'LICENSE');
  await copyFile(at('web/dist/THIRD-PARTY-NOTICES.txt'), npm + 'THIRD-PARTY-NOTICES.txt');
  await copyFile(at('npm/README.md'), npm + 'README.md');
  const note = whatsNew(await readFile(at('CHANGELOG.md'), 'utf8'), version);
  const npmPackage = {
    name: 'pmirror',
    version,
    description: 'See the frame you are designing in Paper as a live web page in your browser.',
    license: 'MIT',
    type: 'module',
    bin: { pmirror: 'bridge.mjs' },
    files: ['bridge.mjs', 'LICENSE', 'THIRD-PARTY-NOTICES.txt', 'README.md'],
    engines: { node: '>=20' },
    repository: { type: 'git', url: 'git+https://github.com/maybepratikk/paper-mirror.git' },
    homepage: 'https://github.com/maybepratikk/paper-mirror#readme',
    keywords: ['paper', 'design', 'preview', 'mirror', 'mcp'],
    // Read by installed helpers for the update tip.
    ...(note && { whatsNew: note }),
  };
  await writeFile(npm + 'package.json', JSON.stringify(npmPackage, null, 2) + '\n');

  // The old package name, paper-mirror. Its last release carries this helper,
  // which moves installed helpers over to pmirror. Publish it once with:
  // npm publish web/dist/npm-paper-mirror, then deprecate paper-mirror.
  const legacy = at('web/dist/npm-paper-mirror/');
  await mkdir(legacy, { recursive: true });
  for (const file of ['bridge.mjs', 'LICENSE', 'THIRD-PARTY-NOTICES.txt']) await copyFile(npm + file, legacy + file);
  await writeFile(legacy + 'README.md', `# paper-mirror (renamed)

This package is now **[pmirror](https://www.npmjs.com/package/pmirror)**. Use:

\`\`\`bash
npx pmirror
\`\`\`

Helpers installed with \`npx paper-mirror install\` switch to pmirror by themselves.
`);
  await writeFile(legacy + 'package.json', JSON.stringify({
    ...npmPackage,
    name: 'paper-mirror',
    description: 'Renamed to pmirror. ' + npmPackage.description,
    bin: { 'paper-mirror': 'bridge.mjs' },
  }, null, 2) + '\n');
}

if (import.meta.url === pathToFileURL(process.argv[1]).href) await buildAll();
