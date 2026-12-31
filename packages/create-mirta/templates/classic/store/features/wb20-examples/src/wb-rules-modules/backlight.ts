/**
 * @overview Модуль управления 3-режимной подсветкой с плавным диммированием
 * через интервальные таймеры и общим состоянием в @mirta/store.
 **/

import { useBacklightStore, type LightMode } from '#wbm/backlight-store';

export type { LightMode } from '#wbm/backlight-store';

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

  const store = useBacklightStore();
  let timerId: ReturnType<typeof setInterval> | undefined;

  function stop() {

    if (timerId !== undefined) {

      clearInterval(timerId);
      timerId = undefined;

    }

  }

  function setMode(mode: LightMode) {

    store.setMode(mode);
    stop();

    const target = store.targetBrightness;

    if (store.brightness === target)
      return;

    timerId = setInterval(() => {

      const delta = target - store.brightness;

      if (Math.abs(delta) <= step) {

        store.setBrightness(target);
        stop();

      }
      else {

        store.setBrightness(store.brightness + Math.sign(delta) * step);

      }

      onBrightnessChange?.(store.brightness);

    }, intervalMs);

  }

  return {

    get mode() {

      return store.mode;

    },

    get brightness() {

      return store.brightness;

    },

    setMode,

    nextMode() {

      const nextIndex = (MODES.indexOf(store.mode) + 1) % MODES.length;
      setMode(MODES[nextIndex]);

    },

  };

}
