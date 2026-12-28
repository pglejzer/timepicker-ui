import { TIMINGS } from '@/constants/timings';
import { WheelDragHandler } from '@/managers/plugins/wheel/WheelDragHandler';
import { WheelRenderer } from '@/managers/plugins/wheel/WheelRenderer';
import { setupWheelTestContext, WHEEL_ITEM_HEIGHT_PX } from './wheel-test-helpers';
import { dispatchPointer, installPointerEvents } from '../../../utils/pointer-helpers';

type SettleMode = 'scrollend' | 'debounce';
type PointerInit = NonNullable<Parameters<typeof dispatchPointer>[2]>;
type TouchType = 'touchstart' | 'touchmove';

interface TouchProbe {
  readonly defaultPrevented: boolean;
  readonly attempted: boolean;
}

interface ColumnLayout {
  scrollHeight: number;
  clientHeight: number;
}

interface NativeHarness {
  readonly handler: WheelDragHandler;
  readonly renderer: WheelRenderer;
  readonly col: HTMLDivElement;
  readonly layout: ColumnLayout;
  readonly snapSpy: jest.Mock;
  readonly visualSpy: jest.Mock;
  readonly startSpy: jest.Mock;
  items: () => HTMLDivElement[];
  setItemHeight: (height: number) => void;
  scrollNative: (top: number) => void;
  scrollEvent: () => void;
  scrollEnd: () => void;
  settle: () => void;
  advance: (ms: number) => void;
  flush: () => void;
  pointer: (type: string, init?: PointerInit) => void;
  touch: (type: TouchType, cancelable?: boolean) => TouchProbe;
  wheel: (deltaY: number) => void;
  click: (target: Element) => void;
  dragAndRelease: (distance: number) => void;
  clearSpies: () => void;
  dispose: () => void;
}

const ITEM = WHEEL_ITEM_HEIGHT_PX;
const SETTLE_MS = TIMINGS.WHEEL_SCROLL_SETTLE;
const FRAME_MS = 16;
const FLUSH_MS = 500;
const IDLE_MS = 500;
const PRESS_Y = 200;
const SETTLE_MODES: readonly SettleMode[] = ['scrollend', 'debounce'];

const noop = (): void => undefined;

const hideScrollEnd = (): (() => void) => {
  const descriptor = Object.getOwnPropertyDescriptor(HTMLElement.prototype, 'onscrollend');
  if (!descriptor || !Reflect.deleteProperty(HTMLElement.prototype, 'onscrollend')) {
    throw new Error('onscrollend cannot be hidden on HTMLElement.prototype');
  }
  return (): void => {
    Object.defineProperty(HTMLElement.prototype, 'onscrollend', descriptor);
  };
};

const scrollColumn = (column: HTMLElement, top: number): void => {
  column.scrollTop = top;
  column.dispatchEvent(new Event('scroll'));
};

const endColumnScroll = (column: HTMLElement): void => {
  column.dispatchEvent(new Event('scrollend'));
};

const createNativeHarness = (mode: SettleMode = 'scrollend'): NativeHarness => {
  jest.useFakeTimers();
  const restoreScrollEnd = mode === 'debounce' ? hideScrollEnd() : noop;
  const restorePointerEvents = installPointerEvents();

  const ctx = setupWheelTestContext('12h');
  const renderer = new WheelRenderer(ctx.core);
  renderer.init();
  const heightSpy = jest.spyOn(renderer, 'getItemHeight').mockReturnValue(ITEM);

  const handler = new WheelDragHandler(renderer);
  handler.init();
  const snapSpy = jest.fn();
  const visualSpy = jest.fn();
  const startSpy = jest.fn();
  handler.setSnapCallback(snapSpy);
  handler.setVisualUpdateCallback(visualSpy);
  handler.setScrollStartCallback(startSpy);

  const col = renderer.getColumnElement('hours');
  if (!col) throw new Error('hours column not found');

  const layout: ColumnLayout = { scrollHeight: 0, clientHeight: 0 };
  Object.defineProperty(col, 'scrollHeight', { configurable: true, get: () => layout.scrollHeight });
  Object.defineProperty(col, 'clientHeight', { configurable: true, get: () => layout.clientHeight });

  const advance = (ms: number): void => {
    jest.advanceTimersByTime(ms);
  };

  const pointer = (type: string, init: PointerInit = {}): void => {
    dispatchPointer(col, type, { clientY: PRESS_Y, pointerId: 1, ...init });
  };

  const touch = (type: TouchType, cancelable = true): TouchProbe => {
    const event = new Event(type, { bubbles: true, cancelable });
    const preventSpy = jest.spyOn(event, 'preventDefault');
    col.dispatchEvent(event);
    return { defaultPrevented: event.defaultPrevented, attempted: preventSpy.mock.calls.length > 0 };
  };

  return {
    handler,
    renderer,
    col,
    layout,
    snapSpy,
    visualSpy,
    startSpy,
    items: () => Array.from(col.querySelectorAll<HTMLDivElement>('.tp-ui-wheel-item')),
    setItemHeight: (height) => {
      heightSpy.mockReturnValue(height);
    },
    scrollNative: (top) => scrollColumn(col, top),
    scrollEvent: () => {
      col.dispatchEvent(new Event('scroll'));
    },
    scrollEnd: () => endColumnScroll(col),
    settle: () => (mode === 'scrollend' ? endColumnScroll(col) : advance(SETTLE_MS)),
    advance,
    flush: () => advance(FLUSH_MS),
    pointer,
    touch,
    wheel: (deltaY) => {
      col.dispatchEvent(new WheelEvent('wheel', { deltaY, bubbles: true, cancelable: true }));
    },
    click: (target) => {
      target.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true }));
    },
    dragAndRelease: (distance) => {
      pointer('pointerdown');
      pointer('pointermove', { clientY: PRESS_Y - distance });
      advance(IDLE_MS);
      pointer('pointerup');
    },
    clearSpies: () => {
      snapSpy.mockClear();
      visualSpy.mockClear();
      startSpy.mockClear();
    },
    dispose: () => {
      handler.destroy();
      renderer.destroy();
      document.body.innerHTML = '';
      restorePointerEvents();
      restoreScrollEnd();
      jest.restoreAllMocks();
      jest.useRealTimers();
    },
  };
};

export {
  FRAME_MS,
  ITEM,
  PRESS_Y,
  SETTLE_MODES,
  SETTLE_MS,
  createNativeHarness,
  endColumnScroll,
  hideScrollEnd,
  scrollColumn,
};
export type { NativeHarness, SettleMode };
