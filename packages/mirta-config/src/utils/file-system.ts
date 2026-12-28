import { access } from 'node:fs/promises';
import { isAbsolute, resolve, sep, relative } from 'node:path';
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
 * @param baseDir - Базовая директория, относительно которой разрешается `targetPath`.
 * @param targetPath - Целевой путь (может быть относительным или абсолютным).
 * @param rootDir - Корневая директория, ограничивающая допустимую область путей. По умолчанию равна `baseDir`.
 * @returns Относительный путь от `baseDir` в формате POSIX.
 * @throws {SourceError} Если результирующий путь находится за пределами `rootDir` (`path.outsideRoot`).
 *
 * @since 0.5.5
 **/
export function resolveSubpath(
  baseDir: string,
  targetPath: string,
  rootDir = baseDir
) {

  const normalizedTarget = toPosix(targetPath);

  const resolvedBase = resolve(baseDir);
  const resolvedRoot = resolve(rootDir);
  const resolvedTarget = resolve(resolvedBase, normalizedTarget);

  const relativeFromRoot = relative(resolvedRoot, resolvedTarget);

  if (
    isAbsolute(relativeFromRoot)
    || relativeFromRoot === '..'
    || relativeFromRoot.startsWith(`..${sep}`)
  ) {

    throw SourceError.get('path.outsideRoot', targetPath);

  }

  return toPosix(relative(resolvedBase, resolvedTarget));

}
