import { parse, parseExpression } from '@babel/parser';
import { createElement, Fragment } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';

const tags = new Set((
  'div span p pre code strong em b i u s small br hr h1 h2 h3 h4 h5 h6 main section article header footer ' +
  'nav aside figure figcaption ul ol li dl dt dd a button img label input textarea ' +
  'svg g path rect circle ellipse polygon polyline line defs linearGradient radialGradient stop clipPath mask ' +
  'pattern symbol use text tspan filter feGaussianBlur feOffset feColorMatrix feBlend feComposite feFlood feMerge feMergeNode feDropShadow'
).split(' '));
const safeAttribute = /^(?:[a-zA-Z][a-zA-Z\d-]*|xml:space)$/;
const urlAttribute = /^(src|srcset|href|xlinkhref|poster|background)$/i;

function literal(node) {
  switch (node.type) {
    case 'StringLiteral':
    case 'NumericLiteral':
    case 'BooleanLiteral':
      return node.value;
    case 'NullLiteral':
      return null;
    case 'TemplateLiteral':
      if (!node.expressions.length) return node.quasis[0].value.cooked;
      break;
    case 'UnaryExpression':
      if (node.operator === '-' && node.argument.type === 'NumericLiteral') return -node.argument.value;
      break;
  }
  return undefined;
}

function styles(node) {
  const style = Object.create(null);
  if (node?.type !== 'ObjectExpression') return style;
  for (const item of node.properties) {
    if (item.type !== 'ObjectProperty' || item.computed) continue;
    const key = item.key.name ?? item.key.value;
    if (typeof key !== 'string' || !/^(?:--[\w-]+|[a-zA-Z][\w]*)$/.test(key)) continue;
    const value = literal(item.value);
    if (typeof value === 'string' || typeof value === 'number') style[key] = value;
  }
  return style;
}

function text(raw) {
  const lines = raw.split(/\r\n|\r|\n/);
  const last = lines.findLastIndex((line) => /\S/.test(line));
  return lines.map((line, index) => {
    let value = line.replace(/\t/g, ' ');
    if (index) value = value.replace(/^ +/, '');
    if (index !== lines.length - 1) value = value.replace(/ +$/, '');
    return value && index < last ? value + ' ' : value;
  }).join('');
}

function element(node, layout) {
  if (node.type === 'JSXText') return text(node.value);
  if (node.type === 'JSXExpressionContainer') {
    const value = literal(node.expression);
    return typeof value === 'string' || typeof value === 'number' ? value : null;
  }
  if (node.type === 'JSXFragment') return createElement(Fragment, null, ...node.children.map((child) => element(child, layout)));
  if (node.type !== 'JSXElement') return null;

  const { name, attributes } = node.openingElement;
  const children = node.children.map((child) => element(child, layout));
  const tag = name.type === 'JSXIdentifier' ? name.name : '';
  if (!tags.has(tag)) return createElement(Fragment, null, ...children);
  const props = Object.create(null);
  for (const attr of attributes) {
    if (attr.type !== 'JSXAttribute' || attr.name.type !== 'JSXIdentifier') continue;
    const key = attr.name.name;
    if (!safeAttribute.test(key) || /^(on|dangerously|suppress|formAction$|is$|ref$|key$)/i.test(key)) continue;
    const value = attr.value === null ? true : literal(attr.value.expression ?? attr.value);
    if (key === 'style') props.style = styles(attr.value?.expression);
    else if (urlAttribute.test(key)) {
      if (key === 'src' && tag === 'img' && typeof value === 'string' && /^(https:\/\/app\.paper\.design\/file-assets\/|data:image\/)/i.test(value)) props.src = value;
      if ((tag === 'use' || tag.endsWith('Gradient')) && ['href', 'xlinkHref'].includes(key) && typeof value === 'string' && value.startsWith('#')) props[key] = value;
    } else if (value !== undefined) props[key] = value;
  }
  if (node === layout.root) {
    if (props.style) delete props.style.margin;
    props['data-preview-root'] = '';
  }
  const role = layout.roles.get(node);
  if (role) props['data-mirror-layout'] = role;
  if (['img', 'br', 'hr', 'input'].includes(tag)) return createElement(tag, props);
  if (tag === 'textarea') return createElement(tag, props);
  return createElement(tag, props, ...children);
}

function nodeStyle(node) {
  const attribute = node.openingElement?.attributes.find((attr) =>
    attr.type === 'JSXAttribute' && attr.name.name === 'style');
  return styles(attribute?.value?.expression);
}

