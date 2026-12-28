import TimepickerUI from '@/timepicker/TimepickerUI';
import { PluginRegistry } from '@/core/PluginRegistry';
import { WheelPlugin } from '@/plugins/wheel';
import { TIMINGS } from '@/constants/timings';
import type { TimepickerOptions } from '@/types/options';
import { mockWheelItemHeight, selectedWheelValue, WHEEL_ITEM_HEIGHT_PX } from './wheel-test-helpers';
import { endColumnScroll, hideScrollEnd, scrollColumn } from './native-fallback-helpers';

type WatchedEvent =
  | 'wheel:scroll:start'
  | 'wheel:scroll:end'
  | 'select:hour'
  | 'select:minute'
  | 'update'
  | 'confirm';
type EventLog = Record<WatchedEvent, jest.Mock>;
type WheelColumn = 'hours' | 'minutes';

interface OpenedWheel {
  readonly picker: TimepickerUI;
  readonly input: HTMLInputElement;
  readonly log: EventLog;
}

interface ColumnCase {
  readonly column: WheelColumn;
  readonly path: readonly number[];
  readonly value: string;
  readonly selectEvent: 'select:hour' | 'select:minute';
  readonly selected: Record<string, string>;
  readonly update: Record<string, string>;
  readonly snappedTop: number;
}

const ITEM = WHEEL_ITEM_HEIGHT_PX;
const INPUT_VALUE = '10:30 AM';
const OPEN_SETTLE_MS = 1000;
const SNAP_SETTLE_MS = 500;
const WATCHED: readonly WatchedEvent[] = [
  'wheel:scroll:start',
  'wheel:scroll:end',
  'select:hour',
  'select:minute',
  'update',
  'confirm',
];

const COLUMN_CASES: readonly ColumnCase[] = [
  {
    column: 'hours',
    path: [380, 395, 410],
    value: '11',
    selectEvent: 'select:hour',
    selected: { hour: '11' },
    update: { hour: '11', minutes: '30' },
    snappedTop: 10 * ITEM,
  },
  {
    column: 'minutes',
    path: [1230, 1260, 1290],
    value: '32',
    selectEvent: 'select:minute',
    selected: { minutes: '32' },
    update: { hour: '10', minutes: '32' },
    snappedTop: 32 * ITEM,
  },
];

const column = (name: WheelColumn): HTMLDivElement => {
  const element = document.querySelector<HTMLDivElement>(`.tp-ui-modal .tp-ui-wheel-${name}`);
  if (!element) throw new Error(`${name} column is not rendered in the modal`);
  return element;
};

const callCounts = (log: EventLog): Record<WatchedEvent, number> =>
  Object.fromEntries(WATCHED.map((event) => [event, log[event].mock.calls.length])) as Record<
    WatchedEvent,
    number
  >;

const firedEvents = (log: EventLog): WatchedEvent[] =>
  WATCHED.filter((event) => log[event].mock.calls.length > 0);

const press = (target: Element, key: string): void => {
  target.dispatchEvent(new KeyboardEvent('keydown', { key, bubbles: true, cancelable: true }));
};

const echoScroll = (target: HTMLDivElement): void => {
  target.dispatchEvent(new Event('scroll'));
  endColumnScroll(target);
  jest.advanceTimersByTime(SNAP_SETTLE_MS);
};

const openWheel = (options: TimepickerOptions = {}): OpenedWheel => {
  const input = document.createElement('input');
  input.value = INPUT_VALUE;
  document.body.appendChild(input);
  const picker = new TimepickerUI(input, { ui: { mode: 'wheel' }, ...options });
  picker.create();
  picker.open();
  jest.advanceTimersByTime(OPEN_SETTLE_MS);

  const log = {} as EventLog;
  WATCHED.forEach((event) => {
    log[event] = jest.fn();
    picker.on(event, log[event]);
  });
  return { picker, input, log };
};

