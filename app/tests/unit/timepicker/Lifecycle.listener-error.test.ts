import type TimepickerUIClass from '@/timepicker/TimepickerUI';
import type { PluginRegistry as PluginRegistryType } from '@/core/PluginRegistry';
import type { WheelPlugin as WheelPluginType } from '@/plugins/wheel';
import type { TimepickerOptions } from '@/types/options';
import { dispatchPointer, installPointerEvents } from '../utils/pointer-helpers';

type TimepickerUIConstructor = typeof TimepickerUIClass;

interface Loaded {
  Ctor: TimepickerUIConstructor;
  registry: typeof PluginRegistryType;
  wheelPlugin: typeof WheelPluginType;
}

interface Mounted {
  picker: TimepickerUIClass;
  input: HTMLInputElement;
}

interface MountSetup {
  value?: string;
  wheel?: boolean;
}

const SETTLE_MS = 2000;
const PRESS_Y = 200;
const INVALID_24H_TIME = '25:99';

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

const modal = (): HTMLElement | null => document.querySelector<HTMLElement>('.tp-ui-modal');

const inModal = (selector: string): HTMLElement => {
  const element = modal()?.querySelector<HTMLElement>(selector);
  if (!element) throw new Error(`${selector} is not rendered in the modal`);
  return element;
};

const throwing =
  (error: Error) =>
  (): never => {
    throw error;
  };

describe('a listener that throws while the picker opens', () => {
  let Ctor: TimepickerUIConstructor | undefined;
  let restorePointerEvents: () => void;

  const mount = (options: TimepickerOptions = {}, { value = '10:30', wheel = false }: MountSetup = {}): Mounted => {
    const loaded = load();
    Ctor = loaded.Ctor;
    if (wheel) loaded.registry.register(loaded.wheelPlugin);
    const input = document.createElement('input');
    input.type = 'text';
    input.value = value;
    document.body.appendChild(input);
    const picker = new Ctor(input, { ...options, clock: { type: '24h', ...options.clock } });
    picker.create();
    return { picker, input };
  };

  const cancel = (): void => {
    inModal('.tp-ui-cancel-btn').click();
    settle();
  };

  const expectOpenThenClosable = (input: HTMLInputElement): void => {
    expect(modal()).toHaveClass('show');
    expect(document.documentElement.style.overflowY).toBe('hidden');

    cancel();

    expect(modal()).toBeNull();
    expect(document.documentElement.style.overflowY).toBe('');
    expect(input).not.toHaveClass('disabled');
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
    document.documentElement.removeAttribute('style');
    document.body.innerHTML = '';
  });

  describe('an open listener', () => {
    it('should finish opening, then rethrow the error', () => {
      const { picker, input } = mount();
      const failure = new Error('open listener failed');
      picker.on('open', throwing(failure));

      expect(() => picker.open()).toThrow(failure);

      expectOpenThenClosable(input);
    });

    it('should finish opening, then rethrow, when it is callbacks.onOpen', () => {
      const failure = new Error('onOpen failed');
      const { picker, input } = mount({ callbacks: { onOpen: throwing(failure) } });

      expect(() => picker.open()).toThrow(failure);

      expectOpenThenClosable(input);
    });

    it('should open through a click on the input and report the error to the window', () => {
      const { picker, input } = mount();
      const failure = new Error('open listener failed');
      const reported: unknown[] = [];
      const onWindowError = (event: ErrorEvent): void => {
        reported.push(event.error);
        event.preventDefault();
      };
      window.addEventListener('error', onWindowError);
      picker.on('open', throwing(failure));

      input.click();
      window.removeEventListener('error', onWindowError);

      expect(reported).toHaveLength(1);
      expect(reported[0]).toBe(failure);
      expectOpenThenClosable(input);
    });

    it('should open again without an error once the listener is removed', () => {
      const { picker, input } = mount();
      const listener = throwing(new Error('open listener failed'));
      picker.on('open', listener);
      expect(() => picker.open()).toThrow();
      cancel();

      picker.off('open', listener);

      expect(() => picker.open()).not.toThrow();
      expectOpenThenClosable(input);
    });

    it('should keep the wheel columns responsive', () => {
      const { picker } = mount({ ui: { mode: 'wheel' } }, { wheel: true });
      picker.on('open', throwing(new Error('open listener failed')));

      expect(() => picker.open()).toThrow();
      settle();

      const column = inModal('.tp-ui-wheel-hours');
      dispatchPointer(column, 'pointerdown', { clientY: PRESS_Y, pointerId: 1 });
      expect(column).toHaveClass('is-dragging');
      dispatchPointer(column, 'pointerup', { pointerId: 1 });
    });
  });

  describe('an error listener', () => {
    it('should finish opening, then rethrow, on an invalid input value', () => {
      const { picker, input } = mount({}, { value: INVALID_24H_TIME });
      const failure = new Error('error listener failed');
      picker.on('error', throwing(failure));

      expect(() => picker.open()).toThrow(failure);

      expectOpenThenClosable(input);
    });

    it('should finish opening, then rethrow, on a missing plugin', () => {
      const { picker, input } = mount({ ui: { mode: 'wheel' } });
      const failure = new Error('error listener failed');
      picker.on('error', throwing(failure));

      expect(() => picker.open()).toThrow(failure);

      expectOpenThenClosable(input);
    });
  });

  it('should rethrow the first error when an error listener and an open listener both throw', () => {
    const { picker, input } = mount({}, { value: INVALID_24H_TIME });
    const first = new Error('error listener failed');
    picker.on('error', throwing(first));
    picker.on('open', throwing(new Error('open listener failed')));

    expect(() => picker.open()).toThrow(first);

    expectOpenThenClosable(input);
  });
});
