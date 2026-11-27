import { describe, expect, it } from 'vitest';
import { parseClipboardTokens } from '../apps/mirror/clipboard.mjs';
import { renderClipboardFrame } from '../apps/mirror/render.mjs';

describe('Paper clipboard import', () => {
  it('renders copied JSX using the authored dimensions and optional tokens', () => {
    const tokens = parseClipboardTokens(':root {\n  --surface: rgb(255, 255, 255);\n}');
    const html = renderClipboardFrame(
      "(<div style={{width:'390px',height:'844px',backgroundColor:'var(--surface)'}}><span>Example</span></div>)",
      tokens,
    );
    expect(html).toContain('--surface:rgb(255, 255, 255);width:390px;min-height:844px');
    expect(html).toContain('<span>Example</span>');
  });

  it('accepts a static component export without executing its code', () => {
    const html = renderClipboardFrame('export default function Frame() { return <div>Paper</div>; }');
    expect(html).toContain('>Paper</div>');
    expect(() => renderClipboardFrame('const clipboardText = "ordinary text";')).toThrow();
  });
});
