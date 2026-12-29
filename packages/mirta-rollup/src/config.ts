import { defineRuntimeConfig } from '#configs/runtime';

/**
 * Конфигурация Rollup по умолчанию, предназначенная
 * для сборки под контроллер Wiren Board.
 *
 * @param args Объект с аргументами командной строки Rollup.
 *             Доступные ключи:
 *             - `--config-mirta <path>` — путь к файлу конфигурации `mirta.config.json`.
 *
 * @returns Результат выполнения функции `defineRuntimeConfig`
 *
 * @since 0.4.0
 **/
export default function resolveConfig(args: Record<string, unknown>) {

  // Пропуск проверки секции экспорта.
  const configPath = typeof args['config-mirta'] === 'string'
    ? args['config-mirta']
    : undefined;

  return defineRuntimeConfig({
    configPath,
  });

}
