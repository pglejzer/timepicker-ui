import {
  ITEM,
  PRESS_Y,
  SETTLE_MODES,
  createNativeHarness,
  type NativeHarness,
} from './native-fallback-helpers';

type LayoutChange = [name: string, change: (h: NativeHarness) => void];

const LAYOUT_CHANGES: LayoutChange[] = [
  [
    'scrollHeight',
    (h) => {
      h.layout.scrollHeight = 480;
    },
  ],
  [
    'clientHeight',
    (h) => {
      h.layout.clientHeight = 200;
    },
  ],
  ['the item list', (h) => h.renderer.invalidateItemCache()],
];

describe('WheelDragHandler native fallback stays silent for scrolls it did not cause', () => {
  let h: NativeHarness;

  beforeEach(() => {
    h = createNativeHarness();
  });

  afterEach(() => {
    h.dispose();
  });

  const echoScroll = (): void => {
    h.scrollEvent();
    h.scrollEnd();
    h.flush();
  };

  const expectNoGesture = (): void => {
    expect(h.startSpy).not.toHaveBeenCalled();
    expect(h.snapSpy).not.toHaveBeenCalled();
  };

  it('should ignore a scrollend that has no scroll before it', () => {
    h.scrollEnd();
    h.flush();

    expectNoGesture();
  });

  it('should ignore the scroll and scrollend that follow setScrollOffset', () => {
    h.handler.setScrollOffset('hours', 3 * ITEM);

    echoScroll();

    expectNoGesture();
    expect(h.col.scrollTop).toBe(3 * ITEM);
  });

  it('should ignore scroll events fired by the JS drag while the pointer is down', () => {
    h.pointer('pointerdown');
    h.pointer('pointermove', { clientY: PRESS_Y - ITEM });

    echoScroll();

    expect(h.startSpy).toHaveBeenCalledTimes(1);
    expect(h.snapSpy).not.toHaveBeenCalled();
    expect(h.col.scrollTop).toBe(ITEM);
    expect(h.col.classList.contains('is-dragging')).toBe(true);
  });

  it('should ignore the scroll echo after a drag release and its snap', () => {
    h.dragAndRelease(50);
    h.flush();
    expect(h.snapSpy).toHaveBeenCalledTimes(1);
    expect(h.col.scrollTop).toBe(ITEM);
    h.clearSpies();

    echoScroll();

    expectNoGesture();
    expect(h.col.scrollTop).toBe(ITEM);
  });

  it('should ignore the scroll echo of a snap animation, running or finished', () => {
    h.wheel(ITEM);
    expect(h.startSpy).toHaveBeenCalledTimes(1);

    h.advance(48);
    h.scrollEvent();
    h.flush();
    echoScroll();

    expect(h.startSpy).toHaveBeenCalledTimes(1);
    expect(h.snapSpy).toHaveBeenCalledTimes(1);
    expect(h.col.scrollTop).toBe(ITEM);
  });

  it.each([-1, -0.5, 0, 0.5, 1])('should ignore a scroll that moved %s px from the last write', (delta) => {
    h.handler.setScrollOffset('hours', 3 * ITEM);

    h.scrollNative(3 * ITEM + delta);
    h.scrollEnd();
    h.flush();

    expectNoGesture();
    expect(h.col.scrollTop).toBe(3 * ITEM + delta);
  });

  it('should start a gesture for a scroll that moved just over 1px', () => {
    h.handler.setScrollOffset('hours', 3 * ITEM);

    h.scrollNative(3 * ITEM + 1.5);

    expect(h.startSpy).toHaveBeenCalledTimes(1);
    expect(h.startSpy).toHaveBeenCalledWith('hours');
  });

  it.each(LAYOUT_CHANGES)(
    'should ignore a scroll after %s changed and then follow the next one',
    (_name, change) => {
      change(h);

      h.scrollNative(3 * ITEM);
      h.scrollEnd();
      h.flush();

      expectNoGesture();

      h.scrollNative(6 * ITEM);

      expect(h.startSpy).toHaveBeenCalledTimes(1);
      expect(h.startSpy).toHaveBeenCalledWith('hours');
    },
  );

  it('should ignore scroll and scrollend while the item height is 0', () => {
    h.setItemHeight(0);

    h.scrollNative(3 * ITEM);
    h.scrollEnd();
    h.flush();

    expectNoGesture();
    expect(h.col.scrollTop).toBe(3 * ITEM);
  });
});

describe.each(SETTLE_MODES)('WheelDragHandler native scroll cleanup (settled by %s)', (mode) => {
  let h: NativeHarness;

  beforeEach(() => {
    h = createNativeHarness(mode);
  });

  afterEach(() => {
    h.dispose();
  });

  it('should not call back after destroy() during a native scroll', () => {
    h.scrollNative(90);
    expect(h.startSpy).toHaveBeenCalledTimes(1);

    h.handler.destroy();
    h.settle();
    h.scrollEnd();
    h.scrollNative(200);
    h.flush();

    expect(h.startSpy).toHaveBeenCalledTimes(1);
    expect(h.snapSpy).not.toHaveBeenCalled();
    expect(h.visualSpy).not.toHaveBeenCalled();
  });

  it('should drop the pending gesture when init() runs again and keep working afterwards', () => {
    h.scrollNative(90);

    h.handler.init();
    h.settle();
    h.scrollEnd();
    h.flush();

    expect(h.snapSpy).not.toHaveBeenCalled();
    expect(h.startSpy).toHaveBeenCalledTimes(1);

    h.scrollNative(200);
    expect(h.startSpy).toHaveBeenCalledTimes(2);

    h.settle();
    h.flush();

    expect(h.snapSpy).toHaveBeenCalledTimes(1);
    expect(h.col.scrollTop).toBe(5 * ITEM);
  });

  it('should not call back when the column is removed during a native scroll', () => {
    h.scrollNative(90);
    h.advance(16);
    h.clearSpies();

    h.col.remove();
    h.settle();
    h.scrollEnd();
    h.flush();

    expect(h.startSpy).not.toHaveBeenCalled();
    expect(h.snapSpy).not.toHaveBeenCalled();
    expect(h.visualSpy).not.toHaveBeenCalled();
  });
});
