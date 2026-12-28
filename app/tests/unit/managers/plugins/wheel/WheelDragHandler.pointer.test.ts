import { WheelDragHandler } from '@/managers/plugins/wheel/WheelDragHandler';
import { WheelRenderer } from '@/managers/plugins/wheel/WheelRenderer';
import type { WheelColumnType } from '@/managers/plugins/wheel/WheelTypes';
import { setupWheelTestContext, WHEEL_ITEM_HEIGHT_PX } from './wheel-test-helpers';
import { dispatchPointer, installPointerEvents } from '../../../utils/pointer-helpers';

type PointerInit = NonNullable<Parameters<typeof dispatchPointer>[2]>;
type Interruption = 'pointercancel' | 'lostpointercapture';

const INTERRUPTIONS: readonly Interruption[] = ['pointercancel', 'lostpointercapture'];
const RELEASES = ['pointerup', 'pointercancel', 'lostpointercapture'] as const;

const ITEM = WHEEL_ITEM_HEIGHT_PX;
const HOURS_ITEM_COUNT = 12;
const HOURS_MAX_OFFSET = (HOURS_ITEM_COUNT - 1) * ITEM;
const PRESS_Y = 200;
const FRAME_MS = 16;
const MAX_FRAMES = 200;
const IDLE_MS = 500;
const FLICK_MS = 10;

