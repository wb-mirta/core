import { resolve } from 'node:path';
import { deepMerge } from '@mirta/basics/object';

import { readConfigAsync } from '#config';
import { DEFAULT_CONFIG_FILE, TARGET_WB30 } from '#constants';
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

  /** Явный путь к файлу конфигурации фреймворка внутри репозитория. */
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

  let userConfig: MirtaConfig | undefined;

  if (configPath !== undefined) {

    if (!configPath.trim())
      throw SourceError.get('file.notFound', configPath);

    // Явный --config <path>: приоритет cwd -> rootDir, без подмешивания mirta.config.json
    userConfig = await readConfigAsync(cwd, configPath, rootDir)
      ?? (isMonorepoPackage ? await readConfigAsync(rootDir, configPath) : undefined);

    if (!userConfig)
      throw SourceError.get('file.notFound', configPath);

  }
  else {

    // Стандартный mirta.config.json: каскадный мерж rootDir <- cwd
    const [rootConfig, localConfig] = await Promise.all([
      isMonorepoPackage ? readConfigAsync(rootDir, DEFAULT_CONFIG_FILE) : undefined,
      readConfigAsync(cwd, DEFAULT_CONFIG_FILE, rootDir),
    ]);

    userConfig = rootConfig && localConfig
      ? deepMerge(rootConfig, localConfig)
      : (localConfig ?? rootConfig);

  }

  const config = deepMerge(structuredClone(defaultConfig), userConfig);
  const defaultProfile = config.deploy?.profiles?.default;

  if (
    config.build?.target === TARGET_WB30
    && defaultProfile
    && !userConfig?.deploy?.profiles?.default?.mappings
  ) {

    defaultProfile.mappings = [TARGET_WB30];

  }

  return {
    config,
    userConfig,
  };

}
