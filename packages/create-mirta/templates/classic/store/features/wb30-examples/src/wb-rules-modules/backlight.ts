/**
 * @overview Модуль управления 3-режимной подсветкой с плавным диммированием
 * через async/await и общим состоянием в @mirta/store.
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

  /** Асинхронно и плавно переводит подсветку в заданный режим. */
  setModeAsync(mode: LightMode): Promise<void>;

  /** Асинхронно и плавно переводит подсветку в следующий режим по кругу. */
  nextModeAsync(): Promise<void>;

}

const MODES: LightMode[] = ['day', 'evening', 'night'];

export function useBacklight(options: BacklightOptions = {}): Backlight {

  const { onModeChange, onBrightnessChange } = options;
  const store = useBacklightStore();

  let currentMode: LightMode = 'day';
  let currentBrightness = store.levels.day;
  let transitionId = 0;

  async function setModeAsync(mode: LightMode) {

    currentMode = mode;
    onModeChange?.(mode);

    const current = ++transitionId;
    const target = store.levels[mode];

    while (currentBrightness !== target && current === transitionId) {

      await sleep(store.intervalMs);

      if (current !== transitionId)
        return;

      const delta = target - currentBrightness;

      currentBrightness = Math.abs(delta) <= store.step
        ? target
        : currentBrightness + Math.sign(delta) * store.step;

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
