import { defineConfig } from '#config';
import {
  DEFAULT_SSH_HOSTNAME,
  DEFAULT_SSH_USERNAME,
  TARGET_WB20,
  TARGET_WB30
} from '#constants';
import type { DeployFrom, DeployTo } from '#types';

/**
 * Экспортируемая конфигурация по умолчанию (zero-config).
 * @since 0.5.5
 **/
export default defineConfig({

  /**
   * Список подключений по умолчанию.
   *
   * Содержит одно соединение `default`,
   * соответствующее контроллеру Wiren Board в Debug-режиме (подключение USB-кабелем).
   *
   **/
  connections: {
    'default': `ssh://${DEFAULT_SSH_USERNAME}@${DEFAULT_SSH_HOSTNAME}`,
  },

  build: {
    target: TARGET_WB20,
  },

  deploy: {
    /**
     * Предустановленные маппинги файлов.
     *
     * Маппинг 'wb-rules-es5' включает:
     * - Синхронизацию модулей wb-rules
     * - Синхронизацию скриптов wb-rules
     * - Защиту файла alarms.conf от удаления
     * - Очистку лишних файлов на контроллере (cleanup: true)
     *
     **/
    mappings: {
      'wb-rules-es5': [
        {
          from: 'dist/es5/wb-rules-modules/' as DeployFrom,
          to: '/mnt/data/etc/wb-rules-modules/' as DeployTo,

          cleanup: true,
        },
        {
          from: 'dist/es5/wb-rules/' as DeployFrom,
          to: '/mnt/data/etc/wb-rules/' as DeployTo,

          cleanup: true,
          protect: ['alarms.conf'],
        },
      ],
      [TARGET_WB30]: [
        {
          from: `dist/${TARGET_WB30}/wb-rules-modules/` as DeployFrom,
          to: '/mnt/data/etc/wb-rules-modules/' as DeployTo,
          cleanup: true,
        },
        {
          from: `dist/${TARGET_WB30}/wb-rules/` as DeployFrom,
          to: '/mnt/data/etc/wb-rules/' as DeployTo,
          cleanup: true,
          protect: [
            'alarms.conf',
          ],
        },
      ],
    },

    /**
     * Профили деплоя по умолчанию.
     *
     * Профиль 'default':
     * - Использует подключение 'default'
     * - Применяет маппинг 'wb-rules-es5'
     *
     **/
    profiles: {
      default: {
        connection: 'default',
        mappings: ['wb-rules-es5'],
      },
    },
  },

});
