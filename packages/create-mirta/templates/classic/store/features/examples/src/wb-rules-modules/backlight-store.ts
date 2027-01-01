/**
 * @overview Общее хранилище профилей яркости и параметров диммирования (@mirta/store).
 **/

import { defineStore } from '@mirta/store';

/** Доступные режимы работы подсветки. */
export type LightMode = 'day' | 'evening' | 'night';

export const useBacklightStore = defineStore('backlight', {

  state: () => ({
    levels: {
      day: 100,
      evening: 40,
      night: 10,
    },
    step: 5,
    intervalMs: 50,
  }),

  actions: {

    setLevel(mode: LightMode, brightness: number) {

      if (!isFinite(brightness))
        return;

      this.levels[mode] = Math.min(100, Math.max(0, brightness));

    },

    setTransition(step: number, intervalMs: number) {

      if (!isFinite(step) || step <= 0)
        return;

      if (!isFinite(intervalMs) || intervalMs < 0)
        return;

      this.step = step;
      this.intervalMs = intervalMs;

    },

  },

});
