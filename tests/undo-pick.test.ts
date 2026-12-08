import { describe, expect, it } from 'vitest';
import { changeToUndo } from '../web/src/undo-pick.js';

const done = (id, resolvedAt, more = {}) => ({ id, n: resolvedAt, state: 'resolved', resolvedAt, note: `${id} changed`, undo: null, ...more });

describe('which change ⌘Z undoes', () => {
  it('the newest done change', () => {
    expect(changeToUndo([done('a', 1), done('b', 2), { id: 'c', n: 3, state: 'draft' }])?.id).toBe('b');
    expect(changeToUndo([{ id: 'c', n: 3, state: 'sent' }])).toBe(null);
  });

  it('after an undo is done, the change before it, not the undo', () => {
    // b was undone: its undo is done now, and newer than a.
    const comments = [done('a', 1), done('b', 3, { undo: { text: 'Bigger title', note: 'Title 20 → 24px' } })];
    expect(changeToUndo(comments)?.id).toBe('a');
  });

  it('nothing older than the newest change you read and closed', () => {
    // b was the newest; you read it, so it's gone. a is older: it stays.
    expect(changeToUndo([done('a', 1)], 2)).toBe(null);
    // One done after that is still undone.
    expect(changeToUndo([done('a', 1), done('c', 4)], 2)?.id).toBe('c');
  });

  it('nothing you’ve read in another tab or before a reload: the helper keeps the mark', () => {
    // b was read and closed elsewhere: the helper marked a as read with it.
    expect(changeToUndo([done('a', 1, { read: true })])).toBe(null);
    expect(changeToUndo([done('a', 1, { read: true }), done('c', 4)])?.id).toBe('c');
  });
});
