import { TARGET_WB20, TARGET_WB30 } from '#constants';

/**
 * Исходный путь для синхронизации (относительно корня проекта).
 * Отличается от обычной строки для типобезопасности.
 *
 * @since 0.5.5
 *
 **/
export type DeployFrom = Branded<string, 'DeployFrom'>;

/**
 * Целевой путь на контроллере (абсолютный).
 * Отличается от обычной строки для типобезопасности.
 *
 * @since 0.5.5
 *
 **/
export type DeployTo = Branded<string, 'DeployTo'>;

/**
 * Правило синхронизации файлов при деплое.
 * Определяет, что и куда копируется, и с какими опциями.
 *
 * @since 0.5.5
 *
 **/
export interface DeployMapping {

  /**
   * Включено ли правило. По умолчанию — `true`.
   *
   **/
  enabled?: boolean;

  /**
   * Исходный путь (относительно cwd).
   *
   **/
  from: DeployFrom;

  /**
   * Целевой путь на контроллере (абсолютный).
   *
   **/
  to: DeployTo;

  /**
   * Целевая группа для установки прав доступа к файлам.
   *
   **/
  toGroup?: string;

  /**
   * Удалять ли лишние файлы на контроллере (аналог `--delete` в `rsync`).
   *
   **/
  cleanup?: boolean;

  /**
   * Список шаблонов путей, которые НЕ должны удаляться при `cleanup: true`.
   * Передаётся как `--filter 'P pattern'`.
   *
   **/
  protect?: string[];

  /**
   * Список шаблонов для исключения из синхронизации.
   * Передаётся как `--exclude`.
   *
   **/
  exclude?: string[];
}

/**
 * Профиль деплоя — набор настроек для конкретной среды (например, 'home', 'work').
 */
export interface DeployProfile {

  /**
   * Имя подключения (из `connections`) или строка подключения.
   *
   **/
  connection?: string;

  /**
   * Список имён маппингов (из `deploy.mappings`), которые нужно применить.
   *
   **/
  mappings?: string[];

  /**
   * Группа по умолчанию для файлов, если не указана в маппинге.
   *
   **/
  toGroup?: string;

}

/**
 * Конфигурация деплоя.
 *
 * @since 0.5.5
 *
 **/
export interface DeployConfig {

  /**
   * Коллекция переиспользуемых маппингов.
   * Ключ — имя маппинга, значение — массив правил.
   *
   **/
  mappings?: Record<string, DeployMapping[]>;

  /**
   * Профили деплоя — предустановленные конфигурации для разных окружений.
   *
   **/
  profiles?: Record<string, DeployProfile | undefined>;

}

/**
 * Конфигурация проекта (шаблоны, ресурсы и т.д.).
 *
 * @since 0.5.5
 *
 **/
export interface ProjectConfig {

  /**
   * Список путей к директориям с шаблонами.
   *
   * Используется при создании новых проектов.
   *
   **/
  templates?: string[];

}

/**
 * Целевая версия `wb-rules`.
 *
 * - `'wb20'` — версия 2.0 (движок Duktape, стандарт ES5).
 * - `'wb30'` — версия 3.0 (движок QuickJS, современные стандарты ES).
 *
 * @since 0.5.5
 *
 **/
export type BuildTarget = typeof TARGET_WB20 | typeof TARGET_WB30;

/**
 * Конфигурация сборки проекта.
 *
 * Задаёт целевой уровень `wb-rules`, от которого зависят
 * параметры транспиляции и директория выходных артефактов.
 *
 * @since 0.5.5
 *
 **/
export interface BuildConfig {

  /**
   * Целевой уровень `wb-rules`.
   *
   * Влияет на пайплайн сборки и директорию вывода (`dist/es5` или `dist/wb30`).
   * По умолчанию — `'wb20'`.
   *
   **/
  target?: BuildTarget;

}

/**
 * Основной объект конфигурации Mirta CLI.
 *
 * Корневой тип для `mirta.config.json`.
 *
 * @since 0.5.5
 *
 **/
export interface MirtaConfig {

  /**
   * Именованные подключения к контроллерам.
   * Ключ — имя, значение — строка или объект подключения.
   *
   **/
  connections?: Record<string, string | Record<string, unknown>>;

  /** Настройки сборки: целевой уровень wb-rules. */
  build?: BuildConfig;

  /** Настройки деплоя: маппинги, профили. */
  deploy?: DeployConfig;

  /** Настройки проекта: шаблоны и т.д. */
  project?: ProjectConfig;

}
