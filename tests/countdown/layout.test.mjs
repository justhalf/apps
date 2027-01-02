import test from 'node:test';
import assert from 'node:assert/strict';
import {displayBox, normalBox} from '../../countdown/geometry.js';

// After rotating the content, which edge in its own coordinates needs protection?
const cases = [
  // angle, physical, auto, landscape, portrait
  [0,   0, 0, 3, 0],
  [180, 2, 2, 1, 2],
  [90,  3, 3, 3, 0],
  [270, 1, 1, 1, 2]
];
const strip = (edge, depth) => [0, 1, 2, 3].map(i => i === edge ? depth : 0);
for (const [i, mode] of ['auto', 'landscape', 'portrait'].entries()) {
  for (const [angle, edge, ...expected] of cases) test(mode + ' at ' + angle + '°', () => {
    const [w, h] = angle % 180 ? [824, 384] : [384, 824];
    const rotate = (mode === 'portrait' && w > h) || (mode === 'landscape' && h > w);
    for (const [reported, manual, depth] of [
      [31.2, 0, 32], [0, 0, 0], [null, 32, 32], [0, 32, 32], [38, 32, 38], [12, 32, 32]
    ]) {
      const box = displayBox(w, h, mode, reported === null ? undefined : strip(edge, reported),
        angle, {edge: 'top', depth: manual});
      assert.deepEqual(box.insets, strip(expected[i], depth));
      assert.deepEqual([box.width, box.height], rotate ? [h, w] : [w, h]);
      assert.equal(box.transform, !rotate ? 'none' : mode === 'landscape'
        ? 'translateX(384px) rotate(90deg)' : 'translateY(384px) rotate(-90deg)');
    }
  });
}
test('all four edges survive rotation and a flip without a resize', () => {
  const box = angle => displayBox(820, 400, 'portrait', [3, 5, 7.2, 11], angle, {edge:'right', depth:27});
  assert.deepEqual(box(90).insets, [11, 27, 5, 8]);
  assert.deepEqual(box(-90).insets, [11, 3, 5, 27]);
  assert.deepEqual(box(270), box(-90));
  assert.deepEqual(displayBox(320, 640, 'auto', [NaN, -9]).insets, [0,0,0,0]);
});

const phone = {width: 390, height: 800, screenWidth: 390, screenHeight: 844, coarse: true,
  insets: [22, 0, 12, 1], scale: 1, angle: 0};
const initial = normalBox(phone);
test('bars may overlay or shorten the viewport without moving controls', () => {
  const big = normalBox({...phone, height: 844, insets: [0,0,0,0]}, initial.saved);
  assert.equal(big.height - big.insets[2], 788);
  assert.deepEqual(big.insets, [22,0,56,1]);
  const small = normalBox({...phone, small: 780, insets:[0,5,0,0]}, big.saved);
  assert.deepEqual(small.insets, [22,5,0,1]);
  assert.equal(normalBox(phone, small.saved).saved.base, 780);
});
test('temporary keyboard, pinch and split screen do not poison the normal size', () => {
  for (const change of [{visual:401}, {height:490}, {height:710, editing:true}]) {
    const box = normalBox({...phone, ...change}, initial.saved);
    assert.equal(box.height, change.visual || change.height);
    assert.deepEqual(box.saved, initial.saved);
    assert.deepEqual(normalBox(phone, box.saved), initial);
  }
  assert.equal(normalBox({...phone, visual:300, scale:2}).height, 800);
  assert.equal(normalBox({...phone, width:300}, initial.saved).saved, null);
});
test('opposite orientation, desktop size or new screen discards old margins', () => {
  for (const change of [{angle:180}, {screenHeight:820}, {coarse:false}, {screenWidth:420}]) {
    const fresh = normalBox({...phone, insets:[0,0,0,0], ...change}, initial.saved);
    assert.deepEqual(fresh.insets, [0,0,0,0]);
  }
});
