import {
  FRAME_MS,
  ITEM,
  SETTLE_MODES,
  SETTLE_MS,
  createNativeHarness,
  type NativeHarness,
} from './native-fallback-helpers';

describe('WheelDragHandler touch guard for the native fallback', () => {
  let h: NativeHarness;

  beforeEach(() => {
    h = createNativeHarness();
  });

  afterEach(() => {
    h.dispose();
  });

  it('should prevent every touchmove of a sequence that started with a pointerdown', () => {
    h.pointer('pointerdown');

    expect(h.touch('touchstart').attempted).toBe(false);
    expect(h.touch('touchmove').defaultPrevented).toBe(true);
    expect(h.touch('touchmove').defaultPrevented).toBe(true);
  });

  it('should prevent touchmove after a pointerdown from a non-primary pointer', () => {
    h.pointer('pointerdown', { isPrimary: false, pointerId: 2 });
    h.touch('touchstart');

    expect(h.touch('touchmove').defaultPrevented).toBe(true);
    expect(h.col.classList.contains('is-dragging')).toBe(true);
  });

  it('should not prevent touchmove when no pointerdown came before the touchstart', () => {
    h.touch('touchstart');

    expect(h.touch('touchmove').attempted).toBe(false);
  });

  it('should not prevent a touchmove that is not cancelable', () => {
    h.pointer('pointerdown');
    h.touch('touchstart');

    expect(h.touch('touchmove', false).attempted).toBe(false);
  });

  it.each([true, false])(
    'should not prevent touchmove in the next sequence without a pointerdown (pointerup between: %s)',
    (released) => {
      h.pointer('pointerdown');
      h.touch('touchstart');
      expect(h.touch('touchmove').defaultPrevented).toBe(true);
      if (released) h.pointer('pointerup');

      h.touch('touchstart');

      expect(h.touch('touchmove').attempted).toBe(false);
    },
  );

  it('should not prevent touchmove after a mouse pointerdown and pointerup followed by touchstart', () => {
    h.pointer('pointerdown', { pointerType: 'mouse' });
    h.pointer('pointerup', { pointerType: 'mouse' });
    h.touch('touchstart');

    expect(h.touch('touchmove').attempted).toBe(false);
  });

  it.each([
    { pressed: false, reachesPage: false },
    { pressed: true, reachesPage: true },
  ])(
    'should pass touchmove on to the page only after a pointerdown (pointerdown before: $pressed)',
    ({ pressed, reachesPage }) => {
      const pageListener = jest.fn((e: Event) => e.preventDefault());
      document.addEventListener('touchmove', pageListener);

      if (pressed) h.pointer('pointerdown');
      h.touch('touchstart');
      const probe = h.touch('touchmove');
      document.removeEventListener('touchmove', pageListener);

      expect(pageListener).toHaveBeenCalledTimes(reachesPage ? 1 : 0);
      expect(probe.defaultPrevented).toBe(pressed);
    },
  );

  it.each([true, false])('should never prevent touchstart (pointerdown before: %s)', (pressed) => {
    if (pressed) h.pointer('pointerdown');

    const probe = h.touch('touchstart');

    expect(probe.attempted).toBe(false);
    expect(probe.defaultPrevented).toBe(false);
  });
});

