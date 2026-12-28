import type TimepickerUIClass from '@/timepicker/TimepickerUI';
import type { PluginRegistry as PluginRegistryType } from '@/core/PluginRegistry';
import type { WheelPlugin as WheelPluginType } from '@/plugins/wheel';
import { dispatchPointer, installPointerEvents } from '../utils/pointer-helpers';

type TimepickerUIConstructor = typeof TimepickerUIClass;

interface Loaded {
  Ctor: TimepickerUIConstructor;
  registry: typeof PluginRegistryType;
  wheelPlugin: typeof WheelPluginType;
}

const SETTLE_MS = 2000;
const PRESS_Y = 200;

const load = (): Loaded => {
  let loaded: Loaded | undefined;
  jest.isolateModules(() => {
    loaded = {
      Ctor: require('@/timepicker/TimepickerUI').default,
      registry: require('@/core/PluginRegistry').PluginRegistry,
      wheelPlugin: require('@/plugins/wheel').WheelPlugin,
    };
  });
  if (!loaded) throw new Error('modules failed to load');
  return loaded;
};

const settle = (): void => {
  jest.advanceTimersByTime(SETTLE_MS);
};

const hoursColumn = (): HTMLElement | null => document.querySelector<HTMLElement>('.tp-ui-wheel-hours');

const expectHoursColumnResponds = (): void => {
  const column = hoursColumn();
  expect(column).not.toBeNull();
  if (!column) return;
  expect(document.body.contains(column)).toBe(true);
  expect(column.querySelectorAll('.tp-ui-wheel-item').length).toBeGreaterThan(0);
  expect(column.classList.contains('is-dragging')).toBe(false);
  dispatchPointer(column, 'pointerdown', { clientY: PRESS_Y, pointerId: 1 });
  expect(column.classList.contains('is-dragging')).toBe(true);
  dispatchPointer(column, 'pointerup', { pointerId: 1 });
};

describe('TimepickerUI wheel plugin registered after construction', () => {
  let Ctor: TimepickerUIConstructor | undefined;
  let restorePointerEvents: () => void;

  const mount = (
    registerWheel: 'before' | 'after',
  ): { picker: TimepickerUIClass; onError: jest.Mock; registerNow: () => void } => {
    const loaded = load();
    Ctor = loaded.Ctor;
    const registerNow = (): void => loaded.registry.register(loaded.wheelPlugin);
    if (registerWheel === 'before') registerNow();
    const input = document.createElement('input');
    input.type = 'text';
    document.body.appendChild(input);
    const picker = new Ctor(input, {
      ui: { mode: 'wheel', animation: false },
      clock: { type: '24h' },
    });
    picker.create();
    const onError = jest.fn();
    picker.on('error', onError);
    return { picker, onError, registerNow };
  };

  beforeEach(() => {
    jest.useFakeTimers();
    restorePointerEvents = installPointerEvents();
  });

  afterEach(() => {
    Ctor?.destroyAll();
    Ctor = undefined;
    restorePointerEvents();
    jest.restoreAllMocks();
    jest.useRealTimers();
    document.body.innerHTML = '';
  });

  it('makes the wheel columns respond when the plugin is registered after create()', () => {
    const { picker, onError, registerNow } = mount('after');
    registerNow();

    picker.open();
    settle();

    expectHoursColumnResponds();
    expect(onError).not.toHaveBeenCalled();
  });

  it('makes the wheel columns respond when the plugin is registered before construction', () => {
    const { picker, onError } = mount('before');

    picker.open();
    settle();

    expectHoursColumnResponds();
    expect(onError).not.toHaveBeenCalled();
  });

  it('keeps the columns responsive on a second open after a late registration', () => {
    const { picker, onError, registerNow } = mount('after');
    registerNow();

    picker.open();
    settle();
    expectHoursColumnResponds();

    picker.close();
    settle();
    expect(hoursColumn()).toBeNull();

    picker.open();
    settle();

    expectHoursColumnResponds();
    expect(onError).not.toHaveBeenCalled();
  });

  it('destroys cleanly after a late registration and removes the modal', () => {
    const { picker, registerNow } = mount('after');
    registerNow();

    picker.open();
    settle();
    expect(document.querySelector('.tp-ui-modal')).not.toBeNull();

    expect(() => picker.destroy()).not.toThrow();
    settle();

    expect(document.querySelector('.tp-ui-modal')).toBeNull();
  });
});
