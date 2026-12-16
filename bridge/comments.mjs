// Comments left on the preview for the user's own agent, per Paper file.
// They start as drafts; sending marks every draft in the file as sent, at
// once, for the agent to pick up (pmirror mcp: it waits for a send, gets the
// batch, makes the changes in Paper, and resolves them). A resolved comment
// stays, with the agent's line on what it changed, until the user has read
// it, unless they turned that off; then resolving removes it. Sent comments
// no agent has yet can be taken back. A done one can be undone (⌘Z in the
// mirror): it goes back to the agent with its note, for the agent to put back
// what it changed. They're notes, not designs: the only thing the helper keeps
// besides counts and settings.
//
// A prototype request is a comment too (kind 'prototype'): it asks the agent
// to link the screens selected in Paper (which layer opens which screen, and
// how), and to say which layers are text fields, so they can be clicked
// through and typed in in the mirror. It goes out at once, has no pin,
// and goes when the agent has linked them, or when it's cancelled. The links
// are kept per file: layer ids only, never the design.

import { randomUUID } from 'node:crypto';

const STATES = new Set(['draft', 'sent', 'resolved']);
const MAX_COMMENTS = 500;
const MAX_NOTE = 300;
const MAX_LAYERS = 10;
const MAX_SCREENS = 30;
const MAX_LINKS = 500; // per file
export const PROTOTYPE_TEXT = 'Make a clickable prototype of these screens.';
// The most you can write in a comment: the mirror's box takes no more.
export const MAX_TEXT = 4000;
// The most one comment can be as JSON, with every field at its limit (your
// words, and the HTML of up to 11 layers), even in 3-byte characters.
export const MAX_COMMENT_BYTES = 256_000;
const text = (value, max) => (typeof value === 'string' ? value.slice(0, max) : '');
const id = (value) => (typeof value === 'string' && /^[\w:-]{1,80}$/.test(value) ? value : null);
const number = (value) => (Number.isFinite(value) ? value : 0);

const cleanLayer = (raw) => (raw && typeof raw === 'object' && id(raw.node)
  ? { node: id(raw.node), html: text(raw.html, 4000), label: text(raw.label, 300), layerName: text(raw.layerName, 200) }
  : null);
// How the mirror showed the frame when the comment was made: the window's
// width, whether it fit the window (or showed the design width, F), the width
// the frame was laid out at, its design width, the scale it was drawn at and
// the layer's size there.
const size = (value) => (Number.isFinite(value) && value >= 0 ? Math.min(100_000, Math.round(value)) : null);
function cleanSeen(raw) {
  if (!raw || typeof raw !== 'object' || !size(raw.window)) return null;
  const layer = Array.isArray(raw.layer) && raw.layer.length === 2 ? raw.layer.map(size) : [];
  return {
    window: size(raw.window), fit: raw.fit !== false, frame: size(raw.frame) || null, design: size(raw.design) || null,
    scale: Number.isFinite(raw.scale) && raw.scale > 0 && raw.scale < 1 ? Math.round(raw.scale * 1000) / 1000 : 1,
    layer: layer.length === 2 && layer.every((value) => value !== null) ? layer : null,
  };
}
const cleanScreens = (raw) => (Array.isArray(raw) ? raw : [])
  .map((screen) => (screen && typeof screen === 'object' && id(screen.node) ? { node: id(screen.node), name: text(screen.name, 200) } : null))
  .filter(Boolean).slice(0, MAX_SCREENS);

// A link in a prototype: clicking the layer on that screen shows the other
// screen, or the one before ('back'), in its place, or over it (as: a sheet,
// modal or menu).
// A field is a layer to type in (input: text or password).
const OPENS = new Set(['sheet', 'modal', 'menu']);
const INPUTS = new Set(['text', 'password']);
export function cleanLinks(raw) {
  const links = new Map(); // one per layer: the last one counts
  for (const link of Array.isArray(raw) ? raw : []) {
    if (!link || typeof link !== 'object') continue;
    const screen = id(link.screen), layer = id(link.layer);
    if (!screen || !layer) continue;
    if (INPUTS.has(link.input)) { links.set(layer, { screen, layer, input: link.input }); continue; }
    const to = link.to === 'back' ? 'back' : id(link.to);
    if (to && to !== screen) links.set(layer, { screen, layer, to, ...(to !== 'back' && OPENS.has(link.as) ? { as: link.as } : {}) });
  }
  return [...links.values()].slice(0, MAX_LINKS);
}

