import { describe, expect, it } from 'vitest';
import { followFrame } from '../apps/mirror/active-frame.mjs';

const active = { fileId: 'design', nodeId: 'main' };
const getNode = async (_fileId: string, nodeId: string) =>
  nodeId === 'container' ? { parentId: 'main' } : null;

describe('sticky Paper frame', () => {
  it('keeps the frame through empty selections, text edits, and nested frames', async () => {
    for (const selectedNodes of [
      [],
      [{ id: 'heading', component: 'Text', parentId: 'main' }],
      [{ id: 'card', component: 'Frame', parentId: 'container' }],
    ]) {
      expect(await followFrame(active, { fileId: 'design', selectedNodes }, getNode)).toEqual(active);
    }
  });

  it('switches for a different frame and clears across files', async () => {
    expect(await followFrame(active, { fileId: 'design', selectedNodes: [{ id: 'next', component: 'Artboard' }] }, getNode))
      .toEqual({ fileId: 'design', nodeId: 'next' });
    expect(await followFrame(active, { fileId: 'other', selectedNodes: [] }, getNode)).toBeNull();
  });
});
