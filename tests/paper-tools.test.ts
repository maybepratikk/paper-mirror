import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { ChangedError, LimitError, PaperClient, layerNames, shortOutline } from '../bridge/paper.mjs';
import { describeProblem, fit, paperProblems, readsLayers, REQUESTS } from '../bridge/paper-tools.mjs';
import { fakePaper, olderPaperTools, paperTools, says } from './fake-paper';

const frame = { fileId: 'f', nodeId: '1-0', width: 100, height: 100 };
const unknown = (count: number) => `<div id="1-0">${Array.from({ length: count }, (_, i) => `<Mystery id="${i + 7}-0" style={{ width: 10, height: 10 }} />`).join('')}</div>`;

async function client(options = {}) {
  const problems: string[] = [];
  const calls: string[] = [];
  const paper = new PaperClient(undefined, { paperCli: null, onProblem: (text: string) => problems.push(text), onCall: (name: string) => calls.push(name), ...options });
  await paper.connect();
  await vi.waitFor(() => {}); // the tool check runs on its own
  return { paper, problems, counted: calls };
}
const settled = () => new Promise((done) => setTimeout(done, 20));

// One tool of the saved copy, changed.
function changed(name: string, change: (schema: any) => void) {
  const tools = paperTools();
  change(tools.find((tool) => tool.name === name)!.inputSchema);
  return tools;
}

beforeEach(() => vi.useRealTimers());
afterEach(() => { vi.unstubAllGlobals(); vi.useRealTimers(); });

describe('what the mirror asks Paper', () => {
  it('fits what Paper accepts', () => {
    expect(paperProblems(paperTools())).toEqual([]);
  });

  it('notices a setting Paper now needs, and a tool that is gone', () => {
    const problems = paperProblems(changed('get_selection', (schema) => { schema.required = ['windowId']; }).filter((tool) => tool.name !== 'get_screenshot'));
    expect(problems.map(describeProblem)).toEqual([
      'Paper changed get_selection: it now needs “windowId”, so the mirror can’t see which frame you select',
      'Paper changed get_screenshot: it’s gone, so layers the preview can’t draw itself are left out',
    ]);
  });

  it('notices a setting that was renamed, retyped or lost a choice', () => {
    const changes = (name: string, change: (schema: any) => void) => paperProblems(changed(name, change)).map((problem) => problem.change);
    expect(changes('get_jsx', (schema) => { schema.properties.node = schema.properties.nodeId; delete schema.properties.nodeId; schema.required = ['fileId']; })).toEqual(['it doesn’t know “nodeId” any more']);
    expect(changes('get_jsx', (schema) => { schema.properties.styles.enum = ['css', 'tailwind']; })).toEqual(['“styles” can’t be “inline” any more']);
    expect(changes('get_screenshot', (schema) => { schema.properties.scale = { type: 'string' }; })).toEqual(['“scale” is now string']);
    expect(changes('get_screenshot', (schema) => { schema.properties.scale.minimum = 2; })).toEqual(['“scale” can’t be 1 any more']);
  });

  it('accepts an older Paper, whose pictures and marks had no file', () => {
    const tools = changed('get_screenshot', (schema) => { delete schema.properties.fileId; schema.required = ['nodeId']; });
    const finish = tools.find((tool) => tool.name === 'finish_working_on_nodes')!.inputSchema;
    delete finish.properties.fileId;
    delete finish.required;
    expect(paperProblems(tools)).toEqual([]);
  });
});

describe('noticing that Paper changed', () => {
  it('says so once, when it connects', async () => {
    fakePaper({ tools: changed('finish_working_on_nodes', (schema) => { schema.required.push('agentId'); }) });
    const { paper, problems } = await client();
    await settled();
    await paper.connect();
    await settled();
    expect(problems).toEqual(['Paper changed finish_working_on_nodes: it now needs “agentId”, so Paper’s “agent is working” dots stay for 40 seconds on a frame you’ve left']);
  });

  it('looks again when Paper was closed and is back, because it updates itself', async () => {
    const fake = fakePaper();
    const { paper, problems } = await client();
    fake.answers.get_basic_info = () => says('Paper Desktop isn’t running. Tell the user to open it.', true);
    await expect(paper.basicInfo()).rejects.toThrow();
    fake.answers = {};
    fake.tools = changed('get_jsx', (schema) => { schema.required.push('pageId'); });
    await paper.basicInfo();
    await settled();
    expect(problems).toEqual(['Paper changed get_jsx: it now needs “pageId”, so frames can’t be shown']);
  });

  it('keeps working when Paper gives no list of tools', async () => {
    const fake = fakePaper();
    fake.tools = undefined as any;
    const problems: string[] = [];
    const paper = new PaperClient(undefined, { paperCli: null, onProblem: (text: string) => problems.push(text) });
    await paper.connect();
    expect(await paper.checkTools()).toBeNull();
    expect(problems).toEqual([]);
  });

  it('never shows Paper’s raw refusal on the page, and doesn’t count it as a call', async () => {
    fakePaper({ tools: changed('get_jsx', (schema) => { schema.required.push('pageId'); }) });
    const { paper, problems, counted } = await client();
    const error = await paper.render(frame).catch((caught: unknown) => caught) as Error;
    expect(error).toBeInstanceOf(ChangedError);
    expect(error.message).toBe('Paper was updated and Paper Mirror can’t read this frame yet. It needs an update too.');
    expect(counted).toEqual([]);
    expect(problems.some((text) => text.startsWith('Paper refused get_jsx') && text.includes('pageId') && !text.includes('Input schema'))).toBe(true);
  });
});

