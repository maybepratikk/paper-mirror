import { parseExpression } from '@babel/parser';
import { prepareJsx } from './render.mjs';

// A frame's code as Paper exported it, with a way to put a newer export of one
// of its layers in. Live uses it to show an edit by reading only the layer
// you're editing: reading a whole frame makes Paper light up the whole design.
//
// Paper writes a layer on its own as it writes it inside its frame, but for two
// things, undone here:
// - the indentation. It has to match, because a layer shown as a picture is
//   known by its exact code.
// - the page's text settings, which Paper puts on the outermost layer of an
//   export as far as what's inside needs them. Never on a text layer: its own
//   size of 12px is one you gave it.
const PAGE_STYLES = {
  fontSize: '12px', fontSynthesis: 'none', lineHeight: '16px',
  MozOsxFontSmoothing: 'grayscale', overflowWrap: 'anywhere', WebkitFontSmoothing: 'antialiased',
};

const parse = (source) => parseExpression(source, { plugins: ['jsx'] });
const attribute = (node, name) => node.openingElement.attributes.find((item) => item.name?.name === name);
const column = (source, node) => node.start - (source.lastIndexOf('\n', node.start) + 1);
const idOf = (node) => attribute(node, 'id')?.value?.value;

// Layers have ids; the spans and line breaks in a text don't.
const isText = (node) => node.openingElement.name.name !== 'svg'
  && node.children.some((child) => (child.type === 'JSXText' ? child.value.trim() : child.type !== 'JSXElement' || !idOf(child)));

function styles(node) {
  const style = attribute(node, 'style');
  const object = style?.value?.expression;
  if (object?.type !== 'ObjectExpression') return null;
  return { style, properties: object.properties, value: new Map(object.properties.map((item) => [item.key?.name ?? item.key?.value, item.value?.value])) };
}

export class FrameCode {
  // Throws if it isn't code the preview can read.
  constructor(text) {
    this.text = text;
    const { source, shaders } = prepareJsx(text);
    this.source = source;
    this.shaders = shaders;
    this.layers = new Map();
    const visit = (node) => {
      if (node.type === 'JSXElement') {
        const id = idOf(node);
        if (typeof id === 'string' && !this.layers.has(id)) this.layers.set(id, node);
      }
      for (const child of node.children ?? []) visit(child);
    };
    visit(parse(source));
  }

  has(id) { return this.layers.has(id); }

  // The code around these layers, to tell whether anything else changed.
  without(ids) {
    let code = '';
    let at = 0;
    for (const { start, end } of [...ids].map((id) => this.layers.get(id)).filter(Boolean).sort((a, b) => a.start - b.start)) {
      if (start < at) continue; // inside the one before
      code += this.source.slice(at, start);
      at = end;
    }
    return code + this.source.slice(at);
  }

  // The frame's code with this layer as Paper exports it now: the same object
  // if nothing changed, null if it can't be put in (then the frame is read).
  with(id, text) {
    const own = this.layers.get(id);
    if (!own) return null;
    let layer;
    let source;
    let shaders;
    try {
      ({ source, shaders } = prepareJsx(text));
      layer = parse(source);
    } catch { return null; }
    if (layer.type !== 'JSXElement' || idOf(layer) !== id) return null;
    // A shader is known by the name the whole frame imports it under.
    for (const [local, name] of shaders) if (this.shaders.get(local) !== name) return null;

    let code = source.slice(layer.start, layer.end);
    const now = styles(layer);
    const before = styles(own)?.value;
    const kept = now?.properties.filter((item) => before?.has(item.key.name) || PAGE_STYLES[item.key.name] === undefined || PAGE_STYLES[item.key.name] !== item.value.value)
      .map((item) => source.slice(item.start, item.end));
    if (now && kept.length < now.properties.length && !isText(layer)) {
      const start = now.style.start - layer.start;
      const rest = code.slice(now.style.end - layer.start);
      code = kept.length ? `${code.slice(0, start)}style={{ ${kept.join(', ')} }}${rest}` : code.slice(0, start).trimEnd() + rest;
    }
    const indent = column(this.source, own) - column(source, layer);
    if (indent > 0) code = code.replace(/\n(?=.)/g, '\n' + ' '.repeat(indent));
    if (code === this.source.slice(own.start, own.end)) return this;
    const head = this.text.slice(0, this.text.indexOf(this.source));
    return new FrameCode(head + this.source.slice(0, own.start) + code + this.source.slice(own.end));
  }
}
