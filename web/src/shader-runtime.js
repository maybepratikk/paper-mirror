// Loaded by preview frames that contain Paper shaders. Paper exports each
// shader as a component from @paper-design/shaders-react (Apache-2.0); this
// mounts the same components, so shaders animate here as they do in Paper.
import * as Shaders from '@paper-design/shaders-react';
import { createElement } from 'react';
import { createRoot } from 'react-dom/client';
import { prepareShaderProps } from './shader-props.js';

const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)');

const mounted = new Map(); // host -> { root, shown }

function mount(host) {
  const name = host.dataset.mirrorShader;
  // Only Paper's shader components, each of which has a presets list
  // (meshGradientPresets, ...). That leaves out ShaderMount, which runs raw GLSL.
  // Paper can also use a shader this bundled package doesn't have yet: skip it.
  if (!/^[A-Z]\w*$/.test(name) || !Array.isArray(Shaders[name[0].toLowerCase() + name.slice(1) + 'Presets'])) return;
  const Shader = Shaders[name];
  const shown = name + host.dataset.mirrorProps;
  const known = mounted.get(host);
  if (known?.shown === shown) return;
  const props = prepareShaderProps(JSON.parse(host.dataset.mirrorProps), { reduceMotion: reduceMotion.matches });
  const root = known?.root ?? createRoot(host);
  mounted.set(host, { root, shown });
  // The host keeps the layer's size and position; the shader fills it.
  root.render(createElement(Shader, { ...props, style: { width: '100%', height: '100%' } }));
}

function mountAll() {
  for (const [host, { root }] of mounted) if (!host.isConnected) { root.unmount(); mounted.delete(host); }
  document.querySelectorAll('[data-mirror-shader]').forEach(mount);
}
mountAll();
window.mirrorShaders = true;
// An edit was put into the preview (see bridge/frame-update.mjs): a shader that's
// the same runs on, and one with other settings takes them over.
addEventListener('mirrorupdate', mountAll);
