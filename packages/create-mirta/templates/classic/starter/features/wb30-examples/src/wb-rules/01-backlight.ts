/**
 * @overview Демонстрационный сценарий 3-режимной подсветки (День / Вечер / Ночь)
 * с плавным асинхронным изменением яркости (wb-rules 3.0).
 **/

import { useBacklight } from '#wbm/backlight';

const device = defineVirtualDevice('mirta_backlight', {
  title: {
    en: 'Backlight Demo',
    ru: 'Демо-подсветка',
  },
  controls: {
    next: {
      type: 'pushbutton',
      title: { en: 'Next Mode', ru: 'Сменить режим' },
      order: 1,
    },
    mode: {
      type: 'text',
      title: { en: 'Mode', ru: 'Режим' },
      value: 'day',
      readonly: true,
      order: 2,
    },
    brightness: {
      type: 'range',
      title: { en: 'Brightness', ru: 'Яркость' },
      min: 0,
      max: 100,
      value: 100,
      readonly: true,
      order: 3,
    },
  },
});

const backlight = useBacklight({
  onBrightnessChange: (brightness) => {

    device.setCellValue('brightness', brightness);

  },
});

defineRule('backlight_next_mode', {
  whenChanged: device.getCellId('next'),
  then: async () => {

    const switchTask = backlight.nextModeAsync();
    device.setCellValue('mode', backlight.mode);

    log('Backlight switching to: {}', backlight.mode);

    await switchTask;

    log('Backlight target brightness reached: {}%', backlight.brightness);

  },
});
