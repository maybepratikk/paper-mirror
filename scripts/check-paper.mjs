// npm run check:paper: tries every request the mirror makes on the real Paper
// Desktop, with a frame selected. Run it before a release: the tests only have
// the copy of Paper's tools in tests/fixtures/paper-tools.json.
// It uses 3 counted Paper calls and changes nothing in the design.
// With --record it also saves Paper's tools as that copy.
import { readFile, writeFile } from 'node:fs/promises';
import { isDeepStrictEqual } from 'node:util';
import { findPaperCli, PaperClient } from '../bridge/paper.mjs';
import { describeProblem, paperProblems, REQUESTS } from '../bridge/paper-tools.mjs';

const copy = new URL('../tests/fixtures/paper-tools.json', import.meta.url);
const problems = [];
const found = (text) => { if (!problems.includes(text)) problems.push(text); };
const ok = (text) => console.log(`  ✓ ${text}`);

// Only what the mirror uses, and only the parts that decide what's accepted.
const bare = (value) => (Array.isArray(value) ? value.map(bare) : value && typeof value === 'object'
  ? Object.fromEntries(Object.entries(value).filter(([key, item]) => key !== '$schema' && !(['title', 'description'].includes(key) && typeof item === 'string')).sort().map(([key, item]) => [key, bare(item)]))
  : value);

const paper = new PaperClient(() => true, { onProblem: found });
let tools = null;
console.log(`\n  Paper, through ${findPaperCli() ?? 'its older local address'}\n`);
try {
  await paper.connect();
  tools = await paper.tools();
  if (!tools) throw new Error('Paper didn’t give its list of tools');
  const changed = paperProblems(tools);
  for (const problem of changed) found(describeProblem(problem));
  if (!changed.length) ok('its tools fit every request the mirror makes');

  const info = await paper.basicInfo();
  ok(`get_basic_info: ${info.artboards.length} frames on the open page`);
  const { fileId, selectedNodes } = await paper.selection();
  ok(`get_selection: ${selectedNodes.length} selected`);
  const frame = selectedNodes.find((node) => info.artboards.some(({ id }) => id === node.id));
  if (!frame) throw new Error('Select one whole frame in Paper and run this again');
  const { html, fallback } = await paper.render({ ...info.artboards.find(({ id }) => id === frame.id), fileId, nodeId: frame.id, tokens: info.tokens });
  if (fallback) found('The frame couldn’t be drawn and was shown as a picture');
  else ok(`get_jsx: drawn as ${Math.round(html.length / 1024)} KB of HTML`);
  const picture = await paper.screenshot(fileId, frame.id, 1);
  ok(`get_screenshot: ${Math.round(picture.data.length * 0.75 / 1024)} KB picture`);
  await paper.release(fileId, frame.id);
  ok('finish_working_on_nodes: the “agent is working” dots are off the frame');
} catch (error) {
  found(error.detail ?? error.message);
} finally {
  await paper.close();
}
if (tools) {
  tools = tools.filter(({ name }) => REQUESTS[name]).map(({ name, inputSchema }) => ({ name, inputSchema: bare(inputSchema) })).sort((a, b) => a.name.localeCompare(b.name));
  const known = JSON.parse(await readFile(copy, 'utf8').catch(() => '[]'));
  if (process.argv.includes('--record')) {
    await writeFile(copy, JSON.stringify(tools, null, 1) + '\n');
    ok('saved these tools for the tests');
  } else if (!isDeepStrictEqual(known, tools)) console.log('  ! Paper’s tools differ from the copy the tests use. Run npm run check:paper -- --record and then the tests.');
}
for (const text of problems) console.log(`  ✗ ${text}`);
console.log(problems.length ? '' : '\n  Paper takes everything the mirror asks for.\n');
process.exit(problems.length ? 1 : 0);
