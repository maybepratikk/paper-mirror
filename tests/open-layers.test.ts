import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

// What the page asks the preview to outline while a comment box is open: the
// line in syncComments, run as it is.
const line = /^\s*chosen: [^\n]+,$/m.exec(readFileSync(new URL('../web/src/app.js', import.meta.url), 'utf8'))![0].trim().replace(/,$/, '');
const chosen = (commenting: boolean, composing: any) => new Function('commenting', 'composing', `return ({ ${line} }).chosen;`)(commenting, composing);

describe('the layers an open comment outlines', () => {
  const several = (state: string) => ({ comment: { id: 'c1', node: 'own', state, layers: [{ node: 'b' }, { node: 'c' }] }, layers: [{ node: 'b' }, { node: 'c' }] });

  it('are every layer of a comment about several, its pin opened in comment mode or not, whatever its state', () => {
    for (const state of ['draft', 'sent', 'resolved']) {
      for (const commenting of [true, false]) expect(chosen(commenting, several(state)), `${state} ${commenting}`).toEqual(['own', 'b', 'c']);
    }
  });

  it('are the ones ⇧-clicked while you write, with the layer you clicked first', () => {
    expect(chosen(true, { pick: { node: 'own' }, layers: [{ node: 'b' }] })).toEqual(['own', 'b']);
  });

  it('are none for a comment about one layer, or with no box open', () => {
    for (const commenting of [true, false]) {
      expect(chosen(commenting, { comment: { node: 'own', layers: [] }, layers: [] })).toEqual([]);
      expect(chosen(commenting, null)).toEqual([]);
    }
  });
});