describe('WheelDragHandler pointer handling', () => {
  let renderer: WheelRenderer;
  let dragHandler: WheelDragHandler;
  let col: HTMLDivElement;
  let restorePointerEvents: () => void;
  let snapSpy: jest.Mock;
  let setCapture: jest.Mock;
  let releaseCapture: jest.Mock;
  let hasCapture: jest.Mock;
  let frames: Map<number, FrameRequestCallback>;
  let nextFrameId: number;
  let rafRequests: number;
  let nowMs: number;
  let uncaught: unknown[];

  const onWindowError = (e: ErrorEvent): void => {
    uncaught.push(e.error);
    e.preventDefault();
  };

  const getColumn = (type: WheelColumnType): HTMLDivElement => {
    const el = renderer.getColumnElement(type);
    if (!el) throw new Error(`${type} column not found`);
    return el;
  };

  const getFirstItem = (): HTMLElement => {
    const item = col.querySelector<HTMLElement>('.tp-ui-wheel-item');
    if (!item) throw new Error('wheel item not found');
    return item;
  };

  const press = (init: PointerInit = {}, target: Element = col): void => {
    dispatchPointer(target, 'pointerdown', { clientY: PRESS_Y, pointerId: 1, ...init });
  };

  const move = (clientY: number, init: PointerInit = {}, target: Element = col): void => {
    dispatchPointer(target, 'pointermove', { clientY, pointerId: 1, ...init });
  };

  const lift = (init: PointerInit = {}, target: Element = col): void => {
    dispatchPointer(target, 'pointerup', { pointerId: 1, ...init });
  };

  const interrupt = (type: Interruption, init: PointerInit = {}, target: Element = col): void => {
    dispatchPointer(target, type, { pointerId: 1, ...init });
  };

  const pressAndDrag = (distance: number): void => {
    press();
    move(PRESS_Y - distance);
  };

  const idle = (): void => {
    nowMs += IDLE_MS;
  };

  const flick = (): void => {
    nowMs += FLICK_MS;
  };

  const flushFrames = (): void => {
    for (let i = 0; i < MAX_FRAMES && frames.size > 0; i++) {
      nowMs += FRAME_MS;
      Array.from(frames.keys()).forEach((id) => {
        const callback = frames.get(id);
        if (!callback) return;
        frames.delete(id);
        callback(nowMs);
      });
    }
  };

  const wasDefaultPrevented = (dispatch: () => void): boolean => {
    let prevented = false;
    const probe = (e: Event): void => {
      prevented = e.defaultPrevented;
    };
    document.addEventListener('pointerdown', probe);
    dispatch();
    document.removeEventListener('pointerdown', probe);
    return prevented;
  };

  const isDragging = (element: HTMLElement = col): boolean => element.classList.contains('is-dragging');

  beforeEach(() => {
    restorePointerEvents = installPointerEvents();

    uncaught = [];
    window.addEventListener('error', onWindowError);

    nowMs = 1000;
    nextFrameId = 1;
    rafRequests = 0;
    frames = new Map();
    jest.spyOn(performance, 'now').mockImplementation(() => nowMs);
    jest.spyOn(globalThis, 'requestAnimationFrame').mockImplementation((callback: FrameRequestCallback) => {
      const id = nextFrameId++;
      rafRequests++;
      frames.set(id, callback);
      return id;
    });
    jest.spyOn(globalThis, 'cancelAnimationFrame').mockImplementation((id: number): void => {
      frames.delete(id);
    });

    const ctx = setupWheelTestContext('12h');
    renderer = new WheelRenderer(ctx.core);
    renderer.init();
    jest.spyOn(renderer, 'getItemHeight').mockReturnValue(ITEM);

    dragHandler = new WheelDragHandler(renderer);
    dragHandler.init();
    snapSpy = jest.fn();
    dragHandler.setSnapCallback(snapSpy);

    col = getColumn('hours');
    setCapture = jest.fn();
    releaseCapture = jest.fn();
    hasCapture = jest.fn(() => true);
    col.setPointerCapture = setCapture;
    col.releasePointerCapture = releaseCapture;
    col.hasPointerCapture = hasCapture;

    rafRequests = 0;
    frames.clear();
  });

  afterEach(() => {
    window.removeEventListener('error', onWindowError);
    dragHandler.destroy();
    renderer.destroy();
    document.body.innerHTML = '';
    restorePointerEvents();
    jest.restoreAllMocks();
  });

  describe('pointerdown', () => {
    it('should prevent default, add is-dragging, emit scroll start and capture the pointer', () => {
      const onScrollStart = jest.fn();
      dragHandler.setScrollStartCallback(onScrollStart);

      const prevented = wasDefaultPrevented(() => press());

      expect(prevented).toBe(true);
      expect(isDragging()).toBe(true);
      expect(onScrollStart).toHaveBeenCalledTimes(1);
      expect(onScrollStart).toHaveBeenCalledWith('hours');
      expect(setCapture).toHaveBeenCalledWith(1);
    });

    it('should skip pointer capture when setPointerCapture is not a function and still drag', () => {
      Object.defineProperty(col, 'setPointerCapture', { value: undefined, configurable: true });

      press();

      expect(uncaught).toEqual([]);
      expect(isDragging()).toBe(true);

      move(PRESS_Y - ITEM);

      expect(col.scrollTop).toBe(ITEM);
    });

    it('should swallow a setPointerCapture error and keep the drag working', () => {
      setCapture.mockImplementation(() => {
        throw new Error('InvalidPointerId');
      });
      const onScrollStart = jest.fn();
      dragHandler.setScrollStartCallback(onScrollStart);

      press();

      expect(setCapture).toHaveBeenCalledWith(1);
      expect(uncaught).toEqual([]);
      expect(isDragging()).toBe(true);
      expect(onScrollStart).toHaveBeenCalledWith('hours');

      move(PRESS_Y - ITEM);

      expect(col.scrollTop).toBe(ITEM);
    });

    it('should start a drag from a non-primary pointer when no column is being dragged', () => {
      const onScrollStart = jest.fn();
      dragHandler.setScrollStartCallback(onScrollStart);
      const second: PointerInit = { pointerId: 2, isPrimary: false };

      const prevented = wasDefaultPrevented(() => press(second));

      expect(prevented).toBe(true);
      expect(isDragging()).toBe(true);
      expect(onScrollStart).toHaveBeenCalledTimes(1);
      expect(setCapture).toHaveBeenCalledWith(2);

      move(PRESS_Y - ITEM, second);
      expect(col.scrollTop).toBe(ITEM);

      lift(second);
      expect(isDragging()).toBe(false);
    });

    it('should accept a non-primary pointer again after the active drag ends', () => {
      const second: PointerInit = { pointerId: 2, isPrimary: false };

      press();
      press(second);
      lift();
      expect(isDragging()).toBe(false);

      press(second);
      expect(isDragging()).toBe(true);
    });

    it('should ignore a non-primary pointer on another column during a drag', () => {
      const onScrollStart = jest.fn();
      dragHandler.setScrollStartCallback(onScrollStart);
      const minutes = getColumn('minutes');

      press();
      press({ pointerId: 2, isPrimary: false }, minutes);
      move(PRESS_Y - ITEM, { pointerId: 2 }, minutes);

      expect(onScrollStart).toHaveBeenCalledTimes(1);
      expect(minutes.classList.contains('is-dragging')).toBe(false);
      expect(minutes.scrollTop).toBe(0);

      move(PRESS_Y - ITEM);
      expect(col.scrollTop).toBe(ITEM);
    });

    it.each([1, 2])('should ignore a pointerdown with mouse button %i', (button) => {
      const onScrollStart = jest.fn();
      dragHandler.setScrollStartCallback(onScrollStart);

      const prevented = wasDefaultPrevented(() => press({ button }));

      expect(prevented).toBe(false);
      expect(isDragging()).toBe(false);
      expect(onScrollStart).not.toHaveBeenCalled();
      expect(setCapture).not.toHaveBeenCalled();

      move(PRESS_Y - ITEM);

      expect(col.scrollTop).toBe(0);
    });

    it('should not let a second non-primary pointer hijack an active drag', () => {
      const onScrollStart = jest.fn();
      dragHandler.setScrollStartCallback(onScrollStart);

      press();
      press({ pointerId: 2, isPrimary: false, clientY: 100 });

      expect(onScrollStart).toHaveBeenCalledTimes(1);
      expect(setCapture).toHaveBeenCalledTimes(1);

      move(PRESS_Y - 2 * ITEM, { pointerId: 2 });
      expect(col.scrollTop).toBe(0);

      lift({ pointerId: 2 });
      expect(isDragging()).toBe(true);

      move(PRESS_Y - ITEM);
      expect(col.scrollTop).toBe(ITEM);
    });
  });

  describe('pointermove', () => {
    it('should scroll the column by the Y delta of the active pointer', () => {
      press();

      move(PRESS_Y - ITEM);
      expect(col.scrollTop).toBe(ITEM);

      move(PRESS_Y - ITEM - 30);
      expect(col.scrollTop).toBe(ITEM + 30);
    });

    it('should clamp scrollTop to 0 and to the max offset', () => {
      press();

      move(PRESS_Y + 400);
      expect(col.scrollTop).toBe(0);

      move(-1000);
      expect(col.scrollTop).toBe(HOURS_MAX_OFFSET);
    });

    it('should ignore a pointermove with a different pointerId', () => {
      press();

      move(PRESS_Y - ITEM, { pointerId: 2 });
      expect(col.scrollTop).toBe(0);

      move(PRESS_Y - ITEM);
      expect(col.scrollTop).toBe(ITEM);
    });

    it('should ignore a pointermove when no drag is active', () => {
      move(PRESS_Y - ITEM);

      expect(col.scrollTop).toBe(0);
      expect(rafRequests).toBe(0);
    });

    it('should ignore a pointermove on a column that did not start the drag', () => {
      const minutesCol = getColumn('minutes');

      press();
      move(PRESS_Y - ITEM, {}, minutesCol);

      expect(minutesCol.scrollTop).toBe(0);
      expect(col.scrollTop).toBe(0);

      move(PRESS_Y - ITEM);

      expect(col.scrollTop).toBe(ITEM);
    });
  });

  describe('pointerup', () => {
    it('should end the drag, release the capture and fire the snap callback once the animation ends', () => {
      pressAndDrag(25);
      idle();

      lift();

      expect(isDragging()).toBe(false);
      expect(hasCapture).toHaveBeenCalledWith(1);
      expect(releaseCapture).toHaveBeenCalledWith(1);
      expect(snapSpy).not.toHaveBeenCalled();

      flushFrames();

      expect(snapSpy).toHaveBeenCalledTimes(1);
      expect(snapSpy).toHaveBeenCalledWith('hours');
      expect(col.scrollTop).toBe(ITEM);
    });

    it('should not release the capture when hasPointerCapture returns false', () => {
      hasCapture.mockReturnValue(false);
      pressAndDrag(25);
      idle();

      lift();

      expect(isDragging()).toBe(false);
      expect(hasCapture).toHaveBeenCalledWith(1);
      expect(releaseCapture).not.toHaveBeenCalled();

      flushFrames();

      expect(snapSpy).toHaveBeenCalledTimes(1);
    });

    it('should not release the capture when hasPointerCapture is missing', () => {
      Object.defineProperty(col, 'hasPointerCapture', { value: undefined, configurable: true });
      pressAndDrag(25);
      idle();

      lift();

      expect(uncaught).toEqual([]);
      expect(isDragging()).toBe(false);
      expect(releaseCapture).not.toHaveBeenCalled();

      flushFrames();

      expect(snapSpy).toHaveBeenCalledTimes(1);
    });

    it('should swallow a releasePointerCapture error and still end the drag', () => {
      releaseCapture.mockImplementation(() => {
        throw new Error('NotFoundError');
      });
      pressAndDrag(25);
      idle();

      lift();

      expect(releaseCapture).toHaveBeenCalledWith(1);
      expect(uncaught).toEqual([]);
      expect(isDragging()).toBe(false);

      flushFrames();

      expect(snapSpy).toHaveBeenCalledTimes(1);
      expect(snapSpy).toHaveBeenCalledWith('hours');
      expect(col.scrollTop).toBe(ITEM);
    });

    it('should carry a fast flick with momentum before the snap callback fires', () => {
      press();
      flick();
      move(PRESS_Y - 30);
      expect(col.scrollTop).toBe(30);

      lift();

      expect(isDragging()).toBe(false);
      expect(snapSpy).not.toHaveBeenCalled();
      expect(col.scrollTop).toBe(30);

      flushFrames();

      expect(snapSpy).toHaveBeenCalledTimes(1);
      expect(col.scrollTop).toBeGreaterThan(ITEM);
      expect(col.scrollTop % ITEM).toBe(0);
    });
  });

  describe('pointercancel and lostpointercapture', () => {
    it.each(INTERRUPTIONS)('should end the drag and snap without momentum on %s', (type) => {
      press();
      flick();
      move(PRESS_Y - 30);
      expect(col.scrollTop).toBe(30);

      interrupt(type);

      expect(isDragging()).toBe(false);
      expect(snapSpy).not.toHaveBeenCalled();

      flushFrames();

      expect(snapSpy).toHaveBeenCalledTimes(1);
      expect(snapSpy).toHaveBeenCalledWith('hours');
      expect(col.scrollTop).toBe(ITEM);

      move(0);

      expect(col.scrollTop).toBe(ITEM);
    });

    it('should end the drag on a pointercancel that bubbles from a child item', () => {
      press();
      flick();
      move(PRESS_Y - 30);

      interrupt('pointercancel', {}, getFirstItem());

      expect(isDragging()).toBe(false);

      flushFrames();

      expect(snapSpy).toHaveBeenCalledTimes(1);
      expect(snapSpy).toHaveBeenCalledWith('hours');
      expect(col.scrollTop).toBe(ITEM);
    });

    it('should keep the drag on a lostpointercapture that bubbles from a child item', () => {
      press();

      interrupt('lostpointercapture', {}, getFirstItem());

      expect(isDragging()).toBe(true);

      flushFrames();

      expect(snapSpy).not.toHaveBeenCalled();

      move(PRESS_Y - ITEM);

      expect(col.scrollTop).toBe(ITEM);
    });

    it.each(RELEASES)('should ignore %s with a different pointerId', (type) => {
      press();

      dispatchPointer(col, type, { pointerId: 2 });

      expect(isDragging()).toBe(true);
      expect(releaseCapture).not.toHaveBeenCalled();

      flushFrames();

      expect(snapSpy).not.toHaveBeenCalled();

      move(PRESS_Y - ITEM);

      expect(col.scrollTop).toBe(ITEM);
    });

    it('should ignore an interruption when no drag is active', () => {
      interrupt('pointercancel');
      interrupt('lostpointercapture');
      flushFrames();

      expect(rafRequests).toBe(0);
      expect(snapSpy).not.toHaveBeenCalled();
      expect(releaseCapture).not.toHaveBeenCalled();
    });
  });

  describe('lostpointercapture after pointerup', () => {
    it('should do nothing and fire the snap callback once in total', () => {
      pressAndDrag(25);
      idle();
      lift();

      const requestsAfterLift = rafRequests;
      expect(releaseCapture).toHaveBeenCalledTimes(1);

      interrupt('lostpointercapture');

      expect(rafRequests).toBe(requestsAfterLift);
      expect(releaseCapture).toHaveBeenCalledTimes(1);

      flushFrames();
      interrupt('lostpointercapture');
      flushFrames();

      expect(snapSpy).toHaveBeenCalledTimes(1);
      expect(snapSpy).toHaveBeenCalledWith('hours');
      expect(releaseCapture).toHaveBeenCalledTimes(1);
      expect(col.scrollTop).toBe(ITEM);
    });
  });

  describe('host page stopping propagation (issue #191)', () => {
    it('should keep scrolling and finish the drag when body stops pointermove and pointerup', () => {
      const controller = new AbortController();
      const bodyMove = jest.fn((e: Event) => e.stopPropagation());
      const bodyUp = jest.fn((e: Event) => e.stopPropagation());
      const documentMove = jest.fn();
      const documentUp = jest.fn();
      document.body.addEventListener('pointermove', bodyMove, { signal: controller.signal });
      document.body.addEventListener('pointerup', bodyUp, { signal: controller.signal });
      document.addEventListener('pointermove', documentMove, { signal: controller.signal });
      document.addEventListener('pointerup', documentUp, { signal: controller.signal });

      try {
        press();
        move(PRESS_Y - ITEM);

        expect(bodyMove).toHaveBeenCalledTimes(1);
        expect(documentMove).not.toHaveBeenCalled();
        expect(col.scrollTop).toBe(ITEM);

        idle();
        lift();

        expect(bodyUp).toHaveBeenCalledTimes(1);
        expect(documentUp).not.toHaveBeenCalled();
        expect(isDragging()).toBe(false);

        flushFrames();

        expect(snapSpy).toHaveBeenCalledTimes(1);
        expect(snapSpy).toHaveBeenCalledWith('hours');
        expect(col.scrollTop).toBe(ITEM);
      } finally {
        controller.abort();
      }
    });
  });

  describe('destroy()', () => {
    it('should ignore pointer events on the column after destroy()', () => {
      dragHandler.destroy();

      press();

      expect(isDragging()).toBe(false);
      expect(setCapture).not.toHaveBeenCalled();

      move(PRESS_Y - ITEM);

      expect(col.scrollTop).toBe(0);
      expect(rafRequests).toBe(0);
    });

    it('should ignore the rest of a drag that was running when destroy() was called', () => {
      press();
      dragHandler.destroy();
      const requestsAfterDestroy = rafRequests;

      move(PRESS_Y - ITEM);
      lift();
      interrupt('pointercancel');
      interrupt('lostpointercapture');
      flushFrames();

      expect(col.scrollTop).toBe(0);
      expect(rafRequests).toBe(requestsAfterDestroy);
      expect(releaseCapture).not.toHaveBeenCalled();
      expect(snapSpy).not.toHaveBeenCalled();
    });
  });
});
