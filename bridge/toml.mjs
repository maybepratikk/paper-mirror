// Enough of TOML to find one setting in a config written by hand, whatever
// form it's written in (a [table], a key with dots, an inline { }), and to
// change only that. Every statement keeps where it is in the text, and so does
// every entry of an inline table.
//
// readToml(text) -> { doc, statements, broken }
// - doc: what the text says, as objects (numbers, dates and true / false are
//   kept as written).
// - statements: { kind: 'table' | 'array' | 'value', path, start, end, value }
//   in order. path is the whole key from the top ([a.b] then c = 1 is
//   ['a', 'b', 'c']), and start / end take in whole lines. A value is
//   { start, end, value }, and an inline table's has entries too: { path,
//   start, end, value } each, its path from the table.
// - broken: whether something in it isn't TOML. What comes before and after
//   is still read, line by line.

const BARE = /[A-Za-z0-9_-]/;
const SCALAR = new RegExp('^(?:true|false|[+-]?(?:inf|nan)' +
  '|[+-]?(?:0|[1-9](?:_?\\d)*)(?:\\.\\d(?:_?\\d)*)?(?:[eE][+-]?\\d(?:_?\\d)*)?' +
  '|0x[0-9A-Fa-f](?:_?[0-9A-Fa-f])*|0o[0-7](?:_?[0-7])*|0b[01](?:_?[01])*' +
  '|\\d{4}-\\d{2}-\\d{2}(?:[Tt ]\\d{2}:\\d{2}(?::\\d{2}(?:\\.\\d+)?)?(?:[Zz]|[+-]\\d{2}:\\d{2})?)?' +
  '|\\d{2}:\\d{2}(?::\\d{2}(?:\\.\\d+)?)?)$');

const table = () => Object.create(null);

// The table at path under object, made if it isn't there; for an array of
// tables, its last one. null when something else is in the way.
function descend(object, path) {
  let here = object;
  for (const key of path) {
    let next = Object.hasOwn(here, key) ? here[key] : (here[key] = table());
    if (Array.isArray(next)) next = next[next.length - 1];
    if (!next || typeof next !== 'object' || Array.isArray(next)) return null;
    here = next;
  }
  return here;
}
function put(object, path, value) {
  const into = descend(object, path.slice(0, -1));
  if (into) into[path[path.length - 1]] = value;
}

