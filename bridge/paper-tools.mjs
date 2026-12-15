// Everything the mirror asks Paper for, in one place: the client builds its
// requests from this list, and the check below compares the same requests with
// what Paper accepts. Paper Desktop updates itself, so its tools can change
// under a helper that was working a minute ago.
//
// `without` says what stops working if Paper refuses the request. A request
// names every setting any Paper has used for it: `newer` ones that older
// versions don't know, and `older` ones that newer versions dropped. Before it
// goes out, it keeps only the settings this Paper lists (see fit()), because
// Paper refuses settings it doesn't know. A request is named after its tool,
// unless a tool is asked for two things.
export const REQUESTS = {
  get_basic_info: {
    args: ({ pageId }) => (pageId ? { pageId } : {}),
    without: 'the mirror can’t notice edits',
  },
  get_selection: {
    args: () => ({}),
    without: 'the mirror can’t see which frame you select',
  },
  get_jsx: {
    // Until December 2026 Paper took includeNodeIds and format. Since then it
    // always writes layer IDs, takes `styles`, and writes components as
    // components unless it's asked for the layers they draw.
    args: ({ fileId, nodeId }) => ({ fileId, nodeId, includeNodeIds: true, format: 'inline-styles', styles: 'inline', expandInstances: true }),
    older: ['includeNodeIds', 'format'], newer: ['styles', 'expandInstances'],
    without: 'frames can’t be shown',
  },
  // One layer of the frame on screen, written as inside its frame.
  layer: {
    tool: 'get_jsx',
    args: (values) => ({ ...REQUESTS.get_jsx.args(values), includeRootPositioning: true }),
    older: ['includeNodeIds', 'format'], newer: ['styles', 'expandInstances', 'includeRootPositioning'],
    without: 'Live reads the whole frame to see your edits to a layer',
  },
  // The names of the frame's layers, for comments.
  get_tree_summary: {
    args: ({ fileId, nodeId }) => ({ fileId, nodeIds: [nodeId], depth: 10 }),
    without: 'comments can’t show the name of the layer you point at',
  },
  // Every screen of a prototype, as an outline, for the agent making it.
  outline: {
    tool: 'get_tree_summary',
    args: ({ fileId, nodeIds }) => ({ fileId, nodeIds, depth: 10 }),
    without: 'an agent making a prototype reads each screen itself, which costs it more',
  },
  get_screenshot: {
    args: ({ fileId, nodeId, scale }) => ({ fileId, nodeId, scale }), newer: ['fileId'],
    without: 'layers the preview can’t draw itself are left out',
  },
  finish_working_on_nodes: {
    args: ({ fileId, nodeId }) => ({ fileId, ...(nodeId && { nodeIds: [nodeId] }) }), newer: ['fileId'],
    without: 'Paper’s “agent is working” dots stay for 40 seconds on a frame you’ve left',
  },
};

const EXAMPLE = { fileId: 'file', pageId: 'page', nodeId: 'node', nodeIds: ['node'], scale: 1 };

// Why Paper would refuse (or ignore) a setting, in words, or null.
function refusal(name, value, schema) {
  if (Array.isArray(schema.enum) && !schema.enum.includes(value)) return `“${name}” can’t be “${value}” any more`;
  const types = [schema.type].flat().filter(Boolean);
  const type = Array.isArray(value) ? 'array' : typeof value;
  if (types.length && !types.includes(type) && !(type === 'number' && types.includes('integer') && Number.isInteger(value))) return `“${name}” is now ${types.join(' or ')}`;
  if (type === 'number' && (value < schema.minimum || value > schema.maximum)) return `“${name}” can’t be ${value} any more`;
  return null;
}

// What changed in Paper's tools (from tools/list) that the mirror's requests
// don't fit: [{ tool, change, without }].
export function paperProblems(tools) {
  const problems = [];
  for (const [name, { tool = name, args, newer = [], older = [], without }] of Object.entries(REQUESTS)) {
    // Once per change: a tool that's gone is gone for everything it's asked for.
    const problem = (change) => { if (!problems.some((item) => item.tool === tool && item.change === change)) problems.push({ tool, change, without }); };
    const schema = tools.find((item) => item.name === tool)?.inputSchema;
    if (!schema) { problem('it’s gone'); continue; }
    const sent = args(EXAMPLE);
    const known = schema.properties ?? {};
    for (const name of schema.required ?? []) if (sent[name] === undefined) problem(`it now needs “${name}”`);
    for (const [name, value] of Object.entries(sent)) {
      if (!known[name]) { if (!newer.includes(name) && !older.includes(name)) problem(`it doesn’t know “${name}” any more`); continue; }
      const why = refusal(name, value, known[name]);
      if (why) problem(why);
    }
  }
  return problems;
}

// The request's settings that this Paper lists, so it doesn't refuse the ones
// it dropped or hasn't got yet. Without Paper's list, everything goes.
export function fit(args, schema) {
  const known = schema?.properties;
  if (!known) return args;
  return Object.fromEntries(Object.entries(args).filter(([name]) => known[name]));
}

// Whether Paper writes a single layer as it is inside its frame. A Paper that
// ignored the setting would leave out the layer's position.
export function readsLayers(tools) {
  const schema = tools.find((item) => item.name === 'get_jsx')?.inputSchema?.properties?.includeRootPositioning;
  return Boolean(schema) && !refusal('includeRootPositioning', true, schema);
}

export function describeProblem({ tool, change, without }) {
  return `Paper changed ${tool}: ${change}, so ${without}`;
}
