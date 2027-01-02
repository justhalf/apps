// Edge order is always top, right, bottom, left. Angles are physical, in degrees.
const mod4 = n => ((n % 4) + 4) % 4;
const clean = n => Number.isFinite(n) && n > 0 ? Math.ceil(n) : 0;
const edges = ['top', 'right', 'bottom', 'left'];

export function displayBox(w, h, mode, insets, angle = 0, correction = {}) {
  const turn = mode === 'landscape' && w < h ? 1 : mode === 'portrait' && w > h ? -1 : 0;
  const physical = edges.map((_, i) => clean(insets?.[i]));
  const upright = edges.indexOf(correction.edge);
  if (upright >= 0) {
    const side = mod4(upright - Math.round(angle / 90));
    physical[side] = Math.max(physical[side], Math.min(96, clean(correction.depth)));
  }
  return {
    width: turn ? h : w, height: turn ? w : h,
    transform: turn === 1 ? 'translateX(' + w + 'px) rotate(90deg)'
      : turn === -1 ? 'translateY(' + h + 'px) rotate(-90deg)' : 'none',
    insets: edges.map((_, i) => physical[mod4(i + turn)])
  };
}

// Keep one conservative phone rectangle. Temporary windows never overwrite it.
export function normalBox(view, previous) {
  const {width, height, screenWidth, screenHeight, angle, coarse, editing} = view;
  const h = Math.floor(Math.min(height, view.small || height,
    view.scale === 1 && view.visual ? view.visual : height));
  let [top, right, bottom, left] = view.insets.map(clean);
  let base = h - bottom;
  const key = [width, screenWidth, screenHeight, angle].join('/');
  let saved = previous?.key === key ? previous : null;
  if (coarse && width === screenWidth && h >= screenHeight * .8 && !editing) {
    if (saved) {
      top = Math.max(top, saved.top);
      right = Math.max(right, saved.right);
      left = Math.max(left, saved.left);
      base = Math.min(base, saved.base);
    }
    saved = {key, top, right, left, base};
  }
  return {width, height: h, transform: 'none', insets: [top, right, h - base, left], saved};
}
