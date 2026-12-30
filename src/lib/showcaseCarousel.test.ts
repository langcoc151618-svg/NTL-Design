import test from 'node:test';
import assert from 'node:assert/strict';
import { ABOUT_SHOWCASE_SLIDES, ShowcaseCarouselController } from './showcaseCarousel.ts';

test('ShowcaseCarouselController cycles cleanly through all 4 slides and wraps around', () => {
  const ctrl = new ShowcaseCarouselController(ABOUT_SHOWCASE_SLIDES.length, 0.5);
  assert.equal(ctrl.activeIndex, 0);
  assert.equal(ctrl.slideCount, 4);

  // Trigger next (0 -> 1)
  ctrl.next();
  assert.equal(ctrl.transitioning, true);

  // Advance past midpoint (0.26s > 0.25s)
  const mid = ctrl.step(0.08);
  assert.equal(mid.swapped, false);
  ctrl.step(0.08);
  ctrl.step(0.08);
  const swapStep = ctrl.step(0.04);
  assert.equal(swapStep.swapped, true);
  assert.equal(ctrl.activeIndex, 1);

  // Finish transition
  for (let i = 0; i < 6; i++) ctrl.step(0.05);
  assert.equal(ctrl.transitioning, false);
  assert.equal(ctrl.activeIndex, 1);

  // Next (1 -> 2 -> 3 -> 0)
  ctrl.next();
  for (let i = 0; i < 12; i++) ctrl.step(0.05);
  assert.equal(ctrl.activeIndex, 2);

  ctrl.next();
  for (let i = 0; i < 12; i++) ctrl.step(0.05);
  assert.equal(ctrl.activeIndex, 3);

  ctrl.next();
  for (let i = 0; i < 12; i++) ctrl.step(0.05);
  assert.equal(ctrl.activeIndex, 0);
});

test('ShowcaseCarouselController freezes motionTime when paused while still allowing manual Next transitions', () => {
  const ctrl = new ShowcaseCarouselController(4, 0.4);
  ctrl.step(0.05);
  assert.ok(ctrl.motionTime > 0);

  ctrl.togglePause();
  assert.equal(ctrl.paused, true);
  assert.equal(ctrl.needsContinuousLoop(), false);

  const frozenTime = ctrl.motionTime;
  ctrl.step(0.05);
  assert.equal(ctrl.motionTime, frozenTime);

  // Clicking Next while paused still transitions to slide 1 and stops cleanly afterward
  ctrl.next();
  assert.equal(ctrl.needsContinuousLoop(), true);
  for (let i = 0; i < 10; i++) ctrl.step(0.05);
  assert.equal(ctrl.activeIndex, 1);
  assert.equal(ctrl.transitioning, false);
  assert.equal(ctrl.motionTime, frozenTime);
  assert.equal(ctrl.needsContinuousLoop(), false);
});
