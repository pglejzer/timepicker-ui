import TimepickerUI from '@/timepicker/TimepickerUI';
import { CoreState } from '@/timepicker/CoreState';
import { TIMINGS } from '@/constants/timings';
import { PluginRegistry } from '@/core/PluginRegistry';
import { WheelPlugin } from '@/plugins/wheel';
import { ButtonHandlers } from '@/managers/events/ButtonHandlers';
import { EventEmitter, type TimepickerEventMap } from '@/utils/EventEmitter';
import { mergeOptions } from '@/utils/options/defaults';
import type { TimepickerOptions } from '@/types/options';

const SETTLE_MS = 2000;

const settle = (): void => {
  jest.advanceTimersByTime(SETTLE_MS);
};

const modal = (): HTMLElement => document.querySelector('.tp-ui-modal') as HTMLElement;
const am = (): HTMLElement => modal().querySelector('.tp-ui-am') as HTMLElement;
const pm = (): HTMLElement => modal().querySelector('.tp-ui-pm') as HTMLElement;
const announcer = (): HTMLElement => modal().querySelector('.timepicker-announcer') as HTMLElement;

const press = (target: HTMLElement, key: string): void => {
  target.dispatchEvent(new KeyboardEvent('keydown', { key, bubbles: true, cancelable: true }));
};

const radioState = (radio: HTMLElement): { checked: string | null; tabindex: string | null } => ({
  checked: radio.getAttribute('aria-checked'),
  tabindex: radio.getAttribute('tabindex'),
});

describe('AM/PM radio group', () => {
  const open = (value: string): TimepickerUI => {
    const input = document.createElement('input');
    input.value = value;
    document.body.appendChild(input);
    const picker = new TimepickerUI(input, { clock: { type: '12h' }, ui: { animation: false } });
    picker.create();
    picker.open();
    settle();
    return picker;
  };

  beforeEach(() => {
    jest.useFakeTimers();
  });

  afterEach(() => {
    TimepickerUI.destroyAll();
    jest.useRealTimers();
    document.body.innerHTML = '';
  });

  it('renders a labelled radiogroup of two radios without aria-pressed', () => {
    open('10:15 AM');

    const group = modal().querySelector('.tp-ui-wrapper-type-time') as HTMLElement;
    expect(group.getAttribute('role')).toBe('radiogroup');
    expect(group.getAttribute('aria-label')).toBe('Period');
    [am(), pm()].forEach((radio) => {
      expect(radio.getAttribute('role')).toBe('radio');
      expect(radio.hasAttribute('aria-checked')).toBe(true);
      expect(radio.hasAttribute('aria-pressed')).toBe(false);
    });
  });

  it('keeps a roving tabindex on the checked radio', () => {
    open('10:15 AM');
    expect(radioState(am())).toEqual({ checked: 'true', tabindex: '0' });
    expect(radioState(pm())).toEqual({ checked: 'false', tabindex: '-1' });

    pm().click();

    expect(radioState(am())).toEqual({ checked: 'false', tabindex: '-1' });
    expect(radioState(pm())).toEqual({ checked: 'true', tabindex: '0' });
  });

  it.each(['ArrowRight', 'ArrowDown'])('%s on AM moves focus to PM and selects it once', (key) => {
    const picker = open('10:15 AM');
    const onPm = jest.fn();
    const onUpdate = jest.fn();
    picker.on('select:pm', onPm);
    picker.on('update', onUpdate);
    am().focus();

    press(am(), key);
    jest.advanceTimersByTime(TIMINGS.ANNOUNCE_DELAY);

    expect(document.activeElement).toBe(pm());
    expect(radioState(pm())).toEqual({ checked: 'true', tabindex: '0' });
    expect(radioState(am())).toEqual({ checked: 'false', tabindex: '-1' });
    expect(onPm).toHaveBeenCalledTimes(1);
    expect(onUpdate).toHaveBeenCalledTimes(1);
    expect(onUpdate).toHaveBeenCalledWith(expect.objectContaining({ type: 'PM' }));
    expect(announcer().textContent).toBe('PM selected');
  });

  it.each(['ArrowLeft', 'ArrowUp'])('%s on PM moves focus back to AM and selects it once', (key) => {
    const picker = open('10:15 PM');
    const onAm = jest.fn();
    picker.on('select:am', onAm);
    pm().focus();

    press(pm(), key);
    jest.advanceTimersByTime(TIMINGS.ANNOUNCE_DELAY);

    expect(document.activeElement).toBe(am());
    expect(radioState(am())).toEqual({ checked: 'true', tabindex: '0' });
    expect(radioState(pm())).toEqual({ checked: 'false', tabindex: '-1' });
    expect(onAm).toHaveBeenCalledTimes(1);
    expect(announcer().textContent).toBe('AM selected');
  });

  it.each([' ', 'Enter'])('key %p on the focused radio selects it', (key) => {
    open('10:15 AM');
    pm().focus();

    press(pm(), key);

    expect(radioState(pm())).toEqual({ checked: 'true', tabindex: '0' });
    expect(radioState(am())).toEqual({ checked: 'false', tabindex: '-1' });
  });

  it('leaves the unchecked radio out of the focus trap candidates', () => {
    open('10:15 AM');
    const wrapper = modal().querySelector('.tp-ui-wrapper') as HTMLElement;
    const candidates = Array.from(
      wrapper.querySelectorAll<HTMLElement>(
        'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])',
      ),
    );

    expect(candidates).toContain(am());
    expect(candidates).not.toContain(pm());

    pm().click();
    const afterClick = Array.from(
      wrapper.querySelectorAll<HTMLElement>(
        'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])',
      ),
    );

    expect(afterClick).toContain(pm());
    expect(afterClick).not.toContain(am());
  });
});