describe('Paper’s “agent is working” mark', () => {
  it('is left alone while reading, so it doesn’t blink', async () => {
    const fake = fakePaper({ jsx: unknown(1) });
    const { paper } = await client();
    await paper.basicInfo();
    await paper.selection();
    await paper.render(frame);
    expect(fake.names()).toEqual(['get_basic_info', 'get_selection', 'get_jsx', 'get_screenshot']);
  });

  it('is taken off one frame in a way Paper accepts, for free', async () => {
    const fake = fakePaper();
    const { paper, problems, counted } = await client();
    await paper.release('f', '1-0');
    expect(fake.calls).toEqual([{ name: 'finish_working_on_nodes', args: { fileId: 'f', nodeIds: ['1-0'] } }]);
    expect(counted).toEqual([]);
    expect(problems).toEqual([]);
  });
});

describe('the names of a frame’s layers', () => {
  const outline = 'Frame "Home" (1-0) 390×844\n  Frame <button> "Sign "in"" (2-0) ?×40\n    Text "Label" (3-0) ?×? "Sign in (2-0) now"\n  Frame "Know more about spri…" (4-0) ?×?\n  … 3 more';

  it('are asked for in one counted call, ten levels deep, and read from Paper’s outline', async () => {
    const fake = fakePaper({ answers: { get_tree_summary: () => ({ content: [{ type: 'text', text: '{"file":{"id":"f"}}' }, { type: 'text', text: JSON.stringify({ summaries: [outline], notFound: [] }) }] }) } });
    const { paper, problems, counted } = await client();
    await settled();
    expect(await paper.names('f', '1-0')).toEqual({ '1-0': 'Home', '2-0': 'Sign "in"', '3-0': 'Label', '4-0': 'Know more about spri…' });
    expect(fake.calls).toEqual([{ name: 'get_tree_summary', args: { fileId: 'f', nodeIds: ['1-0'], depth: 10 } }]);
    expect(counted).toEqual(['get_tree_summary']);
    expect(problems).toEqual([]);
  });

  it('are given short to an agent making a prototype, ten screens a call', async () => {
    const screen = (n: number) => `Frame "Screen ${n}" (${n}A-0) 390×844\n  Frame "Field" (${n}B-0) 342×44\n    Rectangle "Caret" (${n}C-0) 1×20\n    Frame "Show" (${n}D-0) 36×36\n      SVG "SVG" (${n}E-0) 18×18\n        SVGVisualElement <path> "Path" (${n}F-0) 15×10\n  Frame <button> "Primary" (${n}G-0) 342×44\n    Text "Continue" (${n}H-0) 64×20 "Continue"`;
    const fake = fakePaper({ answers: { get_tree_summary: ({ nodeIds }) => ({ content: [{ type: 'text', text: '{"file":{"id":"f"}}' }, { type: 'text', text: JSON.stringify({ summaries: nodeIds.map((nodeId: string) => ({ nodeId, summary: screen(parseInt(nodeId)) })), notFound: [] }) }] }) } });
    const { paper, counted } = await client();
    await settled();
    const ids = Array.from({ length: 12 }, (_, i) => `${i + 1}A-0`);
    const found = await paper.outlines('f', ids);
    expect(Object.keys(found)).toEqual(ids);
    expect(found['3A-0']).toBe('Screen 3 3A-0 390×844\n Field 3B-0 342×44\n  Show 3D-0 36×36: icon 3E-0\n Primary 3G-0 342×44: "Continue" 3H-0');
    expect(fake.calls.map((call) => call.args.nodeIds.length)).toEqual([10, 2]);
    expect(counted).toEqual(['get_tree_summary', 'get_tree_summary']);
  });

  it('keep a long screen to a few thousand characters', () => {
    const rows = Array.from({ length: 400 }, (_, i) => `  Text "Row ${i}" (${i}R-0) 300×20 "Row ${i} of a very long list"`).join('\n');
    const short = shortOutline(`Frame "List" (1-0) 390×844\n${rows}`);
    expect(short.length).toBeLessThan(6100);
    expect(short.endsWith('…')).toBe(true);
    expect(shortOutline(outline)).toBe('Home 1-0 390×844\n Sign "in" 2-0 ?×40: "Sign in (2-0) now" 3-0\n Know more about spri… 4-0 ?×?');
  });

  it('are found however Paper wraps its outline', () => {
    expect(layerNames([{ type: 'text', text: JSON.stringify({ summary: outline }) }])['3-0']).toBe('Label');
    expect(layerNames([{ type: 'text', text: JSON.stringify({ summaries: [{ nodeId: '1-0', summary: outline }] }) }])['2-0']).toBe('Sign "in"');
    expect(layerNames([{ type: 'text', text: 'nothing here' }])).toEqual({});
  });
});

