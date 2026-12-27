import { access } from 'node:fs/promises';
import { resolve, sep, relative } from 'node:path';
import { toPosix } from '@mirta/package';
import { SourceError } from '#errors/source-error';

/**
 * Асинхронно проверяет, существует ли файл или директория по указанному пути.
 *
 * Использует `fs.access`, чтобы обойти ограничения `fs.existsSync` в асинхронной среде.
 *
 * @param path - Путь к файлу или директории.
 * @returns `true`, если путь существует и доступен, иначе `false`.
 *
 * @since 0.5.5
 *
 **/
export async function isExistsAsync(path: string): Promise<boolean> {

  try {

    await access(path);

    return true;

  }
  catch (e: unknown) {

    if (e && typeof e === 'object' && 'code' in e && e.code === 'ENOENT')
      return false;

    throw e;

  }

}

/**
 * Разрешает относительный путь внутри заданной корневой директории.
 *
 * Проверяет, что итоговый путь не выходит за пределы `rootDir` (защита от `../../../` атак).
 * Возвращает путь в POSIX-формате (с `/`), независимо от ОС.
 *
 * @param rootDir - Корневая директория, внутри которой должно происходить разрешение.
 * @param targetPath - Целевой путь (может быть относительным или абсолютным).
 * @returns Относительный путь от `rootDir` в формате POSIX.
 * @throws {SourceError} Если результирующий путь находится вне `rootDir`.
 *
 * @since 0.5.5
 *
 **/
export function resolveSubpath(rootDir: string, targetPath: string) {

  const resolvedRoot = resolve(rootDir);
  const resolvedTarget = resolve(resolvedRoot, targetPath);

  const relativePath = relative(resolvedRoot, resolvedTarget);

  if (relativePath.startsWith('..') || relativePath.includes(`${sep}..`))
    throw SourceError.get('path.outsideRoot', targetPath);

  return toPosix(relativePath);

}
