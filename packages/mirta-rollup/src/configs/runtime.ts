import type { ExternalOption, Plugin, RollupOptions } from 'rollup';

import fs from 'node:fs/promises';
import multi from '@rollup/plugin-multi-entry';
import resolve from '@rollup/plugin-node-resolve';
import ts from '@rollup/plugin-typescript';
import replace from '@rollup/plugin-replace';
import { babel } from '@rollup/plugin-babel';
import { resolveConfigAsync } from '@mirta/config';
import { loadEnvReplacements, type EnvLoaderOptions } from '@mirta/env-loader';
import { resolveMonorepoContextAsync } from '@mirta/workspace';

import del from '#plugins/del';
import wbRulesImports from '#plugins/wb-rules-imports';

import nodePath from 'node:path';

import {

  findPackageByChunkName,
  toVirtualModulePath

} from '#utils/monorepo';

import { getEntryPath } from '#utils/entry-path';
import { TARGET_WB30 } from '@mirta/config';

const mode = process.env.NODE_ENV ?? 'development';
const isProduction = mode === 'production';

const tsConfigFile = 'tsconfig.json';
const tsConfigBuildFile = 'tsconfig.build.json';

/**
 * Опции конфигурации сборки.
 *
 **/
export interface RuntimeConfigOptions {

  /** Корневая директория проекта. */
  cwd?: string;

  /**
   * Имя файла `tsconfig.json` для плагина TypeScript.
   *
   * Поведение по умолчанию:
   * - Если в целевом расположении существует `tsconfig.build.json` — будет использован он
   * - Иначе — `tsconfig.json`
   *
   **/
  tsconfig?: string;

  /** Внешние зависимости, исключённые из сборки. */
  external?: ExternalOption;

  /** Конфигурация загрузчика `.env`-файлов `dotenvx`, {@link EnvLoaderOptions}. */
  envLoader?: Omit<EnvLoaderOptions, 'mode' | 'cwd' | 'rootDir'>;

  /** Дополнительные плагины. */
  plugins?: Plugin[];

}

/**
 * Определяет файл tsconfig для сборки: сначала ищет `tsconfig.build.json`,
 * при его отсутствии возвращает `tsconfig.json`.
 *
 * @param cwd - Рабочая директория проекта
 * @returns Полный путь к найденному файлу конфигурации
 *
 * @since 0.4.6
 *
 **/
async function resolveTsConfigAsync(
  cwd: string,
  filePath: string,
  ignoreMissing?: boolean
): Promise<string | false | undefined> {

  const tsconfig = nodePath.resolve(cwd, filePath);

  try {

    await fs.access(tsconfig);
    return tsconfig;

  }
  catch {

    if (ignoreMissing)
      return false;

    if (nodePath.resolve(cwd) === process.cwd())
      return undefined;

    // Fallback на явный путь для изоляции
    return resolveTsConfigAsync(cwd, tsConfigFile, true);

  }

}

/**
 * Собирает Rollup-конфигурацию для сборки runtime-кода проекта с учётом монорепозитория и подстановки переменных окружения.
 *
 * @param options - Параметры: `cwd` — рабочая директория проекта; `external` — список внешних зависимостей; `envLoader` — опции загрузчика окружения; `plugins` — дополнительные Rollup-плагины
 * @returns Сконфигурированный объект RollupOptions, готовый для сборки в каталог dist/es5 или dist/wb30
 * @since 0.3.0
 **/
export async function defineRuntimeConfig(
  options: RuntimeConfigOptions = {}
): Promise<RollupOptions> {

  const {
    cwd = process.cwd(),
    external,
    envLoader: envLoaderOptions,
    plugins = [],

  } = options;

  const monorepoContext = await resolveMonorepoContextAsync(cwd);

  const { config } = await resolveConfigAsync(cwd, {
    rootDir: monorepoContext.rootDir,
  });

  const isWb30 = config.build?.target === TARGET_WB30;
  const outDir = isWb30 ? `dist/${TARGET_WB30}` : 'dist/es5';

  const tsconfig = options.tsconfig
    ? nodePath.resolve(cwd, options.tsconfig)
    : await resolveTsConfigAsync(cwd, tsConfigBuildFile);

  const defaultPlugins = [

    // Очистка директории dist перед сборкой
    del({
      targets: outDir,
    }),

    // Поддержка множественных входных файлов
    multi({
      exclude: ['src/wb-rules/*.disabled.[jt]s'],
      preserveModules: true,
    }),

    // Поиск зависимостей в node_modules
    resolve(),

    // Компиляция TypeScript
    ts({
      tsconfig,
      outDir,
      alwaysStrict: false,
    }),

    ...(!isWb30
      ? [
          // Транспиляция Babel
          babel({
            babelHelpers: 'bundled',
            extensions: ['.ts', '.js', '.mjs'],
            generatorOpts: {
              jsescOption: {
                minimal: true,
              },
            },
            presets: [
              ['@babel/preset-env', {
                exclude: [
                  '@babel/transform-typeof-symbol',
                ],
              }],
            ],
            plugins: [
              '@babel/transform-spread',
              'array-includes',
            ],
          }),
        ]
      : []),

    // Обработка импортов для wb-rules
    wbRulesImports(),

    // Подстановка переменных окружения
    replace({
      preventAssignment: true,
      values: {

        // Загрузка переменных окружения
        ...loadEnvReplacements({
          ...envLoaderOptions,
          mode,
          cwd,
          rootDir: monorepoContext.rootDir,
        }),

        'process.env.NODE_ENV': JSON.stringify(mode),

        // Признак сборки в режиме разработки
        '__DEV__': JSON.stringify(!isProduction),
        // Автоматически меняется в процессе тестирования
        '__TEST__': 'false',

      },
      delimiters: ['\\b', '\\b(?![\'"]?[\\.\\:])'],
    }),

    // Очистка виртуальных файлов после сборки
    del({
      targets: `${outDir}/_virtual`,
      hook: 'closeBundle',
    }),
  ];

  return {

    input: 'src/wb-rules/*.[jt]s',

    external,

    plugins: [
      ...defaultPlugins,
      ...plugins,
    ],

    output: {

      format: 'cjs',
      strict: false,

      dir: outDir,
      preserveModules: true,

      entryFileNames(chunk) {

        // Относительный путь от корня репозитория.
        let chunkName = chunk.name;

        // Адаптация путей при сборке в монорепозитории.
        if (monorepoContext.packages.length !== 0) {

          const { rootDir } = monorepoContext;

          // Преобразуем chunkName (относительный путь от корня монорепозитория)
          // в абсолютный путь для корректного сравнения с cwd (абсолютным путём
          // к текущему пакету).
          //
          const absolutePath = nodePath.resolve(rootDir, chunkName);

          if (absolutePath.startsWith(cwd)) {

            // Путь в текущем проекте, не требует встраивания отдельным пакетом.
            chunkName = nodePath
              .relative(cwd, absolutePath)
              .replaceAll(nodePath.sep, nodePath.posix.sep);

          }
          else {

            // Ищем пакет монорепозитория, в котором находится указанный путь.
            const pkgDefinition = findPackageByChunkName(monorepoContext, chunkName);

            if (pkgDefinition)
              chunkName = toVirtualModulePath(chunkName, pkgDefinition);

          }

        }

        return getEntryPath(chunkName);

      },
    },
  };

}
