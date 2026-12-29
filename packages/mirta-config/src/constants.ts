/**
 * Имя текущего пакета.
 * @since 0.5.5
 **/
export const THIS_PACKAGE_NAME = '@mirta/config';

/**
 * Имя файла конфигурации по умолчанию.
 * @since 0.5.5
 **/
export const DEFAULT_CONFIG_FILE = 'mirta.config.json';

/**
 * Имя пользователя по умолчанию для SSH-подключения.
 *
 * Используется, когда значение отсутствует в строке подключения.
 *
 * @since 0.5.5
 **/
export const DEFAULT_SSH_USERNAME = 'root';

/**
 * Адрес хоста по умолчанию для подключения к контроллеру.
 *
 * Используется, когда значение отсутствует в строке подключения.
 *
 * @since 0.5.5
 **/
export const DEFAULT_SSH_HOSTNAME = '192.168.42.1';

/**
 * Стандартный порт SSH.
 * @since 0.5.5
 **/
export const DEFAULT_SSH_PORT = 22;

/**
 * Целевой уровень совместимости для классического движка `wb-rules` 2.0 (Duktape / ES5).
 * @since 0.5.5
 **/
export const TARGET_WB20 = 'wb20';

/**
 * Целевой уровень совместимости для движка `wb-rules` 3.0 (QuickJS / ES2026+).
 * @since 0.5.5
 **/
export const TARGET_WB30 = 'wb30';