describe('keeping up with Paper’s updates', () => {
  const jsxOf = (tools: ReturnType<typeof paperTools>) => fit(REQUESTS.get_jsx.args({ fileId: 'f', nodeId: '1-0' }), tools.find((tool) => tool.name === 'get_jsx')!.inputSchema);

  it('asks each Paper for a frame in the words it knows', () => {
    expect(jsxOf(paperTools())).toEqual({ fileId: 'f', nodeId: '1-0', styles: 'inline', expandInstances: true });
    expect(jsxOf(olderPaperTools())).toEqual({ fileId: 'f', nodeId: '1-0', includeNodeIds: true, format: 'inline-styles' });
    expect(paperProblems(paperTools())).toEqual([]);
    expect(paperProblems(olderPaperTools())).toEqual([]);
  });

  it('draws frames from today’s Paper, which refuses settings it doesn’t know', async () => {
    const fake = fakePaper({ jsx: '<div id="1-0" />' });
    const { paper, problems } = await client();
    const result = await paper.render(frame);
    expect(result.html).toContain('1-0');
    expect(fake.calls.filter(({ name }) => name === 'get_jsx').map(({ args }) => args)).toEqual([{ fileId: 'f', nodeId: '1-0', styles: 'inline', expandInstances: true }]);
    expect(problems).toEqual([]);
  });

  it('still draws frames from a Paper before December 2026', async () => {
    const fake = fakePaper({ jsx: '<div id="1-0" />', tools: olderPaperTools() });
    const { paper, problems } = await client();
    await paper.render(frame);
    expect(fake.calls.filter(({ name }) => name === 'get_jsx').map(({ args }) => args)).toEqual([{ fileId: 'f', nodeId: '1-0', includeNodeIds: true, format: 'inline-styles' }]);
    expect(problems).toEqual([]);
  });

  it('asks again in Paper’s new words when Paper updates itself while the mirror is open', async () => {
    const fake = fakePaper({ jsx: '<div id="1-0" />', tools: olderPaperTools() });
    const { paper, problems } = await client();
    fake.tools = paperTools(); // Paper updated: it now refuses includeNodeIds and format
    const result = await paper.render(frame);
    expect(result.html).toContain('1-0');
    expect(fake.calls.filter(({ name }) => name === 'get_jsx').map(({ args }) => Object.keys(args).sort())).toEqual([
      ['fileId', 'format', 'includeNodeIds', 'nodeId'],
      ['expandInstances', 'fileId', 'nodeId', 'styles'],
    ]);
    expect(problems).toEqual([]);
  });
});

