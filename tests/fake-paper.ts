import { readFileSync } from 'node:fs';
import { vi } from 'vitest';

// What Paper Desktop accepts, saved by `npm run check:paper -- --record`: today's
// Paper, and the one from before December 2026 (get_jsx took includeNodeIds and
// format then, and Paper ignored settings it didn't know).
export const paperTools = () => JSON.parse(readFileSync(new URL('./fixtures/paper-tools.json', import.meta.url), 'utf8')) as { name: string, inputSchema: any }[];
export const olderPaperTools = () => JSON.parse(readFileSync(new URL('./fixtures/paper-tools-before-dec-2026.json', import.meta.url), 'utf8')) as ReturnType<typeof paperTools>;

// Paper's own answer to a request it doesn't take, or null.
function refuse(tools: ReturnType<typeof paperTools>, name: string, args: Record<string, unknown>) {
  const schema = tools.find((tool) => tool.name === name)?.inputSchema;
  if (!schema) return `Unknown tool: ${name}`;
  const wrong = (schema.required ?? []).filter((key: string) => args[key] === undefined)
    .concat(Object.keys(args).filter((key) => {
      const known = schema.properties[key];
      if (!known) return schema.additionalProperties === false; // today's Paper refuses what it doesn't know
      return (Array.isArray(args[key]) ? 'array' : typeof args[key]) !== known.type || (known.enum && !known.enum.includes(args[key]));
    }));
  if (!wrong.length) return null;
  return `Invalid arguments for tool ${name}: ${JSON.stringify(wrong.map((key: string) => ({ path: [key], message: 'Invalid input' })), null, 2)}\n\nInput schema: ${JSON.stringify(schema)}`;
}

type Reply = { content: any[], isError?: boolean };
export const says = (text: string, isError = false): Reply => ({ content: [{ type: 'text', text }], isError });

// A Paper Desktop that takes and refuses requests like the real one, on the
// local address the client uses without the `paper` command. `answers` change
// what a tool replies; `calls` is what was asked, in order.
export function fakePaper({ jsx = '<div id="1-0"></div>', tools = paperTools(), answers = {} }: {
  jsx?: string, tools?: ReturnType<typeof paperTools>, answers?: Record<string, (args: any) => Reply | Promise<Reply> | undefined>,
} = {}) {
  const paper = { calls: [] as { name: string, args: any }[], tools, jsx, answers, names: () => paper.calls.map((call) => call.name) };
  const header = (args: any) => ({ type: 'text', text: JSON.stringify({ file: { id: args.fileId ?? 'open-file' }, contentHash: {} }) });
  vi.stubGlobal('fetch', async (_url: string, init: any) => {
    const message = JSON.parse(init.body);
    const reply = (result: any) => new Response(JSON.stringify({ jsonrpc: '2.0', id: message.id, result }), { headers: { 'content-type': 'application/json' } });
    if (message.method === 'initialize') return reply({ protocolVersion: '2025-03-26' });
    if (message.method === 'tools/list') return reply({ tools: paper.tools });
    if (!message.id) return new Response(null, { status: 202 });
    const { name, arguments: args } = message.params;
    paper.calls.push({ name, args });
    const refused = refuse(paper.tools, name, args);
    if (refused) return reply(says(refused, true));
    const own = await paper.answers[name]?.(args);
    if (own) return reply(own);
    if (name === 'get_jsx') return reply({ content: [header(args), { type: 'text', text: paper.jsx }] });
    if (name === 'get_screenshot') return reply({ content: [header(args), { type: 'image', data: 'QUJD', mimeType: 'image/jpeg' }] });
    if (name === 'get_selection') return reply({ content: [header(args), { type: 'text', text: '{"selectedNodes":[]}' }] });
    if (name === 'get_basic_info') return reply({ content: [header(args), { type: 'text', text: '{"pageId":"p","nodeCount":1,"artboards":[]}' }] });
    return reply({ content: [header(args), { type: 'text', text: '{}' }] });
  });
  return paper;
}
