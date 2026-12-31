/**
 * @overview Модуль управления 3-режимной подсветкой с плавным диммированием
 * через интервальные таймеры и локальным состоянием экземпляра.
 **/

export type LightMode = 'day' | 'evening' | 'night';

export const MODE_BRIGHTNESS: Record<LightMode, number> = {
  day: 100,
  evening: 40,
  night: 10,
};

export interface BacklightOptions {

  /** Шаг изменения яркости за один тик (по умолчанию 5%). */
  step?: number;

  /** Интервал между шагами, в мс (по умолчанию 50 мс). */
  intervalMs?: number;

  /** Вызывается при каждом изменении яркости. */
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

  const {
    step = 5,
    intervalMs = 50,
    onBrightnessChange,
  } = options;

  let currentMode: LightMode = 'day';
  let currentBrightness = MODE_BRIGHTNESS.day;
  let timerId: ReturnType<typeof setInterval> | undefined;

  function stop() {

    if (timerId !== undefined) {

      clearInterval(timerId);
      timerId = undefined;

    }

  }

  function setMode(mode: LightMode) {

    currentMode = mode;
    stop();

    const target = MODE_BRIGHTNESS[mode];

    if (currentBrightness === target)
      return;

    timerId = setInterval(() => {

      const delta = target - currentBrightness;

      if (Math.abs(delta) <= step) {

        currentBrightness = target;
        stop();

      }
      else {

        currentBrightness += Math.sign(delta) * step;

      }

      onBrightnessChange?.(currentBrightness);

    }, intervalMs);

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
