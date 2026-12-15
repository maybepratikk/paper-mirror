import { createServer } from 'node:http';
import { createHash, randomUUID } from 'node:crypto';
import { PaperClient } from './paper.mjs';
import { pageCsp, scriptHash } from './render.mjs';
import { createStore } from './store.mjs';
import { createFontIndex } from './fonts.mjs';
import { createReadStream } from 'node:fs';
import { Watcher } from './watcher.mjs';
import { createComments, MAX_COMMENT_BYTES } from './comments.mjs';
import { AUTOPILOT_AGENT, createAutopilot, findClaude } from './autopilot.mjs';
import { AGENT_GRACE, KNOWN, connectAgent, createAgentRegistry, disconnectAgent, scanAgents } from './agents.mjs';

export const PORT = 47831;
const PING_MS = 15_000;
const AGENT_AT_WORK = 3 * 60_000; // about how long an agent works on the comments it picked up

function normalizeSite(site) {
  const url = new URL(site);
  if (!['http:', 'https:'].includes(url.protocol)) throw new Error('The site must be an http(s) URL.');
  return url.origin;
}

// The bridge is the only process that talks to Paper. Browsers reach it on
// 127.0.0.1 only, and only from the site(s) it was started for.
export function createBridge({ sites = [], paperFactory, store = createStore(), assets = new Map(), version = 'dev', log = () => {}, onUpdate = null, onViewer = null, onCommentsSent = null, autopilotOptions = {}, agentsHome = undefined, mcpCommand = { command: process.execPath, args: [process.argv[1], 'mcp'] }, fontIndex = createFontIndex(), agentGrace = AGENT_GRACE } = {}) {
  const comments = createComments({
    store,
    onSent: (batch) => { onCommentsSent?.(batch); autopilot.sent(); },
    // The agent resolved some: every open tab shows them done (or without
    // them, if the user turned that off), and the design they changed.
    onChange: ({ fileId, comments: list }) => { broadcast('comments', { fileId, comments: list }); watcher.edited(fileId); },
    keepResolved: () => settingsNow().showChanges,
    isHeld: (taker) => holds(taker),
  });
  // The page's settings, with their defaults.
  const settingsNow = () => ({ showChanges: store.settings().showChanges !== false });
  const agents = createAgentRegistry({
    grace: agentGrace,
    onChange: () => broadcast('agents', agentsStatus()),
    // When an agent goes, the comments it had wait for an agent again.
    onGone: () => freeGone(),
  });
  // Every agent that could pick up comments: live, installed, set up or not.
  function agentsStatus() {
    const scan = scanAgents({ home: agentsHome, claudeBin: autopilotOptions.claude ?? findClaude });
    const live = agents.list();
    return {
      agents: KNOWN.map(({ key, name }) => ({ key, name, ...scan[key], live: live.filter((session) => session.key === key) })),
      others: live.filter((session) => session.key === 'other'),
      waiting: agents.waiting(),
    };
  }
  // This start of the helper: Autopilot's run checks it's still working for it.
  const helperId = randomUUID();
  const autopilot = createAutopilot({
    comments, store, log, helperId, ...autopilotOptions, agentWaiting: () => agents.waiting(),
    notify: (status) => broadcast('autopilot', status),
    onRevert: (fileId) => { broadcast('comments', { fileId, comments: comments.list(fileId) }); watcher.edited(fileId); },
    onClaim: (fileId) => broadcast('comments', { fileId, comments: comments.list(fileId) }),
  });
  // Whether a taker still has the comments it picked up: a live session, or
  // Autopilot while it runs (a run the helper lost, when it crashed, stops by
  // itself). Right after the helper starts, every taker has them for as long
  // as an agent has to come back: one still at work is back as soon as its
  // pmirror mcp finds the helper again, and its comments mustn't go to a
  // second agent, or to Autopilot, meanwhile.
  let justStarted = true;
  function holds(taker) {
    if (justStarted) return true;
    return taker === AUTOPILOT_AGENT ? autopilot.running : agents.has(taker);
  }
  // The comments of a taker that's gone wait for an agent again: open tabs
  // hear so, waiting agents get them (comments.release wakes them), and
  // Autopilot takes them if it's on and no agent is waiting. Once the helper
  // has started, so does anything sent that no agent has.
  let closed = false;
  function freeGone(started = false) {
    if (closed) return;
    const freed = comments.release();
    for (const file of freed) broadcast('comments', file);
    if ((freed.length || started) && comments.unclaimed()) autopilot.sent();
  }
  const starting = setTimeout(() => { justStarted = false; freeGone(true); }, agentGrace);
  starting.unref?.();
  // Whether another agent has this comment: then it's never handed to agent too.
  const heldByOther = (comment, agent) => {
    const by = comment.deliveredAt ? comment.deliveredTo : null;
    return Boolean(by) && by !== agent && holds(by);
  };
  const siteOrigins = sites.map(normalizeSite);
  const localOrigins = [`http://127.0.0.1:${PORT}`, `http://localhost:${PORT}`];
  const allowedOrigins = new Set([...siteOrigins, ...localOrigins]);
  const viewers = new Map(); // connection id -> response
  let pickedUpAt = 0; // when an agent last picked up comments: its edits come next
  // The layers of each prototype request's screens, read from Paper when it's
  // made, for the agent: in memory only, never with the request on disk.
  const outlines = new Map(); // request id -> Promise<{ id: outline } | null>
  const withOutlines = (list) => Promise.all(list.map(async (comment) => {
    const layers = comment.kind === 'prototype' ? await outlines.get(comment.id) : null;
    return layers ? { ...comment, outlines: layers } : comment;
  }));
  let watcher;
  // Paper is only asked something while a preview tab is open and not paused (and
  // the watcher only does while you can see it), or to take its marks away after.
  const canRead = () => Boolean(watcher?.active || watcher?.unmarking);
  const onCall = () => store.recordCall();
  // Frames with shaders allow the inlined /shader-runtime.js by this hash.
  const runtimeAsset = assets.get('/shader-runtime.js');
  const runtimeHash = runtimeAsset ? scriptHash(runtimeAsset.bytes.toString('utf8')) : null;
  // Installed fonts a preview uses are served at /fonts/<key>/<id>. The key is
  // new at every start, so other websites can't probe which fonts are installed.
  const fontKey = randomUUID().replaceAll('-', '');
  const servedFonts = new Map(); // id -> face
  const fonts = fontIndex && {
    prepare: () => fontIndex.prepare(),
    lookup: (family) => fontIndex.lookup(family),
    get origin() { return `http://127.0.0.1:${port}`; },
    url(face) {
      const id = createHash('sha256').update(face.path).digest('base64url').slice(0, 16);
      servedFonts.set(id, face);
      return `http://127.0.0.1:${port}/fonts/${fontKey}/${id}`;
    },
  };
  const paperOptions = { onCall, onProblem: log, runtimeHash, fonts };
  const paper = paperFactory ? paperFactory(canRead, paperOptions) : new PaperClient(canRead, paperOptions);
  let frame = null; // { etag, html }
  let server;
  let port = PORT;

  function send(res, event, data) {
    res.write(`event: ${event}\ndata: ${JSON.stringify(data)}\n\n`);
  }

  function broadcast(event, data) {
    for (const res of viewers.values()) send(res, event, data);
  }

  let frameOf = null; // a copy of a file has the same frames, with the same ids
  function setFrame(html, { fileId, nodeId }) {
    const etag = createHash('sha256').update(html).digest('base64url').slice(0, 22);
    const id = `${fileId} ${nodeId}`;
    if (frame?.etag === etag && frameOf === id) return false;
    frame = { etag, html };
    frameOf = id;
    return true;
  }

  // A newer helper the toolbar can offer: { version, canInstall }, plus
  // progress (0–1, or null when the size is unknown) while it downloads, or
  // failed when the download didn't work.
  let update = null;
  const state = () => ({ ...watcher.status(), update, autopilot: autopilot.status(), agents: agentsStatus(), settings: settingsNow() });

  watcher = new Watcher({
    paper, store, log,
    mode: store.settings().mode,
    busy: () => autopilot.running || Date.now() - pickedUpAt < AGENT_AT_WORK,
    onStatus: (status) => {
      // No frame (nothing selected, or Paper closed): new tabs and reloads must
      // not get the last frame either.
      if (!status.target) frame = null;
      broadcast('state', { ...status, update });
    },
    onFrame: ({ html }) => { if (setFrame(html, watcher.target)) broadcast('frame', frame); },
  });

  function corsHeaders(origin) {
    return origin && allowedOrigins.has(origin)
      ? { 'Access-Control-Allow-Origin': origin, Vary: 'Origin' }
      : { Vary: 'Origin' };
  }

  // The local page posts phone frames to the site's relay.
  const localCsp = () => `${pageCsp({ runtimeHash, connectSrc: siteOrigins.join(" "), helperOrigin: `http://127.0.0.1:${port}` })}; frame-ancestors 'none'`;

  function openEvents(req, res, cors, url) {
    res.writeHead(200, {
      ...cors,
      'Content-Type': 'text/event-stream; charset=utf-8',
      'Cache-Control': 'no-store',
      Connection: 'keep-alive',
      'X-Accel-Buffering': 'no',
    });
    res.write('retry: 2000\n\n');
    const given = url.searchParams.get('c');
    const id = given && /^[\w-]{8,64}$/.test(given) && !viewers.has(given) ? given : randomUUID();
    const wasIdle = viewers.size === 0;
    viewers.set(id, res);
    send(res, 'state', state());
    if (frame) send(res, 'frame', frame);
    const ping = setInterval(() => send(res, 'ping', { at: Date.now() }), PING_MS);
    if (wasIdle) log('A preview tab is open. Watching Paper.');
    onViewer?.();
    watcher.addViewer(id, url.searchParams.get('visible') !== '0', url.searchParams.get('here') === '1');
    req.on('close', () => {
      clearInterval(ping);
      viewers.delete(id);
      watcher.removeViewer(id);
      if (viewers.size === 0) frame = null; // no tab open: keep no copy of the design
      if (viewers.size === 0) log('No preview tabs are open. Paper Mirror stopped reading from Paper.');
    });
  }

  function control(action, url) {
    switch (action) {
      case 'pause': watcher.pause(); return true;
      case 'activity': watcher.activity(); return true;
      case 'resume': watcher.resume(); return true;
      case 'refresh': watcher.refresh(); return true;
      case 'glance': watcher.glance(); return true;
      case 'mode': watcher.setMode(url.searchParams.get('m')); return true;
      case 'frame': watcher.pick(url.searchParams.get('id') ?? ''); return true;
      case 'update':
        if (!update?.canInstall || !onUpdate) return false;
        // Answer first, then restart: the launcher brings the new version up.
        setTimeout(() => onUpdate(), 100);
        return true;
      case 'view':
        watcher.view(url.searchParams.get('c') ?? '', { visible: url.searchParams.get('visible') === '1', returned: url.searchParams.get('returned') === '1', here: url.searchParams.get('here') === '1', looking: url.searchParams.get('looking') === '1' });
        return true;
      default: return false;
    }
  }

  // A JSON request body, up to `limit` bytes.
  function readJson(req, limit) {
    return new Promise((resolve, reject) => {
      let size = 0;
      const chunks = [];
      req.on('data', (chunk) => {
        size += chunk.length;
        if (size > limit) { reject(new Error('Too large')); req.destroy(); return; }
        chunks.push(chunk);
      });
      req.on('end', () => { try { resolve(JSON.parse(Buffer.concat(chunks).toString('utf8'))); } catch (error) { reject(error); } });
      req.on('error', reject);
    });
  }

  // Any web page can send requests here, so a malformed one (for example the
  // path "//") must get an error response, never stop the helper.
  function handler(req, res) {
    try {
      handle(req, res);
    } catch {
      if (!res.headersSent) res.writeHead(400);
      res.end();
    }
  }

  function handle(req, res) {
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Referrer-Policy', 'no-referrer');
    res.setHeader('Cache-Control', 'no-store');
    // Reject DNS rebinding: the Host must be this machine's loopback address.
    const host = req.headers.host;
    if (host !== `127.0.0.1:${port}` && host !== `localhost:${port}`) { res.writeHead(400).end(); return; }

    const url = new URL(req.url ?? '/', `http://${host}`);
    const origin = req.headers.origin;
    const cors = corsHeaders(origin);

    // Font files for previews. The preview frame has no origin ("null"), so
    // this is checked by the per-start key instead of the site list.
    if (url.pathname.startsWith('/fonts/')) {
      const [, , key, id] = url.pathname.split('/');
      const face = key === fontKey ? servedFonts.get(id) : null;
      if (req.method !== 'GET' || !face || (origin && origin !== 'null' && !allowedOrigins.has(origin))) { res.writeHead(404).end(); return; }
      res.writeHead(200, {
        'Content-Type': face.format === 'opentype' ? 'font/otf' : 'font/ttf',
        'Access-Control-Allow-Origin': '*',
        'Cache-Control': 'private, max-age=86400',
      });
      createReadStream(face.path).on('error', () => res.destroy()).pipe(res);
      return;
    }

    if (req.method === 'OPTIONS') {
      const preflightOk = url.pathname === '/status' || (origin && allowedOrigins.has(origin));
      res.writeHead(preflightOk ? 204 : 403, {
        ...(url.pathname === '/status' ? { 'Access-Control-Allow-Origin': '*' } : cors),
        'Access-Control-Allow-Methods': 'GET, POST, PUT, DELETE',
        'Access-Control-Allow-Headers': 'Content-Type',
        'Access-Control-Allow-Private-Network': 'true',
        'Access-Control-Max-Age': '600',
      }).end();
      return;
    }

    // Any page can ask whether a bridge is running, so the setup page can tell
    // "not running" apart from "running for another site". It learns nothing else.
    // The site it was installed for goes only to that site and to asks with no
    // Origin: its own page (Chrome sends none to the same origin) and this
    // computer. Another site's page always sends one, so it never sees it.
    if (url.pathname === '/status' && req.method === 'GET') {
      const body = { app: 'paper-mirror', version, allowed: !origin || allowedOrigins.has(origin) };
      if (!origin || allowedOrigins.has(origin)) body.site = siteOrigins[0] ?? null;
      if (!origin) Object.assign(body, { sites: siteOrigins, viewers: viewers.size });
      res.writeHead(200, { 'Access-Control-Allow-Origin': '*', 'Content-Type': 'application/json' }).end(JSON.stringify(body));
      return;
    }

    // The live parts, the event stream and the controls, are only for the
    // allowed site(s) and the helper's own page. Requests without an Origin
    // header must not come from another site either: an <img> pointing at
    // /events would otherwise keep a stream open and make the helper read Paper.
    const live = url.pathname === '/events' || url.pathname.startsWith('/control/') || url.pathname === '/comments' || url.pathname === '/comments/send' || url.pathname === '/comments/cancel' || url.pathname === '/comments/undo' || url.pathname === '/layer-names' || url.pathname === '/links' || url.pathname === '/prototype' || url.pathname === '/autopilot' || url.pathname === '/settings' || url.pathname === '/agents' || url.pathname === '/agents/connect' || url.pathname === '/agents/disconnect' || url.pathname.startsWith('/agent/');
    const fetchSite = req.headers['sec-fetch-site'];
    if (live && (origin ? !allowedOrigins.has(origin) : fetchSite === 'cross-site' || fetchSite === 'same-site')) {
      res.writeHead(403, cors).end();
      return;
    }

    if (url.pathname === '/events') {
      if (req.method !== 'GET') { res.writeHead(405, cors).end(); return; }
      openEvents(req, res, cors, url);
      return;
    }

    // Agents: GET who's connected and installed; POST /agents/connect { key }
    // adds Paper Mirror to that agent's config (the user clicked Connect).
    if (url.pathname === '/agents' || url.pathname === '/agents/connect' || url.pathname === '/agents/disconnect') {
      const reply = () => res.writeHead(200, { ...cors, 'Content-Type': 'application/json' }).end(JSON.stringify(agentsStatus()));
      if (url.pathname === '/agents' && req.method === 'GET') { reply(); return; }
      if (url.pathname === '/agents' || req.method !== 'POST') { res.writeHead(405, cors).end(); return; }
      const connect = url.pathname === '/agents/connect';
      readJson(req, 1000).then((body) => {
        if (!KNOWN.some((agent) => agent.key === body?.key)) { res.writeHead(400, cors).end(); return; }
        try { if (connect) connectAgent(body.key, { ...mcpCommand, home: agentsHome }); else disconnectAgent(body.key, { home: agentsHome }); } catch (error) { log(`connect ${body.key}: ${error.message}`); res.writeHead(500, cors).end(); return; }
        broadcast('agents', agentsStatus());
        reply();
      }, () => res.writeHead(400, cors).end());
      return;
    }

    // Autopilot: GET its status, POST { enabled } to switch it. Asked without
    // an Origin (pmirror doctor, or this helper's own page), it also says which
    // Claude Code it runs, so the doctor checks that one.
    if (url.pathname === '/autopilot') {
      const reply = () => res.writeHead(200, { ...cors, 'Content-Type': 'application/json' })
        .end(JSON.stringify(origin ? autopilot.status() : { ...autopilot.status(), claude: autopilot.claudePath() }));
      if (req.method === 'GET') { reply(); return; }
      if (req.method !== 'POST') { res.writeHead(405, cors).end(); return; }
      readJson(req, 1000).then((body) => { autopilot.setEnabled(body?.enabled === true); reply(); }, () => res.writeHead(400, cors).end());
      return;
    }

    // Settings: GET them, POST { showChanges } to switch showing what an agent
    // changed. Off, the done comments go at once.
    if (url.pathname === '/settings') {
      const reply = () => res.writeHead(200, { ...cors, 'Content-Type': 'application/json' }).end(JSON.stringify(settingsNow()));
      if (req.method === 'GET') { reply(); return; }
      if (req.method !== 'POST') { res.writeHead(405, cors).end(); return; }
      readJson(req, 1000).then((body) => {
        if (typeof body?.showChanges !== 'boolean') { res.writeHead(400, cors).end(); return; }
        store.saveSettings({ showChanges: body.showChanges });
        if (!body.showChanges) for (const file of comments.clearResolved()) broadcast('comments', file);
        broadcast('settings', settingsNow());
        reply();
      }, () => res.writeHead(400, cors).end());
      return;
    }

    // The Paper names of the frame's layers, while you comment on it (1 Paper
    // call, then kept while a mirror is open). again=1 asks again for layers
    // added since, at most every 30 seconds.
    if (url.pathname === '/layer-names') {
      if (req.method !== 'GET') { res.writeHead(405, cors).end(); return; }
      const frameId = url.searchParams.get('frame') ?? '';
      if (!/^[\w:-]{1,80}$/.test(frameId)) { res.writeHead(400, cors).end(); return; }
      watcher.names(frameId, url.searchParams.get('again') === '1').then(
        (names) => res.writeHead(200, { ...cors, 'Content-Type': 'application/json' }).end(JSON.stringify({ frame: frameId, names })),
        () => res.writeHead(500, cors).end(),
      );
      return;
    }

    // Prototypes: GET /links?file= gives the file's links (which layer opens
    // which frame); POST /prototype?file= asks the agent to link the frames
    // selected in Paper, at least two. It goes at once, like sent comments.
    if (url.pathname === '/links' || url.pathname === '/prototype') {
      const fileId = url.searchParams.get('file') ?? '';
      if (!/^[\w:-]{1,80}$/.test(fileId)) { res.writeHead(400, cors).end(); return; }
      const reply = (body) => res.writeHead(200, { ...cors, 'Content-Type': 'application/json' }).end(JSON.stringify(body));
      if (url.pathname === '/links') {
        if (req.method !== 'GET') { res.writeHead(405, cors).end(); return; }
        reply({ links: comments.links(fileId) });
        return;
      }
      if (req.method !== 'POST') { res.writeHead(405, cors).end(); return; }
      const screens = watcher.frames.filter((frame) => frame.fileId === fileId).map(({ nodeId, name }) => ({ node: nodeId, name: name ?? '' }));
      const result = screens.length > 1 ? comments.prototype(fileId, screens) : null;
      if (!result) { res.writeHead(409, cors).end(); return; }
      const { id } = result.request;
      if (!outlines.has(id)) {
        outlines.set(id, watcher.outlines(fileId, result.request.screens.map((screen) => screen.node)));
        for (const old of [...outlines.keys()].slice(0, -10)) outlines.delete(old);
      }
      broadcast('comments', { fileId, comments: result.comments });
      reply({ comments: result.comments });
      return;
    }

    // Comments for the agent, per Paper file: GET lists them, PUT adds or
    // updates one, DELETE removes one, POST /comments/send sends the drafts,
    // POST /comments/undo?id= sends a done one back to be undone.
    // Every change goes out to all open tabs, so they stay in step.
    if (url.pathname === '/comments' || url.pathname === '/comments/send' || url.pathname === '/comments/cancel' || url.pathname === '/comments/undo') {
      const fileId = url.searchParams.get('file') ?? '';
      if (!/^[\w:-]{1,80}$/.test(fileId)) { res.writeHead(400, cors).end(); return; }
      const reply = (body) => res.writeHead(200, { ...cors, 'Content-Type': 'application/json' }).end(JSON.stringify(body));
      const changed = (list) => { broadcast('comments', { fileId, comments: list }); reply({ comments: list }); };
      if (url.pathname === '/comments/send') {
        if (req.method !== 'POST') { res.writeHead(405, cors).end(); return; }
        const result = comments.send(fileId);
        broadcast('comments', { fileId, comments: result.comments });
        reply(result);
        return;
      }
      if (url.pathname === '/comments/undo') {
        if (req.method !== 'POST') { res.writeHead(405, cors).end(); return; }
        const result = comments.undo(fileId, url.searchParams.get('id') ?? '');
        broadcast('comments', { fileId, comments: result.comments });
        reply(result);
        return;
      }
      // Cancel: sent comments no agent has yet come back as drafts, and
      // Autopilot stops (what it hadn't resolved comes back when it has).
      // Another agent that has them works on in its own chat.
      if (url.pathname === '/comments/cancel') {
        if (req.method !== 'POST') { res.writeHead(405, cors).end(); return; }
        autopilot.cancel();
        const result = comments.cancel(fileId);
        broadcast('comments', { fileId, comments: result.comments });
        reply(result);
        return;
      }
      if (req.method === 'GET') { reply({ comments: comments.list(fileId) }); return; }
      // read=1: you read a done comment and closed it (see comments.read).
      if (req.method === 'DELETE') { const id = url.searchParams.get('id') ?? ''; changed(url.searchParams.get('read') === '1' ? comments.read(fileId, id) : comments.remove(fileId, id)); return; }
      if (req.method !== 'PUT') { res.writeHead(405, cors).end(); return; }
      readJson(req, MAX_COMMENT_BYTES).then(
        (body) => {
          const list = comments.put(fileId, body?.comment);
          if (list) changed(list); else res.writeHead(400, cors).end();
        },
        () => { if (!res.headersSent) res.writeHead(400, cors).end(); },
      );
      return;
    }

    // For the user's agent (pmirror mcp, on this computer): the open comments,
    // waiting for the next send, and resolving them. Like the rest, never
    // reachable from another website.
    if (url.pathname.startsWith('/agent/')) {
      const reply = (body) => res.writeHead(200, { ...cors, 'Content-Type': 'application/json' }).end(JSON.stringify(body));
      // Open tabs show that an agent has these ("Iterating", not "Waiting for agent").
      const pickedUp = (batch) => {
        for (const fileId of new Set(batch.map((comment) => comment.file))) broadcast('comments', { fileId, comments: comments.list(fileId) });
      };
      // Listing counts as picking up, so wait_for_comments won't hand them over again.
      if (url.pathname === '/agent/comments' && req.method === 'GET') {
        const agent = url.searchParams.get('agent');
        // It's live while it asks, so what it picks up is freed only if it goes.
        res.on('close', agents.opened(agent, 'list'));
        comments.wait(0, undefined, agent).then((batch) => {
          const open = comments.open().filter((comment) => !heldByOther(comment, agent));
          if (open.length) pickedUpAt = Date.now();
          pickedUp(batch);
          return withOutlines(open);
        }).then((open) => reply({ comments: open }));
        return;
      }
      if (url.pathname === '/agent/helper' && req.method === 'GET') { reply({ helper: helperId }); return; }
      if (url.pathname === '/agent/hello' && req.method === 'POST') {
        readJson(req, 2000).then((body) => { agents.hello(body?.id, body?.client?.name, body?.client?.version); reply({ ok: true }); }, () => res.writeHead(400, cors).end());
        return;
      }
      if (url.pathname === '/agent/wait' && req.method === 'GET') {
        const seconds = Math.min(600, Math.max(1, Number(url.searchParams.get('timeout')) || 240));
        const stop = new AbortController();
        const agent = url.searchParams.get('agent');
        const done = agents.opened(agent, 'wait');
        req.on('close', () => { done(); stop.abort(); });
        comments.wait(seconds * 1000, stop.signal, agent).then((batch) => {
          if (stop.signal.aborted && !batch.length) return;
          if (batch.length) pickedUpAt = Date.now();
          pickedUp(batch);
          withOutlines(batch).then((list) => reply({ comments: list }));
        });
        return;
      }
      if (url.pathname === '/agent/next-send' && req.method === 'GET') {
        const seconds = Math.min(600, Math.max(1, Number(url.searchParams.get('timeout')) || 240));
        const stop = new AbortController();
        const done = agents.opened(url.searchParams.get('agent'), 'listen');
        req.on('close', () => { done(); stop.abort(); });
        comments.nextSend(seconds * 1000, stop.signal).then((waitingCount) => { if (!stop.signal.aborted) reply({ waiting: waitingCount }); });
        return;
      }
      // A prototype's links: they replace the earlier ones from its frames, and
      // the request is done. Open tabs make those layers clickable.
      if (url.pathname === '/agent/links' && req.method === 'POST') {
        readJson(req, 200_000).then(
          (body) => {
            const result = typeof body?.id === 'string' ? comments.link(body.id, body.links) : null;
            if (!result) { reply({ linked: null }); return; }
            outlines.delete(body.id);
            broadcast('comments', { fileId: result.fileId, comments: result.comments });
            broadcast('links', { fileId: result.fileId, links: result.links });
            reply({ linked: result.linked });
          },
          () => { if (!res.headersSent) res.writeHead(400, cors).end(); },
        );
        return;
      }
      if (url.pathname === '/agent/resolve' && req.method === 'POST') {
        readJson(req, 100_000).then(
          // The ones it couldn't do go back first: never resolved as done too.
          (body) => { const returned = comments.giveBack(body?.reasons); reply({ resolved: comments.resolve(body?.ids, body?.notes), returned }); },
          () => { if (!res.headersSent) res.writeHead(400, cors).end(); },
        );
        return;
      }
      res.writeHead(404, cors).end();
      return;
    }

    if (url.pathname.startsWith('/control/')) {
      if (req.method !== 'POST') { res.writeHead(405, cors).end(); return; }
      if (!control(url.pathname.slice('/control/'.length), url)) { res.writeHead(404, cors).end(); return; }
      res.writeHead(200, { ...cors, 'Content-Type': 'application/json' }).end(JSON.stringify(state()));
      return;
    }

    // The page's own files are public (the same ones npm and the site publish),
    // so the page opens however you get there: typed, from the terminal, or from
    // a link in a chat, a README or the setup page. It can't be framed, and the
    // page that linked to it can't reach into it.
    if (req.method !== 'GET') { res.writeHead(405).end(); return; }
    const asset = assets.get(url.pathname === '/' ? '/index.html' : url.pathname);
    if (!asset) { res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' }).end('Not found'); return; }
    const headers = { 'Content-Type': asset.mime };
    if (asset.mime.startsWith('text/html')) Object.assign(headers, { 'Content-Security-Policy': localCsp(), 'Cross-Origin-Opener-Policy': 'same-origin' });
    res.writeHead(200, headers).end(asset.bytes);
  }

  return {
    comments,
    get viewers() { return viewers.size; },
    // Whether someone is looking at a preview right now (a tab in front).
    get watching() { return watcher.visible; },
    get update() { return update; },
    setUpdate(value) {
      if (JSON.stringify(value) === JSON.stringify(update)) return;
      update = value;
      broadcast('state', state());
    },
    async listen(listenPort = PORT) {
      server = createServer(handler);
      await new Promise((resolve, reject) => {
        server.once('error', reject);
        server.listen(listenPort, '127.0.0.1', () => { server.removeListener('error', reject); resolve(); });
      });
      port = server.address().port;
      return port;
    },
    async close() {
      closed = true;
      clearTimeout(starting);
      autopilot.stop();
      for (const id of [...viewers.keys()]) watcher.removeViewer(id);
      store.flush();
      await watcher.close();
      for (const res of viewers.values()) res.end();
      viewers.clear();
      if (!server) return;
      server.closeAllConnections();
      await new Promise((resolve) => server.close(resolve));
    },
  };
}
