/**
 * @overview Общее реактивное хранилище состояния 3-режимной подсветки (@mirta/store).
 **/

import { defineStore } from '@mirta/store';

export type LightMode = 'day' | 'evening' | 'night';

export const MODE_BRIGHTNESS: Record<LightMode, number> = {
  day: 100,
  evening: 40,
  night: 10,
};

export const useBacklightStore = defineStore('backlight', {

  state: () => ({
    mode: 'day' as LightMode,
    brightness: MODE_BRIGHTNESS.day,
  }),

  getters: {
    targetBrightness: state => MODE_BRIGHTNESS[state.mode],
  },

  actions: {

    setMode(mode: LightMode) {

      this.mode = mode;

    },

    setBrightness(value: number) {

      this.brightness = value;

    },

  },

});
