/**
 * @overview Модуль управления 3-режимной подсветкой с плавным диммированием
 * через интервальные таймеры и общим состоянием в @mirta/store.
 **/
import { useBacklightStore, type LightMode } from '#wbm/backlight-store';

export type { LightMode } from '#wbm/backlight-store';

export interface BacklightOptions {

  /** Вызывается при смене активного режима. */
  onModeChange?: (mode: LightMode) => void;

  /** Вызывается при каждом шаге изменения яркости. */
  onBrightnessChange?: (brightness: number) => void;

}

export interface Backlight {

  /** Текущий режим подсветки. */
  readonly mode: LightMode;

  /** Текущая яркость (0..100). */
  readonly brightness: number;

  /** Плавно переводит подсветку в заданный режим. */
  setMode(mode: LightMode): void;

  /** Плавно переводит подсветку в следующий режим по кругу. */
  nextMode(): void;

}

const MODES: LightMode[] = ['day', 'evening', 'night'];

export function useBacklight(options: BacklightOptions = {}): Backlight {

  const { onModeChange, onBrightnessChange } = options;
  const store = useBacklightStore();

  let currentMode: LightMode = 'day';
  let currentBrightness = store.levels.day;
  let timerId: ReturnType<typeof setInterval> | undefined;

  function stop() {

    if (timerId !== undefined) {

      clearInterval(timerId);
      timerId = undefined;

    }

  }

  function setMode(mode: LightMode) {

    currentMode = mode;
    onModeChange?.(mode);
    stop();

    const target = store.levels[mode];

    if (currentBrightness === target)
      return;

    timerId = setInterval(() => {

      const delta = target - currentBrightness;

      if (Math.abs(delta) <= store.step) {

        currentBrightness = target;
        stop();

      }
      else {

        currentBrightness += Math.sign(delta) * store.step;

      }

      onBrightnessChange?.(currentBrightness);

    }, store.intervalMs);

  }

  return {

    get mode() {

      return currentMode;

    },

    get brightness() {

      return currentBrightness;

    },

    setMode,

    nextMode() {

      const nextIndex = (MODES.indexOf(currentMode) + 1) % MODES.length;
      setMode(MODES[nextIndex]);

    },

  };

}
