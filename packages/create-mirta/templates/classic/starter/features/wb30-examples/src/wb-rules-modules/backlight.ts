/**
 * @overview Модуль управления 3-режимной подсветкой с плавным диммированием
 * через async/await и локальным состоянием экземпляра.
 **/

export type LightMode = 'day' | 'evening' | 'night';

export const MODE_BRIGHTNESS: Record<LightMode, number> = {
  day: 100,
  evening: 40,
  night: 10,
};

export interface BacklightOptions {

  /** Шаг изменения яркости за один цикл (по умолчанию 5%). */
  step?: number;

  /** Пауза между шагами, в мс (по умолчанию 50 мс). */
  intervalMs?: number;

  /** Вызывается при каждом изменении яркости. */
  onBrightnessChange?: (brightness: number) => void;

}

export interface Backlight {

  /** Текущий режим подсветки. */
  readonly mode: LightMode;

  /** Текущая яркость (0..100). */
  readonly brightness: number;

  /** Асинхронно и плавно переводит подсветку в заданный режим. */
  setModeAsync(mode: LightMode): Promise<void>;

  /** Асинхронно и плавно переводит подсветку в следующий режим по кругу. */
  nextModeAsync(): Promise<void>;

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
  let transitionId = 0;

  async function setModeAsync(mode: LightMode) {

    currentMode = mode;

    const current = ++transitionId;
    const target = MODE_BRIGHTNESS[mode];

    while (currentBrightness !== target && current === transitionId) {

      await sleep(intervalMs);

      if (current !== transitionId)
        return;

      const delta = target - currentBrightness;

      currentBrightness = Math.abs(delta) <= step
        ? target
        : currentBrightness + Math.sign(delta) * step;

      onBrightnessChange?.(currentBrightness);

    }

  }

  return {

    get mode() {

      return currentMode;

    },

    get brightness() {

      return currentBrightness;

    },

    setModeAsync,

    async nextModeAsync() {

      const nextIndex = (MODES.indexOf(currentMode) + 1) % MODES.length;
      await setModeAsync(MODES[nextIndex]);

    },

  };

}
