import test from 'node:test';
import assert from 'node:assert/strict';
import {
  DEFAULT_SCROLL_CONFIG,
  computePaperColumnVertex,
  computeRollerAngle,
  computeScrollFrame,
  computeScrollPhase,
} from './scrollMath';

test('scroll phases advance strictly in 8-stage cinematic order', () => {
  assert.equal(computeScrollPhase(0), 'closed');
  assert.equal(computeScrollPhase(0.04), 'interacting');
  assert.equal(computeScrollPhase(0.18), 'rotating');
  assert.equal(computeScrollPhase(0.36), 'unbuckling');
  assert.equal(computeScrollPhase(0.58), 'unrolling');
  assert.equal(computeScrollPhase(0.75), 'revealing');
  assert.equal(computeScrollPhase(0.9), 'transitioning');
  assert.equal(computeScrollPhase(1), 'complete');
});

test('scroll starts horizontal (90 deg) and finishes exact vertical rotation before unlocking or unrolling', () => {
  const closed = computeScrollFrame(0);
  assert.equal(closed.scrollRotationZ, Math.PI * 0.5);
  assert.equal(closed.unrollAmount, 0);
  assert.equal(closed.buckleOpenAmount, 0);
  assert.equal(closed.strapReleaseAmount, 0);

  // During horizontal-to-vertical rotation, unrolling must remain strictly 0
  for (const p of [0.05, 0.12, 0.2, 0.27]) {
    const s = computeScrollFrame(p);
    assert.equal(s.unrollAmount, 0, `scroll must not unroll while rotating at p=${p}`);
  }

  // Once rotation finishes (p >= 0.28), scroll must be strictly vertical (0 rad)
  const rotated = computeScrollFrame(0.28);
  assert.ok(Math.abs(rotated.scrollRotationZ) < 1e-4, 'scroll must reach vertical 0 rad by p=0.28');
  assert.equal(rotated.unrollAmount, 0, 'scroll must still be rolled before strap release');

  // After buckle unlock & strap release (~0.42), buckle is open and strap is released
  const unbuckled = computeScrollFrame(0.42);
  assert.equal(unbuckled.buckleOpenAmount, 1);
  assert.ok(unbuckled.strapReleaseAmount > 0.75);
});

test('left paper edge remains strictly anchored throughout single-sided unrolling', () => {
  const expectedLeft = -DEFAULT_SCROLL_CONFIG.sheetWidth * 0.5;
  for (let i = 0; i <= 24; i++) {
    const p = i / 24;
    const state = computeScrollFrame(p, DEFAULT_SCROLL_CONFIG, 16 / 9);
    assert.equal(state.leftEdgeX, expectedLeft);

    const leftVertex = computePaperColumnVertex(0, state, DEFAULT_SCROLL_CONFIG);
    assert.equal(leftVertex.x, expectedLeft);
    assert.ok(Number.isFinite(leftVertex.z));
  }
});

test('single roller moves rightward monotonically and rotation matches revealed arc length', () => {
  let prevRollerX = -Infinity;
  let prevRot = -Infinity;

  for (let i = 0; i <= 40; i++) {
    const p = i / 40;
    const state = computeScrollFrame(p, DEFAULT_SCROLL_CONFIG, 16 / 9);
    assert.ok(state.rollerX >= prevRollerX - 1e-6, `rollerX regressed at p=${p}`);
    assert.ok(state.rollerRotationY >= prevRot - 1e-6, `rotation regressed at p=${p}`);
    assert.equal(
      state.rollerRotationY,
      computeRollerAngle(
        state.revealedWidth,
        DEFAULT_SCROLL_CONFIG.baseRollerRadius,
        state.rollerRadius,
      ),
    );
    prevRollerX = state.rollerX;
    prevRot = state.rollerRotationY;
  }

  const closed = computeScrollFrame(0);
  const open = computeScrollFrame(1);
  assert.ok(open.rollerX > closed.rollerX + DEFAULT_SCROLL_CONFIG.sheetWidth * 0.9);
  assert.ok(open.rollerRotationY > Math.PI * 6, 'roller should make multiple rotations when unrolling');
});

test('backdrop crossfades seamlessly to 1.0, Naruto and hardware fade to 0', () => {
  const closed = computeScrollFrame(0);
  assert.equal(closed.backdropOpacity, 0);
  assert.equal(closed.narutoOpacity, 1);
  assert.equal(closed.scrollHardwareOpacity, 1);

  const mid = computeScrollFrame(0.5);
  assert.equal(mid.backdropOpacity, 0);
  assert.equal(mid.scrollHardwareOpacity, 1);

  const done = computeScrollFrame(1);
  assert.equal(done.backdropOpacity, 1);
  assert.equal(done.narutoOpacity, 0);
  assert.equal(done.scrollHardwareOpacity, 0);
});

test('narrow portrait viewports pull camera back to keep horizontal scroll framed', () => {
  const desktop = computeScrollFrame(0, DEFAULT_SCROLL_CONFIG, 1440 / 900);
  const mobile = computeScrollFrame(0, DEFAULT_SCROLL_CONFIG, 390 / 844);
  assert.ok(mobile.cameraZ > desktop.cameraZ);
  assert.ok(Number.isFinite(mobile.cameraZ));
});
