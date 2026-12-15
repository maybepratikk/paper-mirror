// Connect, Disconnect and the doctor read Codex's config.toml however Paper
// Mirror's server is written in it, and change only that server.
import { existsSync, mkdirSync, mkdtempSync, readFileSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { agentCommand, agentFiles, connectAgent, disconnectAgent, scanAgents, settingsProblem } from '../bridge/agents.mjs';

const OLD = { command: '/old/node', args: ['/old/bridge.mjs', 'mcp'] };
const NEW = { command: '/new/node', args: ['/new/bridge.mjs', 'mcp'] };
const old = 'command = "/old/node", args = ["/old/bridge.mjs", "mcp"]';
const added = (eol = '\n') => ['[mcp_servers.pmirror]', 'command = "/new/node"', 'args = ["/new/bridge.mjs","mcp"]', '# Waiting for comments takes a few minutes per call.', 'tool_timeout_sec = 300', ''].join(eol);
const inline = 'pmirror = { command = "/new/node", args = ["/new/bridge.mjs","mcp"], tool_timeout_sec = 300 }';

function codex(text: string) {
  const home = mkdtempSync(join(tmpdir(), 'pm-codex-'));
  mkdirSync(join(home, '.codex'));
  const { config } = agentFiles(home).codex;
  writeFileSync(config, text);
  return { home, config, now: () => readFileSync(config, 'utf8') };
}

// Each form: what Connect leaves, and what Disconnect leaves after it.
const FORMS: { name: string, before: string, was: object | null, connected: string, disconnected: string }[] = [
  {
    name: 'a table, between other settings',
    before: `model = "o3"\n\n[mcp_servers.pmirror]\ncommand = "/old/node"\nargs = ["/old/bridge.mjs", "mcp"]\n\n[mcp_servers.other]\ncommand = "x"\n`,
    was: OLD,
    connected: `model = "o3"\n\n[mcp_servers.other]\ncommand = "x"\n\n${added()}`,
    disconnected: 'model = "o3"\n\n[mcp_servers.other]\ncommand = "x"\n',
  },
  {
    name: 'a table with a table of its own under it, and a comment before the next',
    before: `[mcp_servers.pmirror]\ncommand = "/old/node"\nargs = ["/old/bridge.mjs", "mcp"]\n\n[mcp_servers.pmirror.env]\nA = "1"\n\n# Another server\n[mcp_servers.other]\ncommand = "x"\n`,
    was: OLD,
    connected: `# Another server\n[mcp_servers.other]\ncommand = "x"\n\n${added()}`,
    disconnected: '# Another server\n[mcp_servers.other]\ncommand = "x"\n',
  },
  {
    name: 'a table named with spaces and quotes, its list over several lines',
    before: `[ mcp_servers . "pmirror" ] # mine\ncommand = '/old/node'\nargs = [\n  "/old/bridge.mjs", # helper\n  "mcp",\n]\n[mcp_servers.other]\ncommand = "x"\n`,
    was: OLD,
    connected: `[mcp_servers.other]\ncommand = "x"\n\n${added()}`,
    disconnected: '[mcp_servers.other]\ncommand = "x"\n',
  },
  {
    name: 'an inline table under [mcp_servers]',
    before: `[mcp_servers]\nother = { command = "x" }\npmirror = { ${old} }\n\n[profiles.a]\nmodel = "o3"\n`,
    was: OLD,
    connected: `[mcp_servers]\nother = { command = "x" }\n\n[profiles.a]\nmodel = "o3"\n\n${added()}`,
    disconnected: '[mcp_servers]\nother = { command = "x" }\n\n[profiles.a]\nmodel = "o3"\n',
  },
  {
    name: 'keys with dots under [mcp_servers]',
    before: '[mcp_servers]\npmirror.command = "/old/node"\npmirror.args = ["/old/bridge.mjs", "mcp"]\nother.command = "x"\n',
    was: OLD,
    connected: `[mcp_servers]\nother.command = "x"\n\n${added()}`,
    disconnected: '[mcp_servers]\nother.command = "x"\n',
  },
  {
    name: 'keys with dots at the top, before the tables',
    before: 'model = "o3"\nmcp_servers.pmirror.command = "/old/node"\nmcp_servers.pmirror.args = ["/old/bridge.mjs", "mcp"]\nmcp_servers.other.command = "x"\n\n[profiles.a]\nmodel = "o3"\n',
    was: OLD,
    connected: `model = "o3"\nmcp_servers.other.command = "x"\n\n[profiles.a]\nmodel = "o3"\n\n${added()}`,
    disconnected: 'model = "o3"\nmcp_servers.other.command = "x"\n\n[profiles.a]\nmodel = "o3"\n',
  },
  {
    name: 'an inline table at the top, with quoted keys',
    before: `"mcp_servers".'pmirror' = { ${old} }\nmcp_servers.other = { command = "x" }\n`,
    was: OLD,
    connected: `mcp_servers.other = { command = "x" }\n\n${added()}`,
    disconnected: 'mcp_servers.other = { command = "x" }\n',
  },
  {
    // A [table] can't add to an inline table, so it goes in there.
    name: 'all of mcp_servers as one inline table, Paper Mirror last',
    before: `mcp_servers = { other = { command = "x" }, pmirror = { ${old} } }\n\n[profiles.a]\nmodel = "o3"\n`,
    was: OLD,
    connected: `mcp_servers = { other = { command = "x" }, ${inline} }\n\n[profiles.a]\nmodel = "o3"\n`,
    disconnected: 'mcp_servers = { other = { command = "x" } }\n\n[profiles.a]\nmodel = "o3"\n',
  },
  {
    name: 'all of mcp_servers as one inline table, Paper Mirror first',
    before: `mcp_servers = { pmirror = { ${old} }, other = { command = "x" } }\n`,
    was: OLD,
    connected: `mcp_servers = { other = { command = "x" }, ${inline} }\n`,
    disconnected: 'mcp_servers = { other = { command = "x" } }\n',
  },
  {
    name: 'an empty inline mcp_servers',
    before: 'mcp_servers = {}\n',
    was: null,
    connected: `mcp_servers = { ${inline} }\n`,
    disconnected: 'mcp_servers = { }\n',
  },
  {
    // What Connect used to write over an inline one: two at once, both go.
    name: 'set up twice, inline and as a table',
    before: `[mcp_servers]\npmirror = { ${old} }\n\n[mcp_servers.pmirror]\ncommand = "/old/node"\nargs = ["/old/bridge.mjs", "mcp"]\n`,
    was: OLD,
    connected: `[mcp_servers]\n\n${added()}`,
    disconnected: '[mcp_servers]\n',
  },
  {
    name: 'only in words: a string over several lines and a comment',
    before: 'notes = """\n[mcp_servers.pmirror]\ncommand = "fake"\n"""\n# [mcp_servers.pmirror]\n[mcp_servers.other]\ncommand = "x"\n',
    was: null,
    connected: `notes = """\n[mcp_servers.pmirror]\ncommand = "fake"\n"""\n# [mcp_servers.pmirror]\n[mcp_servers.other]\ncommand = "x"\n\n${added()}`,
    disconnected: 'notes = """\n[mcp_servers.pmirror]\ncommand = "fake"\n"""\n# [mcp_servers.pmirror]\n[mcp_servers.other]\ncommand = "x"\n',
  },
  {
    name: 'not there yet, with Windows line ends',
    before: 'model = "o3"\r\n\r\n[mcp_servers.other]\r\ncommand = "x"\r\n',
    was: null,
    connected: `model = "o3"\r\n\r\n[mcp_servers.other]\r\ncommand = "x"\r\n\r\n${added('\r\n')}`,
    disconnected: 'model = "o3"\r\n\r\n[mcp_servers.other]\r\ncommand = "x"\r\n',
  },
  {
    // Read without it, and written without it, as the JSON files are.
    name: 'a file that starts with a byte order mark',
    before: '\ufeff[mcp_servers.pmirror]\ncommand = "/old/node"\nargs = ["/old/bridge.mjs", "mcp"]\n\n[mcp_servers.other]\ncommand = "x"\n',
    was: OLD,
    connected: `[mcp_servers.other]\ncommand = "x"\n\n${added()}`,
    disconnected: '[mcp_servers.other]\ncommand = "x"\n',
  },
  {
    name: 'an empty file',
    before: '',
    was: null,
    connected: added(),
    disconnected: '',
  },
];

describe('Codex’s config.toml, however Paper Mirror’s server is written in it', () => {
  for (const form of FORMS) {
    it(form.name, () => {
      const { home, now } = codex(form.before);
      expect(agentCommand('codex', home)).toEqual(form.was);
      expect(scanAgents({ home }).codex.configured).toBe(Boolean(form.was));
      expect(settingsProblem('codex', home)).toBe(null);
      connectAgent('codex', { ...NEW, home });
      expect(now()).toBe(form.connected);
      expect(agentCommand('codex', home)).toEqual(NEW);
      connectAgent('codex', { ...NEW, home });
      expect(now()).toBe(form.connected);
      disconnectAgent('codex', { home });
      expect(now()).toBe(form.disconnected);
      expect(agentCommand('codex', home)).toBe(null);
      expect(scanAgents({ home }).codex.configured).toBe(false);
    });
  }

  it('leaves settings that aren’t TOML as they are, and says so', () => {
    const before = `model = "o3\n[mcp_servers.pmirror]\n${old.replace(', ', '\n')}\n`;
    const { home, config, now } = codex(before);
    expect(settingsProblem('codex', home)).toBe('invalid');
    expect(() => connectAgent('codex', { ...NEW, home })).toThrow('isn’t valid TOML');
    expect(() => disconnectAgent('codex', { home })).toThrow('isn’t valid TOML');
    expect(now()).toBe(before);
    expect(existsSync(`${config}.bak-pmirror`)).toBe(false);
    // What can be read of it still is.
    expect(agentCommand('codex', home)).toEqual(OLD);
  });

  it('keeps a copy of what was there before it changes it', () => {
    const before = `model = "o3"\n\n[mcp_servers]\npmirror = { ${old} }\n`;
    const { home, config } = codex(before);
    connectAgent('codex', { ...NEW, home });
    expect(readFileSync(`${config}.bak-pmirror`, 'utf8')).toBe(before);
  });

  it('doesn’t write when there’s nothing to take out', () => {
    const before = 'model = "o3"   \n\n\n';
    const { home, config, now } = codex(before);
    disconnectAgent('codex', { home });
    expect(now()).toBe(before);
    expect(existsSync(`${config}.bak-pmirror`)).toBe(false);
  });
});