describe('AM/PM click snaps a disabled time to the nearest enabled one', () => {
  const hourInput = (): HTMLInputElement => modal().querySelector('.tp-ui-hour') as HTMLInputElement;
  const minutesInput = (): HTMLInputElement => modal().querySelector('.tp-ui-minutes') as HTMLInputElement;

  const open = (value: string, ranges: string[]): TimepickerUI => {
    const input = document.createElement('input');
    input.value = value;
    document.body.appendChild(input);
    const picker = new TimepickerUI(input, {
      clock: { type: '12h', disabledTime: { ranges } },
      ui: { animation: false },
    });
    picker.create();
    picker.open();
    settle();
    return picker;
  };

  const spyOnSelects = (picker: TimepickerUI): Record<'hour' | 'minute' | 'update', jest.Mock> => {
    const spies = { hour: jest.fn(), minute: jest.fn(), update: jest.fn() };
    picker.on('select:hour', spies.hour);
    picker.on('select:minute', spies.minute);
    picker.on('update', spies.update);
    return spies;
  };

  beforeEach(() => {
    jest.useFakeTimers();
  });

  afterEach(() => {
    TimepickerUI.destroyAll();
    jest.useRealTimers();
    document.body.innerHTML = '';
  });

  it('moves 01:00 PM to 02:01 AM when 12:00 AM - 2:00 AM is disabled', () => {
    const picker = open('01:00 PM', ['12:00 AM - 2:00 AM']);
    const spies = spyOnSelects(picker);

    am().click();

    expect(hourInput().value).toBe('02');
    expect(minutesInput().value).toBe('01');
    expect(spies.update).toHaveBeenCalledTimes(1);
    expect(spies.update).toHaveBeenCalledWith({ hour: '02', minutes: '01', type: 'AM' });
    expect(spies.hour).not.toHaveBeenCalled();
    expect(spies.minute).not.toHaveBeenCalled();
  });

  it('moves only the minutes when the hour still has enabled minutes', () => {
    const picker = open('03:05 PM', ['3:00 AM - 3:10 AM']);
    const spies = spyOnSelects(picker);

    am().click();

    expect(hourInput().value).toBe('03');
    expect(minutesInput().value).toBe('11');
    expect(spies.update).toHaveBeenCalledWith({ hour: '03', minutes: '11', type: 'AM' });
  });

  it('snaps in the PM direction too', () => {
    const picker = open('03:05 AM', ['3:00 PM - 3:10 PM']);
    const spies = spyOnSelects(picker);

    pm().click();

    expect(hourInput().value).toBe('03');
    expect(minutesInput().value).toBe('11');
    expect(spies.update).toHaveBeenCalledWith({ hour: '03', minutes: '11', type: 'PM' });
  });

  it('keeps the time when the flipped period is enabled', () => {
    const picker = open('05:00 PM', ['12:00 AM - 2:00 AM']);
    const spies = spyOnSelects(picker);

    am().click();

    expect(hourInput().value).toBe('05');
    expect(minutesInput().value).toBe('00');
    expect(spies.update).toHaveBeenCalledWith({ hour: '05', minutes: '00', type: 'AM' });
  });
});

