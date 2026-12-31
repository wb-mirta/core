/**
 * @overview Общее хранилище профилей яркости и параметров диммирования (@mirta/store).
 **/

import { defineStore } from '@mirta/store';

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

      this.levels[mode] = Math.min(100, Math.max(0, brightness));

    },

    setTransition(step: number, intervalMs: number) {

      this.step = step;
      this.intervalMs = intervalMs;

    },

  },

});
