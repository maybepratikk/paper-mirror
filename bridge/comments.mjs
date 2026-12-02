// Comments left on the preview for the user's own agent, per Paper file.
// They start as drafts; sending marks every draft in the file as sent, at
// once, for the agent to pick up (pmirror mcp: it waits for a send, gets the
// batch, makes the changes in Paper, and resolves them, which removes them). They're notes, not designs: the only thing the helper keeps
// besides counts and settings.

const STATES = new Set(['draft', 'sent', 'resolved']);
const MAX_COMMENTS = 500;
const text = (value, max) => (typeof value === 'string' ? value.slice(0, max) : '');
const id = (value) => (typeof value === 'string' && /^[\w:-]{1,80}$/.test(value) ? value : null);
const number = (value) => (Number.isFinite(value) ? value : 0);

// What the page sends is checked field by field: anything else is dropped.
export function cleanComment(raw) {
  if (!raw || typeof raw !== 'object') return null;
  const comment = {
    id: id(raw.id),
    file: id(raw.file), // the Paper file
    frame: id(raw.frame),
    frameName: text(raw.frameName, 200),
    node: id(raw.node),
    at: Array.isArray(raw.at) && raw.at.length === 2 ? raw.at.map((value) => Math.min(1, Math.max(0, number(value)))) : [0, 0],
    n: Math.max(1, Math.floor(number(raw.n))),
    text: text(raw.text, 4000).trim(),
    state: STATES.has(raw.state) ? raw.state : 'draft',
    html: text(raw.html, 4000),
    label: text(raw.label, 300),
    createdAt: number(raw.createdAt) || Date.now(),
    sentAt: number(raw.sentAt) || null,
    deliveredAt: number(raw.deliveredAt) || null, // when an agent picked it up
    resolvedAt: number(raw.resolvedAt) || null,
    note: text(raw.note, 2000), // the agent's word on what it did
  };
  return comment.id && comment.frame && comment.node && comment.text ? comment : null;
}

export function createComments({ store, onSent = () => {}, onChange = () => {} }) {
  const list = (fileId) => store.comments(fileId).map((comment) => ({ ...comment, file: fileId }));
  const saveFile = (fileId, comments) => store.saveComments(fileId, comments);
  // Agents waiting for the next send.
  const waiters = new Set();
  // Sent comments no agent has picked up yet, across files, oldest first.
  const waiting = () => store.allComments().filter((c) => c.state === 'sent' && !c.deliveredAt).sort((a, b) => a.sentAt - b.sentAt);
  // Marks comments as picked up by an agent, and returns them.
  function deliver(batch) {
    const now = Date.now();
    const files = new Map();
    for (const comment of batch) (files.get(comment.file) ?? files.set(comment.file, new Set()).get(comment.file)).add(comment.id);
    for (const [fileId, ids] of files) {
      saveFile(fileId, list(fileId).map((comment) => (ids.has(comment.id) ? { ...comment, deliveredAt: now } : comment)));
    }
    return batch.map((comment) => ({ ...comment, deliveredAt: now }));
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
        const sent = { ...comment, file: fileId, state: 'sent', sentAt: now };
        batch.push(sent);
        return sent;
      });
      if (batch.length) {
        store.saveComments(fileId, comments);
        onSent({ fileId, comments: batch });
        // A waiting agent gets the batch at once.
        for (const waiter of [...waiters]) waiter();
      }
      return { comments, sent: batch.length };
    },
    // For the agent: the sent comments it hasn't resolved, across files.
    open: () => store.allComments().filter((comment) => comment.state === 'sent'),
    // For the agent: waits (up to timeoutMs) for comments to be sent, and
    // picks them up. Comments sent before it asked come back at once.
    async wait(timeoutMs, signal) {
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
      return batch.length ? deliver(batch) : [];
    },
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
    // For the agent: the comments it has handled. They're done, so they go:
    // the pins leave the mirror and nothing is kept.
    resolve(ids) {
      const wanted = new Set(Array.isArray(ids) ? ids.filter((value) => typeof value === 'string') : []);
      const files = new Set(store.allComments().filter((comment) => wanted.has(comment.id)).map((comment) => comment.file));
      let resolved = 0;
      for (const fileId of files) {
        const before = list(fileId);
        const comments = before.filter((comment) => !wanted.has(comment.id));
        resolved += before.length - comments.length;
        saveFile(fileId, comments);
        onChange({ fileId, comments });
      }
      return resolved;
    },
  };
}
