import type { ClockSystem } from '../ClockSystem';
import type { SixtyMode } from '../types';

const SIXTY_FACES = {
  minutes: { set: 'setMinute', show: 'switchToMinutes' },
  seconds: { set: 'setSecond', show: 'switchToSeconds' },
} as const;

export type ClockInputValues = { hour: string; minute: string; second?: string };

const isNumeric = (value: string | undefined): value is string => !!value && /^\d+$/.test(value.trim());

export class ClockTimeHandler {
  private getClockSystem: () => ClockSystem | null;
  private getAmPmValue: () => '' | 'AM' | 'PM';
  private getClockType: () => '12h' | '24h';
  private getInputValues?: () => ClockInputValues | null;

  constructor(
    getClockSystem: () => ClockSystem | null,
    getAmPmValue: () => '' | 'AM' | 'PM',
    getClockType: () => '12h' | '24h',
    getInputValues?: () => ClockInputValues | null,
  ) {
    this.getClockSystem = getClockSystem;
    this.getAmPmValue = getAmPmValue;
    this.getClockType = getClockType;
    this.getInputValues = getInputValues;
  }

  setMinutesToClock(value: string | null): void {
    this.setSixtyToClock('minutes', value);
  }

  setSecondsToClock(value: string | null): void {
    this.setSixtyToClock('seconds', value);
  }

  setHoursToClock(value: string | null): void {
    const clockSystem = this.getClockSystem();
    if (!clockSystem) return;

    if (value) {
      clockSystem.setHour(value);
    }

    clockSystem.switchToHours();
  }

  updateAmPm(): void {
    const clockSystem = this.getClockSystem();
    if (!clockSystem || this.getClockType() === '24h') return;
    const amPm = this.getAmPmValue();
    if (amPm === '') return;

    const values = this.getInputValues?.() ?? null;
    if (values && isNumeric(values.hour) && isNumeric(values.minute)) {
      clockSystem.syncValue({
        hour: values.hour.trim(),
        minute: values.minute.trim(),
        second: isNumeric(values.second) ? values.second.trim() : undefined,
        amPm,
      });
      return;
    }

    clockSystem.setAmPm(amPm);
  }

  private setSixtyToClock(unit: SixtyMode, value: string | null): void {
    const clockSystem = this.getClockSystem();
    if (!clockSystem) return;

    const face = SIXTY_FACES[unit];

    if (value) {
      clockSystem[face.set](value);
    }

    clockSystem[face.show]();
  }
}