describe.each(SETTLE_MODES)('WheelDragHandler native scroll settled by %s', (mode) => {
  let h: NativeHarness;

  beforeEach(() => {
    h = createNativeHarness(mode);
  });

  afterEach(() => {
    h.dispose();
  });

  it('should match the scrollend support of the mode', () => {
    expect('onscrollend' in h.col).toBe(mode === 'scrollend');
  });

  it('should report one scroll start per gesture however many scroll events fire', () => {
    h.scrollNative(30);
    h.scrollNative(55);
    h.scrollNative(90);

    expect(h.startSpy).toHaveBeenCalledTimes(1);
    expect(h.startSpy).toHaveBeenCalledWith('hours');
    expect(h.snapSpy).not.toHaveBeenCalled();
  });

  it('should refresh the column visuals once per frame while it scrolls', () => {
    h.scrollNative(30);
    h.scrollNative(55);
    h.scrollNative(90);
    expect(h.visualSpy).not.toHaveBeenCalled();

    h.advance(FRAME_MS);

    expect(h.visualSpy).toHaveBeenCalledTimes(1);
    expect(h.visualSpy).toHaveBeenCalledWith('hours');
  });

  it('should snap to the grid once the scroll settles', () => {
    h.scrollNative(30);
    h.scrollNative(55);
    h.scrollNative(90);

    h.settle();
    h.flush();

    expect(h.snapSpy).toHaveBeenCalledTimes(1);
    expect(h.snapSpy).toHaveBeenCalledWith('hours');
    expect(h.col.scrollTop).toBe(2 * ITEM);
    expect(h.startSpy).toHaveBeenCalledTimes(1);
  });

  it('should start a new gesture for a scroll that follows a settled one', () => {
    h.scrollNative(90);
    h.settle();
    h.flush();

    h.scrollNative(200);
    expect(h.startSpy).toHaveBeenCalledTimes(2);

    h.settle();
    h.flush();

    expect(h.snapSpy).toHaveBeenCalledTimes(2);
    expect(h.col.scrollTop).toBe(5 * ITEM);
  });

  it('should not snap twice when the settle signal repeats', () => {
    h.scrollNative(90);

    h.settle();
    h.scrollEnd();
    h.flush();
    h.scrollEnd();
    h.advance(SETTLE_MS * 2);

    expect(h.snapSpy).toHaveBeenCalledTimes(1);
  });

  it('should drop the native gesture when code writes the scroll offset', () => {
    h.scrollNative(90);

    h.handler.setScrollOffset('hours', 3 * ITEM);
    h.settle();
    h.scrollEnd();
    h.flush();

    expect(h.snapSpy).not.toHaveBeenCalled();
    expect(h.col.scrollTop).toBe(3 * ITEM);
  });

  it('should drop the native gesture on a primary pointerdown and snap once after the release', () => {
    h.scrollNative(90);

    h.pointer('pointerdown');
    h.settle();
    h.scrollEnd();
    h.flush();

    expect(h.snapSpy).not.toHaveBeenCalled();
    expect(h.col.scrollTop).toBe(90);
    expect(h.col.classList.contains('is-dragging')).toBe(true);

    h.pointer('pointerup');
    h.flush();

    expect(h.snapSpy).toHaveBeenCalledTimes(1);
    expect(h.col.scrollTop).toBe(2 * ITEM);
  });

  it('should let a non-primary pointerdown take over the native gesture and snap once', () => {
    h.scrollNative(90);

    h.pointer('pointerdown', { isPrimary: false, pointerId: 2 });
    h.settle();
    h.flush();

    expect(h.snapSpy).not.toHaveBeenCalled();

    h.pointer('pointerup', { isPrimary: false, pointerId: 2 });
    h.flush();

    expect(h.snapSpy).toHaveBeenCalledTimes(1);
    expect(h.col.scrollTop).toBe(2 * ITEM);
  });
});

describe('WheelDragHandler native scroll with scrollend support', () => {
  let h: NativeHarness;

  beforeEach(() => {
    h = createNativeHarness('scrollend');
  });

  afterEach(() => {
    h.dispose();
  });

  it('should wait for scrollend and never settle on a timer', () => {
    h.scrollNative(90);

    h.advance(SETTLE_MS * 4);

    expect(h.snapSpy).not.toHaveBeenCalled();
    expect(h.col.scrollTop).toBe(90);

    h.scrollEnd();
    h.flush();

    expect(h.snapSpy).toHaveBeenCalledTimes(1);
  });
});

describe('WheelDragHandler native scroll without scrollend support', () => {
  let h: NativeHarness;

  beforeEach(() => {
    h = createNativeHarness('debounce');
  });

  afterEach(() => {
    h.dispose();
  });

  it('should snap once the debounce elapses after the last scroll event', () => {
    h.scrollNative(30);
    h.scrollNative(90);

    h.advance(SETTLE_MS - 1);

    expect(h.snapSpy).not.toHaveBeenCalled();
    expect(h.col.scrollTop).toBe(90);

    h.advance(1);
    h.flush();

    expect(h.snapSpy).toHaveBeenCalledTimes(1);
    expect(h.col.scrollTop).toBe(2 * ITEM);
  });

  it('should restart the debounce on every scroll event', () => {
    h.scrollNative(ITEM);
    h.advance(100);
    h.scrollNative(2 * ITEM);

    h.advance(SETTLE_MS - 10);
    expect(h.snapSpy).not.toHaveBeenCalled();

    h.advance(10);

    expect(h.snapSpy).toHaveBeenCalledTimes(1);
    expect(h.startSpy).toHaveBeenCalledTimes(1);
  });

  it('should settle at once on a scrollend event and drop the pending timer', () => {
    h.scrollNative(90);

    h.scrollEnd();
    h.flush();
    h.advance(SETTLE_MS * 2);

    expect(h.snapSpy).toHaveBeenCalledTimes(1);
    expect(h.col.scrollTop).toBe(2 * ITEM);
  });
});
