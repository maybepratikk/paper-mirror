// Settings for one Paper shader, ready to hand to its React component.
//
// Paper's shader code only asks for CORS when an image's origin differs from
// the page's, and it compares against location.origin. Inside the sandboxed
// preview that origin is "null", so the check fails, the image loads without
// CORS, and WebGL refuses to use it (the shader stays blank). An image element
// that already asks for CORS is used as is, so give the shader one of those.
export function prepareShaderProps(props, { reduceMotion = false, createImage = () => new Image() } = {}) {
  const prepared = {};
  // Settings only: nothing that React would turn into markup, handlers or styling.
  for (const [key, value] of Object.entries(props)) {
    if (!/^(on|dangerously)|^(children|ref|key|style|className)$/i.test(key)) prepared[key] = value;
  }
  // People who ask for less motion get the shader's still frame.
  if (reduceMotion) prepared.speed = 0;
  if (typeof prepared.image === 'string' && /^https:\/\//i.test(prepared.image)) {
    const image = createImage();
    image.crossOrigin = 'anonymous';
    image.src = prepared.image;
    prepared.image = image;
  }
  return prepared;
}
