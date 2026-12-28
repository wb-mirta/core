import { resolve } from 'node:path';
import { deepMerge } from '@mirta/basics/object';

import { readConfigAsync } from '#config';
import { DEFAULT_CONFIG_FILE } from '#constants';
import type { MirtaConfig } from '#types';
import { SourceError } from '#errors/source-error';

import defaultConfig from './default';
import { resolveMonorepoContextAsync } from '@mirta/workspace';

/**
 * Опции разрешения конфигурации.
 * @since 0.5.5
 **/
export interface ResolveConfigOptions {

  /** Корневая директория монорепозитория (если уже определена вызывающей стороной). */
  rootDir?: string;

  /** Явный путь к конфигурационному файлу. */
  configPath?: string;

}

/**
 * Результат разрешения конфигурации.
 * @since 0.5.5
 *
 **/
export interface ResolvedConfig {

  /**
   * Итоговая конфигурация после слияния конфигурации
   * по умолчанию и пользовательской.
   **/
  config: MirtaConfig;

  /**
   * Объединённая пользовательская конфигурация (корневая и локальная).
   * Может быть `undefined`, если ни один конфигурационный файл не найден.
   **/
  userConfig?: MirtaConfig;

}

/**
 * Асинхронно разрешает итоговую конфигурацию для проекта с учётом монорепозитория.
 *
 * @param cwd - Рабочая директория целевого проекта или пакета.
 * @param options - Дополнительные параметры разрешения (`rootDir`, `configPath`).
 * @returns Объект `ResolvedConfig` с итоговой и пользовательской конфигурацией.
 * @throws {SourceError} Если файл не найден при явном указании `options.configPath`.
 *
 * @since 0.5.5
 *
 **/
export async function resolveConfigAsync(
  cwd: string,
  options: ResolveConfigOptions = {}
): Promise<ResolvedConfig> {

  const {
    configPath,
    rootDir = (await resolveMonorepoContextAsync(cwd)).rootDir,
  } = options;

  const isMonorepoPackage = resolve(rootDir) !== resolve(cwd);

  const [rootConfig, cwdLocalConfig] = await Promise.all([
    isMonorepoPackage
      ? readConfigAsync(rootDir, DEFAULT_CONFIG_FILE)
      : undefined,
    readConfigAsync(cwd, configPath ?? DEFAULT_CONFIG_FILE),
  ]);

  let localConfig = cwdLocalConfig;

  if (!localConfig && configPath && isMonorepoPackage)
    localConfig = await readConfigAsync(rootDir, configPath);

  if (!localConfig && configPath)
    throw SourceError.get('file.notFound', configPath);

  // Сливаем слои: defaultConfig <- rootConfig <- localConfig

  const userConfig = rootConfig && localConfig
    ? deepMerge(rootConfig, localConfig)
    : (localConfig ?? rootConfig);

  return {
    config: deepMerge(defaultConfig, userConfig),
    userConfig,
  };

}