describe('one layer of the frame on screen', () => {
  it('is asked for as it is inside its frame, as one counted call', async () => {
    const fake = fakePaper({ jsx: '<div id="7-0" />' });
    const { paper, problems, counted } = await client();
    await settled();
    expect(paper.layers).toBe(true);
    expect(await paper.layer('f', '7-0')).toBe('<div id="7-0" />');
    expect(fake.calls).toEqual([{ name: 'get_jsx', args: { fileId: 'f', nodeId: '7-0', styles: 'inline', expandInstances: true, includeRootPositioning: true } }]);
    expect(counted).toEqual(['get_jsx']);
    expect(problems).toEqual([]);
  });

  it('isn’t asked for from an older Paper, which would leave out its position', async () => {
    const tools = changed('get_jsx', (schema) => { delete schema.properties.includeRootPositioning; });
    fakePaper({ tools });
    const { paper, problems } = await client();
    await settled();
    expect(paper.layers).toBe(false);
    expect(problems).toEqual([]);
  });

  it('isn’t asked for any more once Paper changes how', async () => {
    const tools = changed('get_jsx', (schema) => { schema.properties.includeRootPositioning = { type: 'string' }; });
    expect(readsLayers(tools)).toBe(false);
    expect(paperProblems(tools).map(describeProblem)).toEqual(['Paper changed get_jsx: “includeRootPositioning” is now string, so Live reads the whole frame to see your edits to a layer']);

    const fake = fakePaper();
    const { paper } = await client();
    await settled();
    fake.tools = tools; // Paper updated itself meanwhile
    await expect(paper.layer('f', '7-0')).rejects.toBeInstanceOf(ChangedError);
    expect(paper.layers).toBe(false);
  });

  it('is drawn in its frame without another reading, also where it’s a picture', async () => {
    const fake = fakePaper({ jsx: unknown(2) });
    const { paper } = await client();
    const { code } = await paper.render(frame);
    expect(code).toBe(unknown(2));
    const { html } = await paper.draw(code.replace('<div id="1-0">', '<div id="1-0"><p>New</p>'), frame);
    expect(html).toContain('<p>New</p>');
    expect(fake.names()).toEqual(['get_jsx', 'get_screenshot', 'get_screenshot']);
    await paper.draw(code.replace('width: 10', 'width: 20'), frame);
    expect(fake.calls.slice(3).map(({ name, args }) => [name, args.nodeId])).toEqual([['get_screenshot', '7-0']]);
  });

  it('can’t be put into a frame that’s shown as a picture', async () => {
    fakePaper({ jsx: 'export default function () { return null }' });
    const { paper } = await client();
    expect(await paper.render(frame)).toMatchObject({ fallback: 'frame', code: null });
  });
});

describe('Paper’s pictures of layers', () => {
  it('are asked for once, from the frame’s file, and reused', async () => {
    const fake = fakePaper({ jsx: unknown(1) });
    const { paper } = await client();
    expect((await paper.render(frame)).html).toContain('srcSet="data:image/jpeg;base64,QUJD 2x"');
    await paper.render(frame);
    expect(fake.calls.filter(({ name }) => name === 'get_screenshot').map(({ args }) => args)).toEqual([{ fileId: 'f', nodeId: '7-0', scale: 2 }]);
  });

  it('aren’t asked for again and again when Paper can’t give one', async () => {
    const fake = fakePaper({ jsx: unknown(2).replace('<Mystery id="7-0"', '<p>Text</p><Mystery id="7-0"'), answers: { get_screenshot: ({ nodeId }) => says(`Node not found: "${nodeId}"`, true) } });
    const { paper, problems, counted } = await client();
    const asked = () => fake.names().filter((name) => name === 'get_screenshot').length;
    expect((await paper.render(frame)).html).toContain('<p>Text</p>');
    await paper.render(frame);
    expect(asked()).toBe(2);
    expect(counted.filter((name) => name === 'get_screenshot')).toHaveLength(2);
    expect(problems).toEqual(['Paper gave no picture of a layer the preview can’t draw: Node not found: "7-0"']);

    vi.spyOn(Date, 'now').mockReturnValue(Date.now() + 5 * 60_000 + 1);
    await paper.render(frame);
    expect(asked()).toBe(4);
    vi.restoreAllMocks();

    paper.retryPictures(); // R
    fake.answers = {};
    expect((await paper.render(frame)).html.match(/data-mirror-shot/g)).toHaveLength(2);
    expect(asked()).toBe(6);
  });

  it('stop at 4 for a frame, also when they fail', async () => {
    const fake = fakePaper({ jsx: unknown(9), answers: { get_screenshot: ({ nodeId }) => (nodeId === '8-0' ? undefined : says('Couldn’t capture', true)) } });
    const { paper } = await client();
    await paper.render(frame);
    paper.retryPictures();
    await paper.render(frame);
    expect(new Set(fake.calls.filter(({ name }) => name === 'get_screenshot').map(({ args }) => args.nodeId))).toEqual(new Set(['7-0', '8-0', '9-0', '10-0']));
  });

  it('stop at Paper’s weekly limit', async () => {
    fakePaper({ jsx: unknown(1), answers: { get_screenshot: () => says('MCP limit reached for this week', true) } });
    const { paper } = await client();
    await expect(paper.render(frame)).rejects.toBeInstanceOf(LimitError);
  });
});