// What the page sends is checked field by field: anything else is dropped.
export function cleanComment(raw) {
  if (!raw || typeof raw !== 'object') return null;
  const state = STATES.has(raw.state) ? raw.state : 'draft';
  const reason = text(raw.reason, MAX_NOTE).trim();
  const comment = {
    id: id(raw.id),
    file: id(raw.file), // the Paper file
    frame: id(raw.frame),
    frameName: text(raw.frameName, 200),
    node: id(raw.node),
    at: Array.isArray(raw.at) && raw.at.length === 2 ? raw.at.map((value) => Math.min(1, Math.max(0, number(value)))) : [0, 0],
    ...(cleanSeen(raw.seen) ? { seen: cleanSeen(raw.seen) } : {}),
    // Where on the frame: its pin stays there if the layer is deleted.
    ...(Array.isArray(raw.spot) && raw.spot.length === 2 && raw.spot.every(Number.isFinite) ? { spot: raw.spot.map((value) => Math.min(1, Math.max(0, value))) } : {}),
    n: Math.max(1, Math.floor(number(raw.n))),
    text: text(raw.text, MAX_TEXT).trim(),
    state,
    html: text(raw.html, 4000),
    label: text(raw.label, 300),
    layerName: text(raw.layerName, 200), // its name in Paper
    // The other layers it's about (Shift-click), each like the one above.
    layers: (Array.isArray(raw.layers) ? raw.layers : []).map(cleanLayer).filter(Boolean).slice(0, MAX_LAYERS),
    createdAt: number(raw.createdAt) || Date.now(),
    sentAt: number(raw.sentAt) || null,
    deliveredAt: number(raw.deliveredAt) || null, // when an agent picked it up
    // Which agent (its session, or Autopilot) has it.
    ...(number(raw.deliveredAt) && typeof raw.deliveredTo === 'string' && /^[\w-]{1,64}$/.test(raw.deliveredTo) ? { deliveredTo: raw.deliveredTo } : {}),
    resolvedAt: number(raw.resolvedAt) || null,
    // A done change you read a newer one after: ⌘Z doesn't undo it any more.
    ...(state === 'resolved' && raw.read === true ? { read: true } : {}),
    note: text(raw.note, 2000), // the agent's word on what it did
    // Why the agent couldn't do it: only on a draft, until it's edited or sent.
    ...(state === 'draft' && reason ? { reason } : {}),
    // Asks the agent to undo what it did for this comment: its words then, and
    // the agent's note on what it changed.
    undo: raw.undo && typeof raw.undo === 'object' ? { text: text(raw.undo.text, 4000), note: text(raw.undo.note, 2000) } : null,
    // A prototype request, for these screens.
    ...(raw.kind === 'prototype' ? { kind: 'prototype', screens: cleanScreens(raw.screens) } : {}),
  };
  if (comment.kind === 'prototype' && comment.screens.length < 2) return null;
  return comment.id && comment.frame && comment.node && comment.text ? comment : null;
}