function pixels(value) {
  if (typeof value === 'number') return value;
  return /^\d+(?:\.\d+)?px$/.test(value) ? Number.parseFloat(value) : undefined;
}

function directElements(node) {
  return node.children.filter((child) => child.type === 'JSXElement');
}

function planLayout(root, authoredWidth) {
  const roles = new Map();
  const layout = { root, roles, breakpoint: null };
  if (root.type !== 'JSXElement' || !Number.isFinite(authoredWidth) || authoredWidth < 640) return layout;

  const wrappers = [];
  let row = root;
  while (true) {
    const style = nodeStyle(row);
    if (style.display === 'flex' && (!style.flexDirection || style.flexDirection === 'row')) break;
    if (style.display !== 'flex' || style.flexDirection !== 'column') return layout;
    const candidates = directElements(row).filter((child) => {
      const childStyle = nodeStyle(child);
      const width = pixels(childStyle.width);
      return childStyle.display === 'flex' && (childStyle.width === '100%' || width === authoredWidth || width === undefined)
        && !['absolute', 'fixed'].includes(childStyle.position);
    });
    const fullWidth = candidates.filter((child) => {
      const width = nodeStyle(child).width;
      return width === '100%' || pixels(width) === authoredWidth;
    });
    const paths = fullWidth.length ? fullWidth : candidates;
    if (paths.length !== 1) return layout;
    wrappers.push(row);
    row = paths[0];
  }

  const panelNodes = directElements(row);
  if (panelNodes.length < 2 || panelNodes.length > 4) return layout;
  const panels = panelNodes.map((node) => ({ node, style: nodeStyle(node) }));
  if (panels.some(({ style }) => ['absolute', 'fixed'].includes(style.position))) return layout;
  const main = panels.filter(({ style }) => Number(style.flexGrow) > 0 && pixels(style.width) === undefined);
  if (main.length !== 1) return layout;
  const sidebars = panels.filter((panel) => panel !== main[0]);
  const sidebarWidths = sidebars.map(({ style }) => pixels(style.width));
  if (sidebarWidths.some((width) => width === undefined || width < 120 || width > authoredWidth / 2)) return layout;

  const rowStyle = nodeStyle(row);
  const gap = pixels(rowStyle.columnGap ?? rowStyle.gap) ?? 0;
  const padding = pixels(rowStyle.paddingInline ?? rowStyle.padding) ?? 0;
  const fixedSpace = sidebarWidths.reduce((sum, width) => sum + width, 0) + gap * sidebars.length + padding * 2;
  layout.breakpoint = Math.ceil(Math.max(640, Math.min(authoredWidth, fixedSpace + 360)));
  for (const wrapper of wrappers) roles.set(wrapper, 'wrapper');
  roles.set(row, 'columns');
  roles.set(main[0].node, 'main');
  for (const { node } of sidebars) roles.set(node, 'sidebar');
  for (const wrapper of wrappers) {
    for (const section of directElements(wrapper).filter((child) => !roles.has(child))) {
      for (const child of directElements(section)) {
        const style = nodeStyle(child);
        const items = directElements(child);
        if (style.display === 'flex' && (!style.flexDirection || style.flexDirection === 'row')
          && items.length > 1 && items.every((item) => Number(nodeStyle(item).flexGrow) > 0)) {
          roles.set(child, 'wrap');
        }
      }
    }
  }
  return layout;
}

function canReflow(root) {
  const layout = nodeStyle(root);
  if (layout.display !== 'flex' || layout.minWidth || layout.flexWrap === 'nowrap' && layout.flexDirection !== 'column') return false;
  const children = root.children.filter((child) => child.type === 'JSXElement').map(nodeStyle);
  if (children.some((style) => ['absolute', 'fixed'].includes(style.position))) return false;
  const fixed = (style) => pixels(style.width) !== undefined;
  if (layout.flexDirection === 'column') return !children.some(fixed);
  return layout.flexWrap === 'wrap' || !children.some(fixed);
}

