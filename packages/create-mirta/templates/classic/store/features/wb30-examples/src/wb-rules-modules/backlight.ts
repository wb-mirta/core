/**
 * @overview Модуль управления 3-режимной подсветкой с плавным диммированием
 * через async/await и общим состоянием в @mirta/store.
 **/

import { useBacklightStore, type LightMode } from '#wbm/backlight-store';

export type { LightMode } from '#wbm/backlight-store';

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

  const store = useBacklightStore();
  let transitionId = 0;

  async function setModeAsync(mode: LightMode) {

    store.setMode(mode);

    const current = ++transitionId;
    const target = store.targetBrightness;

    while (store.brightness !== target && current === transitionId) {

      await sleep(intervalMs);

      if (current !== transitionId)
        return;

      const delta = target - store.brightness;
      const next = Math.abs(delta) <= step
        ? target
        : store.brightness + Math.sign(delta) * step;

      store.setBrightness(next);
      onBrightnessChange?.(store.brightness);

    }

  }

  return {

    get mode() {

      return store.mode;

    },

    get brightness() {

      return store.brightness;

    },

    setModeAsync,

    async nextModeAsync() {

      const nextIndex = (MODES.indexOf(store.mode) + 1) % MODES.length;
      await setModeAsync(MODES[nextIndex]);

    },

  };

}