// keepResolved: whether a resolved comment stays (with the agent's note) until
// the user has read it. isHeld(taker, comment): whether the agent (its
// session) or Autopilot that picked the comment up still has it.
export function createComments({ store, onSent = () => {}, onChange = () => {}, keepResolved = () => false, isHeld = () => true }) {
  const list = (fileId) => store.comments(fileId).map((comment) => ({ ...comment, file: fileId }));
  const saveFile = (fileId, comments) => store.saveComments(fileId, comments);
  // Agents waiting for the next send.
  const waiters = new Set();
  const wake = () => { for (const waiter of [...waiters]) waiter(); };
  const isRequest = (comment) => comment.kind === 'prototype';
  // Sent comments no agent has picked up yet, across files, oldest first.
  const waiting = () => store.allComments().filter((c) => c.state === 'sent' && !c.deliveredAt).sort((a, b) => a.sentAt - b.sentAt);
  // Marks comments as picked up by an agent (to: its session, or Autopilot),
  // and returns them.
  function deliver(batch, to = null) {
    const now = Date.now();
    const files = new Map();
    const picked = (comment) => {
      const { deliveredTo, ...rest } = comment;
      return { ...rest, deliveredAt: now, ...(to ? { deliveredTo: to } : {}) };
    };
    for (const comment of batch) (files.get(comment.file) ?? files.set(comment.file, new Set()).get(comment.file)).add(comment.id);
    for (const [fileId, ids] of files) {
      saveFile(fileId, list(fileId).map((comment) => (ids.has(comment.id) ? picked(comment) : comment)));
    }
    return batch.map(picked);
  }
  return {
    list,
    save(fileId, raw) {
      const comments = (Array.isArray(raw) ? raw : []).map((comment) => cleanComment({ ...comment, file: fileId })).filter(Boolean).slice(0, MAX_COMMENTS);
      store.saveComments(fileId, comments);
      return comments;
    },
    // Adds or updates one comment (by id), so tabs never overwrite each other.
    put(fileId, raw) {
      const comment = cleanComment({ ...raw, file: fileId });
      if (!comment) return null;
      const comments = list(fileId);
      const index = comments.findIndex((other) => other.id === comment.id);
      if (index >= 0) comments[index] = comment;
      else if (comments.length < MAX_COMMENTS) comments.push(comment);
      store.saveComments(fileId, comments);
      return comments;
    },
    // You read a done comment and closed it: it goes, and the changes done
    // before it on its frame can't be undone any more (⌘Z mustn't undo one of
    // them in its place). Reading an undo marks nothing. Kept here, so every
    // tab and a reload agree.
    read(fileId, commentId) {
      const before = list(fileId);
      const gone = before.find((comment) => comment.id === commentId);
      const marks = gone?.state === 'resolved' && !gone.undo;
      const older = (comment) => marks && comment.state === 'resolved' && !comment.undo && comment.frame === gone.frame && (comment.resolvedAt ?? 0) <= (gone.resolvedAt ?? 0);
      const comments = before.filter((comment) => comment.id !== commentId).map((comment) => (older(comment) ? { ...comment, read: true } : comment));
      store.saveComments(fileId, comments);
      return comments;
    },
    remove(fileId, commentId) {
      const comments = list(fileId).filter((comment) => comment.id !== commentId);
      store.saveComments(fileId, comments);
      return comments;
    },
    // Marks every draft in the file as sent; returns the batch it sent.
    send(fileId) {
      const now = Date.now();
      const batch = [];
      const comments = list(fileId).map((comment) => {
        if (comment.state !== 'draft') return comment;
        // A comment edited after an agent had it is handed over again. Why the
        // agent couldn't do it last time goes: it's being tried again.
        // A draft is what it says: an undo that came back is the comment again.
        const { reason, ...rest } = comment;
        const sent = { ...rest, file: fileId, state: 'sent', sentAt: now, deliveredAt: null, undo: null };
        batch.push(sent);
        return sent;
      });
      if (batch.length) {
        store.saveComments(fileId, comments);
        onSent({ fileId, comments: batch });
        // A waiting agent gets the batch at once.
        wake();
        return { comments: list(fileId), sent: batch.length };
      }
      return { comments, sent: 0 };
    },
    // Asks the agent for a clickable prototype of these screens (the frames
    // selected in Paper, at least two). It goes at once, by itself. One at a
    // time per file: while one is open, that one is returned.
    prototype(fileId, screens) {
      const open = list(fileId).find((comment) => isRequest(comment) && comment.state === 'sent');
      if (open) return { comments: list(fileId), request: open };
      const now = Date.now();
      const [first] = cleanScreens(screens);
      const request = cleanComment({
        id: randomUUID().slice(0, 12), file: fileId, frame: first?.node, frameName: first?.name, node: first?.node,
        text: PROTOTYPE_TEXT, state: 'sent', createdAt: now, sentAt: now, kind: 'prototype', screens,
      });
      if (!request) return null;
      const comments = [...list(fileId), request];
      store.saveComments(fileId, comments);
      onSent({ fileId, comments: [request] });
      wake();
      return { comments, request };
    },
    links: (fileId) => store.links(fileId).map((link) => ({ ...link })),
    // For the agent: the links of a prototype request, which it resolves.
    // They replace the file's earlier links from these screens; links to a
    // screen that isn't one of them are left out. Returns the file, its
    // comments and links, or null when the request isn't open (any more), or
    // isn't the caller's (mine).
    link(requestId, raw, mine = () => true) {
      const request = store.allComments().find((comment) => comment.id === requestId && isRequest(comment) && comment.state === 'sent' && mine(comment));
      if (!request) return null;
      const fileId = request.file;
      const screens = new Set(request.screens.map((screen) => screen.node));
      const given = cleanLinks(raw).filter((link) => screens.has(link.screen) && (link.input || link.to === 'back' || screens.has(link.to)));
      const kept = store.links(fileId).filter((link) => !screens.has(link.screen) && !given.some((other) => other.layer === link.layer));
      const links = [...kept, ...given].slice(-MAX_LINKS);
      // The request leaves the file once its links are saved, not before:
      // a restart then still has the request, so the links are made again.
      store.saveLinks(fileId, links);
      const comments = list(fileId).filter((comment) => comment.id !== requestId);
      store.saveComments(fileId, comments, { after: 'links' });
      return { fileId, comments, links, linked: given.length };
    },
    // Undo: a done comment goes back to the agent at once, by itself, asking
    // it to put back what it changed (its note says what that was). Returns
    // the file's comments, and whether it went.
    undo(fileId, commentId) {
      const now = Date.now();
      let sent = null;
      const comments = list(fileId).map((comment) => {
        if (comment.id !== commentId || comment.state !== 'resolved') return comment;
        // Your words stay as they were: the agent reads it as an undo.
        sent = {
          ...comment, file: fileId, state: 'sent', sentAt: now, deliveredAt: null, resolvedAt: null, note: '',
          undo: { text: comment.text, note: comment.note },
        };
        return sent;
      });
      if (sent) {
        store.saveComments(fileId, comments);
        onSent({ fileId, comments: [sent] });
        wake();
        return { comments: list(fileId), sent: 1 };
      }
      return { comments, sent: 0 };
    },
    // Takes back the file's sent comments that no agent has picked up, and
    // those picked up that `also` says may come back: they're drafts again, and
    // a prototype request goes. Returns the file's comments and how many came
    // back.
    cancel(fileId, also = () => false) {
      let cancelled = 0;
      const comments = list(fileId).flatMap((comment) => {
        if (comment.state !== 'sent' || (comment.deliveredAt && !also(comment))) return [comment];
        cancelled += 1;
        const { deliveredTo, ...rest } = comment;
        return isRequest(comment) ? [] : [{ ...rest, state: 'draft', sentAt: null, deliveredAt: null, undo: null }];
      });
      if (cancelled) store.saveComments(fileId, comments);
      return { comments, cancelled };
    },
    // For the agent: the sent comments it hasn't resolved, across files.
    open: () => store.allComments().filter((comment) => comment.state === 'sent'),
    // The sent comments whose taker is gone (an agent that was quit, or
    // Autopilot after the helper restarted) wait for an agent again: the next
    // one gets them, and Cancel can take them back. It's saved, so they stay
    // free when that agent comes back, and agents waiting hear at once.
    // Returns the files it changed, with their comments, and the comments it
    // freed.
    release() {
      const gone = (comment) => comment.state === 'sent' && comment.deliveredAt && comment.deliveredTo && !isHeld(comment.deliveredTo, comment);
      const freed = store.allComments().filter(gone);
      const files = [...new Set(freed.map((comment) => comment.file))].map((fileId) => {
        const comments = list(fileId).map((comment) => {
          if (!gone(comment)) return comment;
          const { deliveredTo, ...rest } = comment;
          return { ...rest, deliveredAt: null };
        });
        saveFile(fileId, comments);
        return { fileId, comments };
      });
      if (files.length) wake();
      return { files, freed: freed.map(({ deliveredTo, ...comment }) => ({ ...comment, deliveredAt: null })) };
    },
    // For the agent: waits (up to timeoutMs) for comments to be sent, and
    // picks them up. Comments sent before it asked come back at once.
    async wait(timeoutMs, signal, to = null) {
      if (!waiting().length) {
        await new Promise((resolve) => {
          const done = () => { clearTimeout(timer); waiters.delete(done); signal?.removeEventListener('abort', done); resolve(); };
          const timer = setTimeout(done, timeoutMs);
          waiters.add(done);
          signal?.addEventListener('abort', done);
        });
      }
      if (signal?.aborted) return [];
      const batch = waiting();
      return batch.length ? deliver(batch, to) : [];
    },
    // Picks up, for to, those of these comments that no agent has yet.
    claim(to, given) {
      const key = (comment) => `${comment.file}/${comment.id}`;
      const wanted = new Set((Array.isArray(given) ? given : []).map(key));
      const batch = waiting().filter((comment) => wanted.has(key(comment)));
      return batch.length ? deliver(batch, to) : [];
    },
    // The sent comments this taker has, across files.
    heldBy: (taker) => store.allComments().filter((comment) => comment.state === 'sent' && comment.deliveredAt && comment.deliveredTo === taker),
    // For pmirror mcp's channel: waits for the next send without picking
    // anything up, so a dropped notification loses nothing. Returns how many
    // sent comments are waiting.
    async nextSend(timeoutMs, signal) {
      await new Promise((resolve) => {
        const done = () => { clearTimeout(timer); waiters.delete(done); signal?.removeEventListener('abort', done); resolve(); };
        const timer = setTimeout(done, timeoutMs);
        waiters.add(done);
        signal?.addEventListener('abort', done);
      });
      return signal?.aborted ? 0 : waiting().length;
    },
    // For the agent: the comments it has handled, each with a short note on
    // what it changed. They're done: they stay as done, with the note, or go
    // (pins and all) when the user turned that off. Only sent ones the caller
    // has (mine): a comment the user took back or edited since is a draft
    // again, and stays, and sent again it's no agent's until one picks it up.
    resolve(ids, notes, mine = () => true) {
      const wanted = new Set(Array.isArray(ids) ? ids.filter((value) => typeof value === 'string') : []);
      const done = (comment) => comment.state === 'sent' && wanted.has(comment.id) && mine(comment);
      const noteFor = (commentId) => (notes && typeof notes === 'object' && !Array.isArray(notes) && Object.hasOwn(notes, commentId) ? text(notes[commentId], MAX_NOTE).trim() : '');
      const files = new Set(store.allComments().filter(done).map((comment) => comment.file));
      const keep = keepResolved();
      const now = Date.now();
      let resolved = 0;
      for (const fileId of files) {
        const before = list(fileId);
        resolved += before.filter(done).length;
        // A prototype request has nothing to show once done.
        const comments = keep
          ? before.filter((comment) => !(done(comment) && isRequest(comment))).map((comment) => (done(comment) ? { ...comment, state: 'resolved', resolvedAt: now, note: noteFor(comment.id) } : comment))
          : before.filter((comment) => !done(comment));
        saveFile(fileId, comments);
        onChange({ fileId, comments });
      }
      return resolved;
    },
    // For the agent: the comments it couldn't do, each with a short reason for
    // the user. They go back to the user as drafts, with the reason on them, to
    // change and send again (a prototype request just goes). Only sent ones the
    // caller has (mine, as for resolve). Returns how many went back.
    giveBack(reasons, mine = () => true) {
      const given = reasons && typeof reasons === 'object' && !Array.isArray(reasons) ? reasons : {};
      const back = (comment) => comment.state === 'sent' && Object.hasOwn(given, comment.id) && typeof given[comment.id] === 'string' && mine(comment);
      const files = new Set(store.allComments().filter(back).map((comment) => comment.file));
      let returned = 0;
      for (const fileId of files) {
        const comments = list(fileId).flatMap((comment) => {
          if (!back(comment)) return [comment];
          returned += 1;
          if (isRequest(comment)) return [];
          const reason = text(given[comment.id], MAX_NOTE).trim();
          // An undo it couldn't do comes back as the comment on screen: sent
          // again as it is, it asks for what it says, not for the undo.
          return [{ ...comment, state: 'draft', sentAt: null, deliveredAt: null, undo: null, ...(reason ? { reason } : {}) }];
        });
        saveFile(fileId, comments);
        onChange({ fileId, comments });
      }
      return returned;
    },
    // Removes every resolved comment (the user turned showing them off).
    // Returns the files it changed, with their comments.
    clearResolved() {
      const files = new Set(store.allComments().filter((comment) => comment.state === 'resolved').map((comment) => comment.file));
      return [...files].map((fileId) => {
        const comments = list(fileId).filter((comment) => comment.state !== 'resolved');
        saveFile(fileId, comments);
        return { fileId, comments };
      });
    },
  };
}