describe('wheel plugin native scroll fallback (issue #191)', () => {
  let restoreScrollEnd: () => void;

  beforeAll(() => PluginRegistry.register(WheelPlugin));

  beforeEach(() => {
    restoreScrollEnd = (): void => undefined;
    jest.useFakeTimers();
    mockWheelItemHeight();
  });

  afterEach(() => {
    TimepickerUI.destroyAll();
    restoreScrollEnd();
    jest.restoreAllMocks();
    jest.useRealTimers();
    document.body.innerHTML = '';
  });

  describe.each(COLUMN_CASES)('native scroll of the $column column', (scenario) => {
    it('should emit one scroll start, then one snap with the selection events on scrollend', () => {
      const { log } = openWheel();
      const target = column(scenario.column);
      expect(target.scrollTop).toBeGreaterThan(0);

      scenario.path.forEach((top) => scrollColumn(target, top));

      expect(log['wheel:scroll:start']).toHaveBeenCalledTimes(1);
      expect(log['wheel:scroll:start']).toHaveBeenCalledWith({ column: scenario.column });
      expect(log['wheel:scroll:end']).not.toHaveBeenCalled();

      endColumnScroll(target);
      jest.advanceTimersByTime(SNAP_SETTLE_MS);

      expect(log['wheel:scroll:start']).toHaveBeenCalledTimes(1);
      expect(log['wheel:scroll:end']).toHaveBeenCalledTimes(1);
      expect(log['wheel:scroll:end']).toHaveBeenCalledWith(
        expect.objectContaining({ column: scenario.column, value: scenario.value }),
      );
      expect(log[scenario.selectEvent]).toHaveBeenCalledWith(scenario.selected);
      expect(log.update).toHaveBeenCalledWith(expect.objectContaining(scenario.update));
      expect(target.scrollTop).toBe(scenario.snappedTop);
      expect(selectedWheelValue(scenario.column)).toBe(scenario.value);
    });
  });

  it('should settle through the debounce when scrollend is not supported', () => {
    restoreScrollEnd = hideScrollEnd();
    const { log } = openWheel();
    const hours = column('hours');

    scrollColumn(hours, 380);
    scrollColumn(hours, 410);
    jest.advanceTimersByTime(TIMINGS.WHEEL_SCROLL_SETTLE - 1);

    expect(hours.scrollTop).toBe(410);
    expect(log['wheel:scroll:end']).not.toHaveBeenCalled();

    jest.advanceTimersByTime(SNAP_SETTLE_MS);

    expect(log['wheel:scroll:start']).toHaveBeenCalledTimes(1);
    expect(log['wheel:scroll:end']).toHaveBeenCalledTimes(1);
    expect(log['wheel:scroll:end']).toHaveBeenCalledWith(
      expect.objectContaining({ column: 'hours', value: '11' }),
    );
    expect(hours.scrollTop).toBe(10 * ITEM);
  });

  it('should skip a disabled item and settle on the next valid one', () => {
    const { log } = openWheel({ clock: { disabledTime: { hours: [11] } } });
    const hours = column('hours');
    expect(hours.querySelector('.tp-ui-wheel-item[data-value="11"]')).toHaveClass('is-disabled');

    scrollColumn(hours, 410);
    endColumnScroll(hours);
    jest.advanceTimersByTime(SNAP_SETTLE_MS);

    expect(log['wheel:scroll:end']).toHaveBeenCalledTimes(1);
    expect(log['wheel:scroll:end']).toHaveBeenCalledWith(
      expect.objectContaining({ column: 'hours', value: '12' }),
    );
    expect(log['select:hour']).toHaveBeenCalledWith({ hour: '12' });
    expect(log['select:hour']).not.toHaveBeenCalledWith({ hour: '11' });
    expect(selectedWheelValue('hours')).toBe('12');
  });

  it('should confirm once with commitOnScroll after a native gesture', () => {
    const { input, log } = openWheel({ wheel: { commitOnScroll: true } });
    const hours = column('hours');

    [380, 395, 410].forEach((top) => scrollColumn(hours, top));
    endColumnScroll(hours);
    jest.advanceTimersByTime(SNAP_SETTLE_MS + TIMINGS.COMMIT_ON_SCROLL_DELAY);

    expect(log.confirm).toHaveBeenCalledTimes(1);
    expect(log.confirm).toHaveBeenCalledWith(
      expect.objectContaining({ hour: '11', minutes: '30', autoCommit: true }),
    );
    expect(input.value).toBe('11:30 AM');
  });

  describe('scroll events that are not a gesture', () => {
    it('should stay silent after the initial sync', () => {
      const { log } = openWheel();
      const hours = column('hours');
      const minutes = column('minutes');
      expect(hours.scrollTop).toBe(9 * ITEM);
      expect(minutes.scrollTop).toBe(30 * ITEM);

      echoScroll(hours);
      echoScroll(minutes);

      expect(firedEvents(log)).toEqual([]);
    });

    it('should stay silent after keyboard navigation', () => {
      const { log } = openWheel();
      const hours = column('hours');

      press(hours, 'ArrowDown');
      expect(log['wheel:scroll:end']).toHaveBeenCalledTimes(1);
      expect(hours.scrollTop).toBe(10 * ITEM);
      const before = callCounts(log);

      echoScroll(hours);

      expect(callCounts(log)).toEqual(before);
    });

    it('should stay silent after clear', () => {
      const { picker, log } = openWheel();
      const hours = column('hours');
      const minutes = column('minutes');

      picker.clear();
      jest.advanceTimersByTime(OPEN_SETTLE_MS);
      expect(selectedWheelValue('hours')).toBe('12');
      expect(selectedWheelValue('minutes')).toBe('00');
      const before = callCounts(log);

      echoScroll(hours);
      echoScroll(minutes);

      expect(callCounts(log)).toEqual(before);
    });
  });
});
