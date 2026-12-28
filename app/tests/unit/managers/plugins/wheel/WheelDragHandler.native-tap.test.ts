import { ITEM, createNativeHarness, type NativeHarness } from './native-fallback-helpers';

describe('WheelDragHandler tap without pointer events', () => {
  let h: NativeHarness;
  let items: HTMLDivElement[];

  beforeEach(() => {
    h = createNativeHarness();
    items = h.items();
  });

  afterEach(() => {
    h.dispose();
  });

  const expectNoSelection = (): void => {
    h.flush();

    expect(h.startSpy).not.toHaveBeenCalled();
    expect(h.snapSpy).not.toHaveBeenCalled();
  };

  it('should select the tapped item when no pointerdown came before the click', () => {
    h.click(items[3]);

    expect(h.startSpy).toHaveBeenCalledTimes(1);
    expect(h.startSpy).toHaveBeenCalledWith('hours');
    expect(h.snapSpy).not.toHaveBeenCalled();

    h.flush();

    expect(h.snapSpy).toHaveBeenCalledTimes(1);
    expect(h.snapSpy).toHaveBeenCalledWith('hours');
    expect(h.col.scrollTop).toBe(3 * ITEM);
  });

  it('should do nothing for the item that is already centred', () => {
    h.handler.setScrollOffset('hours', 2 * ITEM + 10);

    h.click(items[2]);

    expectNoSelection();
    expect(h.col.scrollTop).toBe(2 * ITEM + 10);
  });

  it('should do nothing for a disabled item', () => {
    items[3].classList.add('is-disabled');

    h.click(items[3]);

    expectNoSelection();
    expect(h.col.scrollTop).toBe(0);
  });

  it('should do nothing for a click on a padding element or on the column itself', () => {
    const padding = h.col.querySelector('.tp-ui-wheel-padding');
    if (!padding) throw new Error('padding element not found');

    h.click(padding);
    h.click(h.col);

    expectNoSelection();
    expect(h.col.scrollTop).toBe(0);
  });

  it('should ignore the click that follows a pointerdown and select the tap after it', () => {
    h.pointer('pointerdown');
    h.pointer('pointerup');
    h.flush();
    h.clearSpies();

    h.click(items[3]);

    expectNoSelection();
    expect(h.col.scrollTop).toBe(0);

    h.click(items[3]);
    expect(h.startSpy).toHaveBeenCalledTimes(1);

    h.flush();

    expect(h.snapSpy).toHaveBeenCalledTimes(1);
    expect(h.col.scrollTop).toBe(3 * ITEM);
  });

  it('should swallow the click that ends a pointer drag', () => {
    h.dragAndRelease(50);
    h.flush();
    expect(h.col.scrollTop).toBe(ITEM);
    h.clearSpies();

    h.click(items[5]);

    expectNoSelection();
    expect(h.col.scrollTop).toBe(ITEM);
  });

  it('should select the tap that follows a healthy drag with no click once a touchstart arrives', () => {
    h.dragAndRelease(50);
    h.flush();
    h.clearSpies();

    h.touch('touchstart');
    h.click(items[5]);

    expect(h.startSpy).toHaveBeenCalledTimes(1);

    h.flush();

    expect(h.snapSpy).toHaveBeenCalledTimes(1);
    expect(h.col.scrollTop).toBe(5 * ITEM);
  });

  it('should not report the tap as a new gesture while a native scroll runs and snap once', () => {
    h.scrollNative(90);
    expect(h.startSpy).toHaveBeenCalledTimes(1);

    h.click(items[5]);
    h.scrollEnd();
    h.flush();

    expect(h.startSpy).toHaveBeenCalledTimes(1);
    expect(h.snapSpy).toHaveBeenCalledTimes(1);
    expect(h.col.scrollTop).toBe(5 * ITEM);
  });

  it('should ignore a tap after destroy()', () => {
    h.handler.destroy();

    h.click(items[3]);

    expectNoSelection();
    expect(h.col.scrollTop).toBe(0);
  });
});
