const { execFile } = require('node:child_process');
const { promisify } = require('node:util');
const { join } = require('node:path');

const run = promisify(execFile);

module.exports = async function afterPack(context) {
  if (context.electronPlatformName !== 'darwin') return;
  const bundle = join(context.appOutDir, context.packager.appInfo.productFilename + '.app');
  await run('/usr/bin/codesign', [
    '--force', '--deep', '--sign', '-', '--options', 'runtime',
    '--entitlements', join(context.packager.projectDir, 'entitlements.mac.plist'),
    '--timestamp=none', bundle,
  ]);
  await run('/usr/bin/codesign', ['--verify', '--deep', '--strict', bundle]);
};
