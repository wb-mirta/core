/**
 * @overview Асинхронное управление 3-режимной подсветкой через Telegram-бота (wb-rules 3.0).
 **/

import type { MessageBuilder } from '@mirta/chatbot';
import { useTelegramBot } from '#wbm/bot-telegram';
import { useBacklight, type LightMode } from '#wbm/backlight';
import { useBacklightStore } from '#wbm/backlight-store';

const MODE_LABELS: Record<LightMode, string> = {
  day: 'День',
  evening: 'Вечер',
  night: 'Ночь',
};

const backlight = useBacklight();
const store = useBacklightStore();
const bot = useTelegramBot();

const messageBuilder = (b: MessageBuilder) => b
  .inlineKeyboard(k => k
    .row(r => r
      .text('День ({}%)'.format(store.levels.day), t => t.callback('backlight_day'))
      .text('Вечер ({}%)'.format(store.levels.evening), t => t.callback('backlight_evening'))
      .text('Ночь ({}%)'.format(store.levels.night), t => t.callback('backlight_night'))
    )
  );

const getFormattedStatus = () =>
  'Режим: {} (яркость: {}%)'.format(
    MODE_LABELS[backlight.mode],
    backlight.brightness
  );

bot.onCommand('start', (_context, reply) => {

  reply(getFormattedStatus(), messageBuilder);

});

const CALLBACKS = [
  ['backlight_day', 'day'],
  ['backlight_evening', 'evening'],
  ['backlight_night', 'night'],
] as const;

for (const [callbackId, mode] of CALLBACKS) {

  bot.onCallback(callbackId, ({ chatId }, done) => {

    done();

    void (async () => {

      await backlight.setModeAsync(mode);
      bot.sendMessage(chatId, getFormattedStatus(), messageBuilder);

    })();

  });

}