export function readToml(text) {
  let at = 0;
  const fail = (message) => { throw new SyntaxError(message); };
  const blank = () => { while (text[at] === ' ' || text[at] === '\t') at++; };
  const comment = () => { if (text[at] === '#') while (at < text.length && text[at] !== '\n') at++; };
  const newline = () => {
    if (text[at] === '\n') { at++; return true; }
    if (text[at] === '\r' && text[at + 1] === '\n') { at += 2; return true; }
    return false;
  };
  const end = () => { blank(); comment(); if (!newline() && at < text.length) fail('Expected the end of the line'); };
  // Inside [ ] and { }: spaces, new lines and comments.
  const space = () => { do { blank(); comment(); } while (newline()); };

  const escape = () => {
    const c = text[at++];
    const simple = { b: '\b', t: '\t', n: '\n', f: '\f', r: '\r', e: '\x1b', '"': '"', '\\': '\\' }[c];
    if (simple !== undefined) return simple;
    const size = { x: 2, u: 4, U: 8 }[c];
    const hex = size ? text.slice(at, at + size) : '';
    if (!size || hex.length !== size || !/^[0-9A-Fa-f]+$/.test(hex)) fail('Not an escape');
    const code = parseInt(hex, 16);
    if (code > 0x10ffff || (code >= 0xd800 && code <= 0xdfff)) fail('Not a character');
    at += size;
    return String.fromCodePoint(code);
  };
  const basic = () => {
    let out = '';
    for (at++; ; ) {
      const c = text[at];
      if (c === undefined || c === '\n') fail('Unfinished string');
      at++;
      if (c === '"') return out;
      out += c === '\\' ? escape() : c;
    }
  };
  const literal = () => {
    const close = text.indexOf("'", at + 1), line = text.indexOf('\n', at + 1);
    if (close < 0 || (line >= 0 && line < close)) fail('Unfinished string');
    const out = text.slice(at + 1, close);
    at = close + 1;
    return out;
  };
  // """ or ''', which may start with a new line (dropped) and end with up to
  // two more quotes, part of the string.
  const multiline = (quote) => {
    let out = '';
    at += 3;
    newline();
    for (;;) {
      if (at >= text.length) fail('Unfinished string');
      if (text.startsWith(quote.repeat(3), at)) {
        let more = 0;
        while (more < 2 && text[at + 3 + more] === quote) more++;
        at += 3 + more;
        return out + quote.repeat(more);
      }
      if (quote === '"' && text[at] === '\\') {
        // A backslash at the end of a line joins it to the next words.
        const rest = /^\\[ \t]*\r?\n/.exec(text.slice(at, at + 200));
        if (rest) { at += rest[0].length; while (/[ \t\r\n]/.test(text[at] ?? '')) at++; continue; }
        at++;
        out += escape();
        continue;
      }
      out += text[at++];
    }
  };
  const key = () => {
    const path = [];
    for (;;) {
      blank();
      if (text[at] === '"') path.push(basic());
      else if (text[at] === "'") path.push(literal());
      else {
        const from = at;
        while (at < text.length && BARE.test(text[at])) at++;
        if (at === from) fail('Expected a key');
        path.push(text.slice(from, at));
      }
      blank();
      if (text[at] !== '.') return path;
      at++;
    }
  };
  const value = () => {
    const start = at;
    if (text.startsWith('"""', at)) return { start, value: multiline('"'), end: at };
    if (text.startsWith("'''", at)) return { start, value: multiline("'"), end: at };
    if (text[at] === '"') return { start, value: basic(), end: at };
    if (text[at] === "'") return { start, value: literal(), end: at };
    if (text[at] === '[') {
      const list = [];
      for (at++; ; ) {
        space();
        if (text[at] === ']') { at++; return { start, value: list, end: at }; }
        list.push(value().value);
        space();
        if (text[at] === ',') at++;
        else if (text[at] !== ']') fail('Expected , or ]');
      }
    }
    if (text[at] === '{') {
      const object = table(), entries = [];
      for (at++; ; ) {
        space();
        if (text[at] === '}') { at++; return { start, value: object, end: at, entries }; }
        const from = at, path = key();
        if (text[at] !== '=') fail('Expected =');
        at++;
        blank();
        const inner = value();
        entries.push({ path, start: from, end: inner.end, value: inner });
        put(object, path, inner.value);
        space();
        if (text[at] === ',') at++;
        else if (text[at] !== '}') fail('Expected , or }');
      }
    }
    while (at < text.length && !/[,\]}#\r\n]/.test(text[at])) at++;
    const written = text.slice(start, at).trimEnd();
    if (!SCALAR.test(written)) fail('Not a value');
    return { start, value: written, end: start + written.length };
  };

  const doc = table(), statements = [];
  let path = [], here = doc, broken = false;
  while (at < text.length) {
    const start = at;
    try {
      blank();
      if (at >= text.length) break;
      if (text[at] === '#' || text[at] === '\n' || text[at] === '\r') { end(); continue; }
      if (text[at] === '[') {
        const array = text[at + 1] === '[';
        at += array ? 2 : 1;
        const name = key();
        if (!text.startsWith(array ? ']]' : ']', at)) fail('Expected ]');
        at += array ? 2 : 1;
        end();
        path = name;
        if (array) {
          const parent = descend(doc, name.slice(0, -1)), last = name[name.length - 1];
          const list = parent && (Object.hasOwn(parent, last) ? parent[last] : (parent[last] = []));
          here = Array.isArray(list) ? list[list.push(table()) - 1] : table();
        } else here = descend(doc, name) ?? table();
        statements.push({ kind: array ? 'array' : 'table', path: name, start, end: at });
      } else {
        const name = key();
        if (text[at] !== '=') fail('Expected =');
        at++;
        blank();
        const found = value();
        end();
        put(here, name, found.value);
        statements.push({ kind: 'value', path: [...path, ...name], start, end: at, value: found });
      }
    } catch (error) {
      if (!(error instanceof SyntaxError)) throw error;
      broken = true;
      // Go on from the next line, so what's after it is still read.
      const line = text.indexOf('\n', Math.max(at, start));
      at = line < 0 ? text.length : line + 1;
    }
  }
  return { doc, statements, broken };
}
