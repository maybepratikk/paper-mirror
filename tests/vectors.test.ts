import { describe, expect, it } from 'vitest';
import { renderFrameDetailed } from '../bridge/render.mjs';

function draw(inside: string) {
  const { html, missing } = renderFrameDetailed(`<div id="1-0">${inside}</div>`, { width: 390, height: 844 }, [], { shots: new Map() });
  return { body: html.slice(html.indexOf('data-preview-root'), html.indexOf('</body>')).split('<script>')[0], missing };
}

describe('vectors', () => {
  // As Paper 0.5.19 exports them.
  it('draws arrowheads, grain and displaced shapes itself', () => {
    const { body, missing } = draw(`
      <svg width="160" height="40" viewBox="0 0 160 40" xmlns="http://www.w3.org/2000/svg" id="2-0" style={{ flexShrink: 0 }}>
        <defs><marker id="_2-0__7zgds30" viewBox="0 0 10 10" refX="5" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M0 0L10 5L0 10z" fill="#ff0000" /></marker></defs>
        <path d="M10 20H140" markerEnd="url(#_2-0__7zgds30)" fill="none" stroke="#FF0000" strokeWidth="2" />
      </svg>
      <svg id="3-0">
        <defs><filter id="_3-0__a"><feTurbulence type="fractalNoise" baseFrequency="0.8" numOctaves="2" result="t" /><feComponentTransfer><feFuncA type="table" tableValues="0 0.6" /></feComponentTransfer><feDisplacementMap in="SourceGraphic" in2="t" scale="12" xChannelSelector="R" yChannelSelector="G" /></filter></defs>
        <circle cx="80" cy="25" r="18" filter="url(#_3-0__a)" />
      </svg>
      <p id="4-0">after</p>`);
    expect(missing).toEqual([]);
    expect(body).not.toContain('<img');
    expect(body).toContain('<marker id="_2-0__7zgds30" viewBox="0 0 10 10" refX="5" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M0 0L10 5L0 10z" fill="#ff0000"></path></marker>');
    expect(body).toContain('marker-end="url(#_2-0__7zgds30)"');
    expect(body).toContain('<feTurbulence type="fractalNoise" baseFrequency="0.8" numOctaves="2" result="t">');
    expect(body).toContain('<feFuncA type="table" tableValues="0 0.6">');
    expect(body).toContain('xChannelSelector="R" yChannelSelector="G"');
    expect(body).toContain('<p id="4-0">after</p>');
  });

  it('never puts HTML inside a vector, which would end it there', () => {
    const { body, missing } = draw('<svg id="2-0"><NewThing id="_2-0__x"><path id="3-0" d="M0 0h9" /></NewThing><div id="4-0"><circle id="5-0" r="4" /></div><rect id="6-0" width="9" height="9" /></svg>');
    expect(missing).toEqual([]); // parts of a vector aren't layers Paper can give a picture of
    expect(body).toContain('<svg id="2-0"><path id="3-0" d="M0 0h9"></path><circle id="5-0" r="4"></circle><rect id="6-0" width="9" height="9"></rect></svg>');
  });

  it('leaves out scripts, page styles, embedded pages and their text', () => {
    const { body } = draw('<svg id="2-0"><title>Secret</title><style>{`.a{fill:red}`}</style><script>{`alert(1)`}</script><foreignObject><p>HTML</p></foreignObject><circle r="4"><animate attributeName="r" values="1;2" /></circle></svg><style id="3-0">{`body{display:none}`}</style>');
    expect(body).toContain('<svg id="2-0"><circle r="4"></circle></svg>');
    expect(body).not.toMatch(/Secret|fill:red|alert|HTML|animate|display:none/);
  });

  it('shows pictures inside vectors only from Paper, and links only to their own parts', () => {
    const { body } = draw(`<svg id="2-0">
      <image href="https://app.paper.design/file-assets/a/b.png" width="9" /><image href="https://evil.example/x.png" width="8" /><image xlinkHref="data:image/png;base64,AAAA" width="7" />
      <use href="#part" /><use href="https://evil.example/x.svg#part" /><text><textPath href="#line">Along</textPath></text><a href="https://evil.example"><path d="M0 0" /></a>
    </svg>`);
    expect(body).toContain('<image href="https://app.paper.design/file-assets/a/b.png" width="9">');
    expect(body).toContain('<image width="8">');
    expect(body).toContain('<image xlink:href="data:image/png;base64,AAAA" width="7">');
    expect(body).toContain('<use href="#part">');
    expect(body).toContain('<textPath href="#line">Along</textPath>');
    expect(body).not.toContain('evil.example');
  });
});

describe('elements that only add meaning', () => {
  it('look like any other layer, not the way browsers style them', () => {
    const { body, missing } = draw(`<form id="2-0" style={{ gap: '8px' }}><blockquote id="3-0">Quote</blockquote><p id="4-0">Press <kbd id="5-0">K</kbd> at <time>9:00</time><wbr />, <mark>now</mark> H<sub>2</sub>O</p></form>`);
    expect(missing).toEqual([]);
    expect(body).toContain('<div id="2-0" style="gap:8px"><div id="3-0">Quote</div><p id="4-0">Press <span id="5-0">K</span> at <span>9:00</span><wbr/>, <span>now</span> H<sub>2</sub>O</p></div>');
  });
});
