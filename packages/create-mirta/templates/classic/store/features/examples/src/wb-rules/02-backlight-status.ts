/**
 * @overview Пример доступа к общему состоянию подсветки через @mirta/store
 * из независимого файла сценариев wb-rules.
 **/

import { useBacklightStore } from '#wbm/backlight-store';

const store = useBacklightStore();

log(
  'Backlight store — mode: {}, brightness: {}%, target: {}%',
  store.mode,
  store.brightness,
  store.targetBrightness
);