describe('ButtonHandlers period snap guards', () => {
  const OWNER_ID = 'period-snap-instance';

  type Mount = { core: CoreState; emitter: EventEmitter<TimepickerEventMap>; handlers: ButtonHandlers };

  const mount = (
    options: TimepickerOptions,
    time: { hour: string; minutes: string; seconds?: string },
    disabledInterval: string,
  ): Mount => {
    const host = document.createElement('div');
    host.appendChild(document.createElement('input'));
    document.body.appendChild(host);
    const seconds =
      time.seconds === undefined ? '' : `<input class="tp-ui-seconds" value="${time.seconds}" />`;
    document.body.insertAdjacentHTML(
      'beforeend',
      `<div class="tp-ui-modal" data-owner-id="${OWNER_ID}">
        <input class="tp-ui-hour" value="${time.hour}" />
        <input class="tp-ui-minutes" value="${time.minutes}" />
        ${seconds}
        <div class="tp-ui-am tp-ui-type-mode" data-type="AM"></div>
        <div class="tp-ui-pm tp-ui-type-mode active" data-type="PM"></div>
        <div class="timepicker-announcer"></div>
      </div>`,
    );

    const core = new CoreState(host, mergeOptions(options), OWNER_ID);
    core.setDisabledTime({ value: { isInterval: true, clockType: '12h', intervals: [disabledInterval] } });
    const emitter = new EventEmitter<TimepickerEventMap>();
    const handlers = new ButtonHandlers(core, emitter);
    handlers.handleAmClick();
    handlers.handlePmClick();
    return { core, emitter, handlers };
  };

  const value = (field: 'hour' | 'minutes' | 'seconds'): string =>
    (document.querySelector(`.tp-ui-${field}`) as HTMLInputElement).value;

  let current: Mount | null = null;

  beforeEach(() => {
    jest.useFakeTimers();
  });

  afterEach(() => {
    current?.handlers.destroy();
    current = null;
    jest.useRealTimers();
    document.body.innerHTML = '';
  });

  it('snaps in plain clock mode (control case)', () => {
    current = mount({ clock: { type: '12h' } }, { hour: '01', minutes: '00' }, '12:00 AM - 2:00 AM');

    (document.querySelector('.tp-ui-am') as HTMLElement).click();

    expect(value('hour')).toBe('02');
    expect(value('minutes')).toBe('01');
  });

  it('does not snap in range mode', () => {
    current = mount(
      { clock: { type: '12h' }, range: { enabled: true } },
      { hour: '01', minutes: '00' },
      '12:00 AM - 2:00 AM',
    );

    (document.querySelector('.tp-ui-am') as HTMLElement).click();

    expect(value('hour')).toBe('01');
    expect(value('minutes')).toBe('00');
  });

  it('snaps in wheel mode while the wheel plugin is not registered', () => {
    current = mount(
      { clock: { type: '12h' }, ui: { mode: 'wheel' } },
      { hour: '01', minutes: '00' },
      '12:00 AM - 2:00 AM',
    );

    (document.querySelector('.tp-ui-am') as HTMLElement).click();

    expect(value('hour')).toBe('02');
  });

  it('with showSeconds, also snaps the seconds', () => {
    current = mount(
      { clock: { type: '12h', showSeconds: true } },
      { hour: '01', minutes: '00', seconds: '05' },
      '1:00:00 AM - 1:00:10 AM',
    );
    const onSecond = jest.fn();
    current.emitter.on('select:second', onSecond);

    (document.querySelector('.tp-ui-am') as HTMLElement).click();

    expect(value('hour')).toBe('01');
    expect(value('minutes')).toBe('00');
    expect(value('seconds')).toBe('11');
    expect(onSecond).not.toHaveBeenCalled();
  });

  describe('with the wheel plugin registered', () => {
    beforeAll(() => PluginRegistry.register(WheelPlugin));

    it('does not snap in wheel mode', () => {
      current = mount(
        { clock: { type: '12h' }, ui: { mode: 'wheel' } },
        { hour: '01', minutes: '00' },
        '12:00 AM - 2:00 AM',
      );

      (document.querySelector('.tp-ui-am') as HTMLElement).click();

      expect(value('hour')).toBe('01');
      expect(value('minutes')).toBe('00');
    });

    it('does not snap in compact-wheel mode', () => {
      current = mount(
        { clock: { type: '12h' }, ui: { mode: 'compact-wheel' } },
        { hour: '01', minutes: '00' },
        '12:00 AM - 2:00 AM',
      );

      (document.querySelector('.tp-ui-am') as HTMLElement).click();

      expect(value('hour')).toBe('01');
    });

    it('still snaps in clock mode', () => {
      current = mount({ clock: { type: '12h' } }, { hour: '01', minutes: '00' }, '12:00 AM - 2:00 AM');

      (document.querySelector('.tp-ui-am') as HTMLElement).click();

      expect(value('hour')).toBe('02');
    });
  });
});
