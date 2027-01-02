// A fresh tap can lack a browser click after a cancelled drag. Commit on
// pointerup. Only suppress matching compatibility events until the next press.
export function firstTaps(doc) {
  let press, tail;
  const near = (e, p) => Math.hypot(e.clientX - p.x, e.clientY - p.y);
  const point = e => ({x: e.clientX, y: e.clientY});
  // A tap below calls click() just like a keyboard activation. Track the
  // original input so restored focus doesn't paint a ring after a tap.
  const classes = doc.documentElement.classList;
  doc.addEventListener('keydown', e => {
    if (['Tab', 'Enter', ' ', 'Escape', 'Home', 'End', 'PageUp', 'PageDown'].includes(e.key) ||
        e.key.startsWith('Arrow')) classes.remove('pointer-input');
  }, true);
  doc.addEventListener('pointerdown', e => {
    classes.add('pointer-input');
    if (e.pointerType === 'touch' && !e.isPrimary) {
      if (press) press.cancel = true;
      return;
    }
    tail = null;
    press = null;
    if (e.pointerType !== 'touch') return;
    const el = e.target.closest('button');
    if (el && !el.disabled) press = {el, id: e.pointerId, ...point(e)};
  }, true);
  doc.addEventListener('pointermove', e => {
    if (press?.id === e.pointerId && near(e, press) > 10) press.cancel = true;
  }, true);
  doc.addEventListener('pointercancel', () => { press = null; tail = null; }, true);
  doc.addEventListener('pointerup', e => {
    if (!press || press.id !== e.pointerId) return;
    const {el, cancel} = press;
    const tap = !cancel && near(e, press) <= 10;
    press = null;
    tail = point(e);
    if (tap && el.isConnected && el.contains(doc.elementFromPoint(tail.x, tail.y))) el.click();
  }, true);
  doc.addEventListener('touchend', e => {
    if (tail && e.cancelable && e.changedTouches.length === 1 && near(e.changedTouches[0], tail) < 19)
      e.preventDefault();
  }, {capture: true, passive: false});
  for (const type of ['mousedown', 'mouseup', 'click']) {
    doc.addEventListener(type, e => {
      if (!tail || (type === 'click' && e.detail === 0) || near(e, tail) >= 19) return;
      if (type === 'click') tail = null;
      e.preventDefault();
      e.stopImmediatePropagation();
    }, true);
  }
}
