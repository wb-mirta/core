/**
 * @overview Пример доступа к общему состоянию подсветки через @mirta/store
 * из независимого файла сценариев wb-rules.
 **/

import { useBacklightStore } from '#wbm/backlight-store';

const store = useBacklightStore();

// Настраиваем вечерний профиль яркости и скорость плавного перехода
store.setLevel('evening', 50);
store.setTransition(10, 40);

log(
  'Backlight profiles — day: {}%, evening: {}%, night: {}%',
  store.levels.day,
  store.levels.evening,
  store.levels.night
);
