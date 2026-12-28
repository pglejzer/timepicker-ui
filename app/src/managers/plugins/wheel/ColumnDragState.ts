import type { WheelColumnType } from './WheelTypes';
import { TIMINGS } from '../../../constants/timings';

const SNAP_ANIMATION_DURATION_MS = 180;
const SNAP_DISTANCE_THRESHOLD = 0.5;
const VELOCITY_SAMPLE_COUNT = 5;
const VELOCITY_SAMPLE_MAX_AGE_MS = 100;
const NATIVE_SCROLL_TOLERANCE_PX = 1;

type ColumnItems = NodeListOf<HTMLDivElement> | null;

interface VelocitySample {
  readonly time: number;
  readonly y: number;
}

interface ScrollRecord {
  readonly top: number;
  readonly scrollHeight: number;
  readonly clientHeight: number;
}

export class ColumnDragState {
  readonly element: HTMLDivElement;
  readonly columnType: WheelColumnType;

  private _lastY: number = 0;
  private _isDragging: boolean = false;
  private _pointerId: number = -1;
  private _momentumRaf: number | null = null;
  private velocitySamples: VelocitySample[] = [];
  private snapAnimationRaf: number | null = null;
  private abortController: AbortController | null = null;

  private isPressed: boolean = false;
  private isTouchExpected: boolean = false;
  private _isTouchGuarded: boolean = false;

  private trackedItems: ColumnItems = null;
  private scrollRecord: ScrollRecord;
  private _isNativeScrolling: boolean = false;
  private settleTimer: ReturnType<typeof setTimeout> | null = null;

  constructor(element: HTMLDivElement, columnType: WheelColumnType) {
    this.element = element;
    this.columnType = columnType;
    this.abortController = new AbortController();
    this.scrollRecord = this.readScroll();
  }

  get lastY(): number {
    return this._lastY;
  }

  get isDragging(): boolean {
    return this._isDragging;
  }

  get pointerId(): number {
    return this._pointerId;
  }

  get signal(): AbortSignal {
    return this.abortController ? this.abortController.signal : new AbortController().signal;
  }

  get isTouchGuarded(): boolean {
    return this._isTouchGuarded;
  }

  get isNativeScrolling(): boolean {
    return this._isNativeScrolling;
  }

  registerPointerDown(): void {
    this.isPressed = true;
    this.isTouchExpected = true;
  }

  registerPointerUp(): void {
    this.isTouchExpected = false;
  }

  registerTouchStart(): void {
    this._isTouchGuarded = this.isTouchExpected;
    this.isPressed = this.isPressed && this.isTouchExpected;
    this.isTouchExpected = false;
  }

  consumePress(): boolean {
    const wasPressed = this.isPressed;
    this.isPressed = false;
    return wasPressed;
  }

  trackItems(items: ColumnItems): void {
    this.trackedItems = items;
  }

  writeScrollTop(offset: number): void {
    this.endNativeScroll();
    this.element.scrollTop = offset;
    this.scrollRecord = this.readScroll();
  }

  detectNativeScroll(items: ColumnItems): boolean {
    if (this._isDragging || this.hasMomentum() || this.snapAnimationRaf !== null) return false;
    if (this._isNativeScrolling) return true;

    const current = this.readScroll();
    if (this.hasLayoutChanged(current, items)) {
      this.trackedItems = items;
      this.scrollRecord = current;
      return false;
    }

    return Math.abs(current.top - this.scrollRecord.top) > NATIVE_SCROLL_TOLERANCE_PX;
  }

  startNativeScroll(): void {
    this._isNativeScrolling = true;
  }

  endNativeScroll(): void {
    this._isNativeScrolling = false;
    this.clearSettleTimer();
  }

  scheduleSettle(onSettle: () => void): void {
    this.clearSettleTimer();
    this.settleTimer = setTimeout((): void => {
      this.settleTimer = null;
      onSettle();
    }, TIMINGS.WHEEL_SCROLL_SETTLE);
  }

  startDrag(clientY: number, pointerId: number): void {
    this.stopMomentum();
    this.endNativeScroll();
    this._isDragging = true;
    this._lastY = clientY;
    this._pointerId = pointerId;
    this.velocitySamples = [{ time: performance.now(), y: clientY }];
  }

  updateLastY(clientY: number): void {
    this._lastY = clientY;
  }

  addVelocitySample(clientY: number): void {
    this.velocitySamples.push({ time: performance.now(), y: clientY });
    if (this.velocitySamples.length > VELOCITY_SAMPLE_COUNT) {
      this.velocitySamples.shift();
    }
  }

  computeReleaseVelocity(): number {
    const now = performance.now();
    const recentSamples = this.velocitySamples.filter((s) => now - s.time < VELOCITY_SAMPLE_MAX_AGE_MS);

    if (recentSamples.length < 2) return 0;

    const first = recentSamples[0];
    const last = recentSamples[recentSamples.length - 1];
    const dt = last.time - first.time;

    if (dt <= 0) return 0;

    return (first.y - last.y) / dt;
  }

  endDrag(): void {
    this._isDragging = false;
    this._pointerId = -1;
    this.velocitySamples = [];
  }

  setMomentumRaf(handle: number | null): void {
    this._momentumRaf = handle;
  }

  hasMomentum(): boolean {
    return this._momentumRaf !== null;
  }

  stopMomentum(): void {
    if (this._momentumRaf !== null) {
      cancelAnimationFrame(this._momentumRaf);
      this._momentumRaf = null;
    }
    if (this.snapAnimationRaf !== null) {
      cancelAnimationFrame(this.snapAnimationRaf);
      this.snapAnimationRaf = null;
    }
  }

  animateToOffset(target: number, onComplete: () => void): void {
    this.stopMomentum();
    this.endNativeScroll();

    const startOffset = this.element.scrollTop;
    const distance = target - startOffset;
    const startTime = performance.now();

    if (Math.abs(distance) < SNAP_DISTANCE_THRESHOLD) {
      this.writeScrollTop(target);
      onComplete();
      return;
    }

    const step = (): void => {
      const elapsed = performance.now() - startTime;
      const progress = Math.min(elapsed / SNAP_ANIMATION_DURATION_MS, 1);
      const eased = 1 - Math.pow(1 - progress, 3);

      this.writeScrollTop(startOffset + distance * eased);

      if (progress < 1) {
        this.snapAnimationRaf = requestAnimationFrame(step);
      } else {
        this.writeScrollTop(target);
        this.snapAnimationRaf = null;
        onComplete();
      }
    };

    this.snapAnimationRaf = requestAnimationFrame(step);
  }

  destroy(): void {
    this.stopMomentum();
    this.endNativeScroll();
    if (this.abortController) {
      this.abortController.abort();
      this.abortController = null;
    }
  }

  private readScroll(): ScrollRecord {
    const { scrollTop, scrollHeight, clientHeight } = this.element;
    return { top: scrollTop, scrollHeight, clientHeight };
  }

  private hasLayoutChanged(current: ScrollRecord, items: ColumnItems): boolean {
    return (
      items !== this.trackedItems ||
      current.scrollHeight !== this.scrollRecord.scrollHeight ||
      current.clientHeight !== this.scrollRecord.clientHeight
    );
  }

  private clearSettleTimer(): void {
    if (this.settleTimer !== null) {
      clearTimeout(this.settleTimer);
      this.settleTimer = null;
    }
  }
}

