// Loaded by preview frames that contain Paper shaders. Paper exports each
// shader as a component from @paper-design/shaders-react (Apache-2.0); this
// mounts the same components, so shaders animate here as they do in Paper.
import * as Shaders from '@paper-design/shaders-react';
import { createElement } from 'react';
import { createRoot } from 'react-dom/client';
import { prepareShaderProps } from './shader-props.js';

const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)');

function mount(host) {
  const name = host.dataset.mirrorShader;
  // Only Paper's shader components, each of which has a presets list
  // (meshGradientPresets, ...). That leaves out ShaderMount, which runs raw GLSL.
  // Paper can also use a shader this bundled package doesn't have yet: skip it.
  if (!/^[A-Z]\w*$/.test(name) || !Array.isArray(Shaders[name[0].toLowerCase() + name.slice(1) + 'Presets'])) return;
  const Shader = Shaders[name];
  const props = prepareShaderProps(JSON.parse(host.dataset.mirrorProps), { reduceMotion: reduceMotion.matches });
  // The host keeps the layer's size and position; the shader fills it.
  createRoot(host).render(createElement(Shader, { ...props, style: { width: '100%', height: '100%' } }));
}

document.querySelectorAll('[data-mirror-shader]').forEach(mount);