function renderTree(ast, { width, height }, tokens) {
  if (!['JSXElement', 'JSXFragment'].includes(ast.type)) throw new Error('Paper export is not static JSX');
  const dimensions = Object.create(null);
  for (const token of tokens) {
    if (/^--[\w-]+$/.test(token.name) && typeof token.value === 'string') dimensions[token.name] = token.value;
  }
  if (Number.isFinite(width) && width > 0) dimensions.width = width;
  if (Number.isFinite(height) && height > 0) dimensions.minHeight = height;

  const layout = planLayout(ast, width);
  const mode = layout.breakpoint ? 'frame-layout responsive-shell' : canReflow(ast) ? 'frame-layout flexible' : 'frame-layout';
  if (layout.breakpoint) {
    delete dimensions.width;
    delete dimensions.minHeight;
  }
  const body = renderToStaticMarkup(createElement('div', { className: mode, style: dimensions }, element(ast, layout)));
  return `<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="referrer" content="no-referrer"><meta http-equiv="Content-Security-Policy" content="default-src 'none'; style-src 'unsafe-inline'; img-src data: https://app.paper.design/file-assets/; base-uri 'none'; form-action 'none'">
<style>
html,body{margin:0;padding:0}
*,*::before,*::after{box-sizing:border-box}
.frame-layout{margin-inline:auto}
.frame-layout.flexible,.flexible>[data-preview-root]{max-inline-size:100%}
${layout.breakpoint ? `
.responsive-shell [data-mirror-layout="wrapper"],.responsive-shell [data-mirror-layout="columns"]{
  width:100%!important;min-width:0!important;
}
.responsive-shell [data-mirror-layout="main"]{min-width:0!important}
@media (max-width:${layout.breakpoint}px){
  .responsive-shell [data-mirror-layout="wrapper"]{height:auto!important}
  .responsive-shell [data-mirror-layout="columns"]{flex-direction:column!important;height:auto!important;align-items:stretch!important}
  .responsive-shell [data-mirror-layout="main"],.responsive-shell [data-mirror-layout="sidebar"]{
    width:100%!important;height:auto!important;flex:0 0 auto!important;max-width:100%;min-width:0!important;
  }
  .responsive-shell [data-mirror-layout="main"]{order:-1;min-height:360px}
  .responsive-shell [data-mirror-layout="main"]>div{min-height:inherit}
  .responsive-shell [data-mirror-layout="columns"] :is(div,section,aside,main,article,img){max-width:100%}
  .responsive-shell [data-mirror-layout="wrap"]{flex-wrap:wrap}
  .responsive-shell [data-mirror-layout="wrap"]>*{flex-basis:min(14rem,100%)!important}
}` : ''}
</style>
<body>${body}</body></html>`;
}

export function renderFrame(jsx, dimensions, tokens = []) {
  if (typeof jsx !== 'string' || jsx.length > 4_000_000) throw new Error('Paper export is too large');
  return renderTree(parseExpression(jsx.trim(), { plugins: ['jsx'] }), dimensions, tokens);
}

export function renderClipboardFrame(source, tokens = []) {
  if (typeof source !== 'string' || source.length > 4_000_000) throw new Error('Invalid clipboard export');
  const code = source.trim().replace(/^```(?:jsx|tsx|javascript|js|react)?[ \t]*\r?\n([\s\S]*?)\r?\n```$/i, '$1');
  const module = parse(code, { sourceType: 'module', plugins: ['jsx', 'typescript'] }).program;
  const fromFunction = (node) => {
    if (!['FunctionDeclaration', 'FunctionExpression', 'ArrowFunctionExpression'].includes(node?.type)) return [];
    if (node.body.type !== 'BlockStatement') return [node.body];
    return node.body.body.filter((item) => item.type === 'ReturnStatement').map((item) => item.argument);
  };
  const trees = module.body.flatMap((statement) => {
    if (statement.type === 'ExpressionStatement') return [statement.expression];
    const declaration = statement.declaration ?? statement;
    if (declaration.type === 'VariableDeclaration') return declaration.declarations.flatMap((item) => fromFunction(item.init));
    if (statement.type === 'ExportDefaultDeclaration' && ['JSXElement', 'JSXFragment'].includes(declaration.type)) return [declaration];
    return fromFunction(declaration);
  }).filter((node) => node && ['JSXElement', 'JSXFragment'].includes(node.type));
  if (trees.length !== 1) throw new Error('Copy a single frame as React CSS from Paper');
  const [root] = trees;
  const { width, height } = nodeStyle(root);
  const childWidths = directElements(root).map((node) => pixels(nodeStyle(node).width)).filter(Number.isFinite);
  const inferredWidth = pixels(width) ?? (childWidths.length === 1 ? childWidths[0] : undefined);
  return renderTree(root, { width: inferredWidth, height: pixels(height) }, tokens);
}
