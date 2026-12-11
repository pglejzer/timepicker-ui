import TimepickerUI from '../../../src/timepicker/TimepickerUI';
import type { UpdateEventData } from '../../../src/types/types';

describe('inline.autoUpdate (S8)', () => {
  afterEach(() => {
    TimepickerUI.destroyAll();
    document.body.innerHTML = '';
  });

  it('writes every change to the input', () => {
    const container = document.createElement('div');
    container.id = 'auto-host';
    const input = document.createElement('input');
    input.value = '10:30';
    document.body.append(input, container);
    const picker = new TimepickerUI(input, {
      clock: { type: '24h' },
      ui: { animation: false, inline: { enabled: true, containerId: 'auto-host', autoUpdate: true } },
    });
    picker.create();
    const hour = container.querySelector('.tp-ui-hour') as HTMLInputElement;
    hour.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowUp', bubbles: true }));
    expect(input.value).toBe('11:30');
  });

  describe('with a disabled time', () => {
    type UpdateEmitter = { emitter: { emit: (event: 'update', data: UpdateEventData) => void } };

    const setup = (): { emitUpdate: (data: UpdateEventData) => void; input: HTMLInputElement } => {
      const container = document.createElement('div');
      container.id = 'disabled-host';
      const input = document.createElement('input');
      input.value = '10:30';
      document.body.append(input, container);
      const picker = new TimepickerUI(input, {
        clock: { type: '24h', disabledTime: { hours: ['11'] } },
        ui: { animation: false, inline: { enabled: true, containerId: 'disabled-host', autoUpdate: true } },
      });
      picker.create();
      const { emitter } = picker as unknown as UpdateEmitter;
      return { emitUpdate: (data) => emitter.emit('update', data), input };
    };

    it('does not write a disabled time to the input', () => {
      const { emitUpdate, input } = setup();

      emitUpdate({ hour: '11', minutes: '30' });

      expect(input.value).toBe('10:30');
    });

    it('still writes an enabled time to the input', () => {
      const { emitUpdate, input } = setup();

      emitUpdate({ hour: '12', minutes: '30' });

      expect(input.value).toBe('12:30');
    });
  });

  it('leaves the input alone without autoUpdate', () => {
    const container = document.createElement('div');
    container.id = 'manual-host';
    const input = document.createElement('input');
    input.value = '10:30';
    document.body.append(input, container);
    const picker = new TimepickerUI(input, {
      clock: { type: '24h' },
      ui: { animation: false, inline: { enabled: true, containerId: 'manual-host' } },
    });
    picker.create();
    (container.querySelector('.tp-ui-hour') as HTMLInputElement).dispatchEvent(
      new KeyboardEvent('keydown', { key: 'ArrowUp', bubbles: true }),
    );
    expect(input.value).toBe('10:30');
  });
});
