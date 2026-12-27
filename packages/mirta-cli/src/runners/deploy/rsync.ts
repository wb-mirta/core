import {
  DEFAULT_SSH_PORT,
  isExistsAsync,
  resolveSubpath,
  type DeployMapping
} from '@mirta/config';

import { SSH_AUTH_SOCK } from '#auth/constants';
import type { MirtaConnection } from '#connection/types';
import { t } from '#i18n';
import { logger } from '#utils/logger';
import { runCommandAsync, STDIO_INTERACTIVE } from '#utils/shell';

/**
 * Параметры для выполнения команды rsync.
 *
 * @since 0.4.0
 *
 **/
export interface RunRsyncOptions {

  /**
   * Подключение к целевому серверу.
   *
   **/
  connection: MirtaConnection;

  /**
   * Правило копирования: исходный и целевой пути, фильтры.
   *
   **/
  mapping: DeployMapping;

  /**
   * Целевая группа на контроллере, для установки прав доступа.
   *
   **/
  toGroup?: string;

  /**
   * Рабочая директория (обычно корень проекта).
   *
   **/
  cwd: string;

  /**
   * Режим симуляции — команда не применяется, только показываются изменения.
   *
   **/
  isDryRun?: boolean;

}

/**
 * Асинхронно выполняет синхронизацию файлов с контроллером через `rsync` по SSH.
 *
 * Если исходный путь не существует — операция пропускается без ошибки.
 * Поддерживает фильтрацию, очистку, защиту файлов и изменение группы.
 * На Windows команда выполняется внутри WSL2.
 *
 * @param options - Параметры синхронизации.
 *
 * @since 0.4.0
 *
 **/
export async function runRsyncAsync(options: RunRsyncOptions): Promise<void> {

  const {
    connection,
    mapping,
    toGroup,
    cwd,
    isDryRun,
  } = options;

  const fromDirectory = resolveSubpath(cwd, mapping.from);

  if (!await isExistsAsync(fromDirectory)) {

    logger.step(t('deploy.sourceNotExists', {
      source: fromDirectory,
    }));

    // Файлы могут отсутствовать, это допустимо.

    return;

  }

  const args: string[] = [];

  const sshParts: string[] = [];

  if (connection.port && connection.port !== DEFAULT_SSH_PORT)
    sshParts.push(`-p ${connection.port}`);

  if (sshParts.length > 0)
    args.push('-e', `'ssh ${sshParts.join(' ')}'`);

  // Флаги rsync:
  // -r: рекурсивно
  // -t: сохранять время файлов
  // -z: сжатие
  // -g: сохранять группу
  // -O: не обновлять время на директориях

  args.push(
    '-rtzgO'
  );

  if (isDryRun)
    args.push('--dry-run', '--itemize-changes');

  if (mapping.cleanup)
    args.push('--delete');

  mapping.exclude?.forEach((pattern) => {

    args.push('--exclude', pattern);

  });

  mapping.protect?.forEach((pattern) => {

    args.push('--filter', `P ${pattern}`);

  });

  if (toGroup)
    args.push('--groupmap', `*:${toGroup}`);

  const to = `${connection.username}@${connection.hostname}:${mapping.to}`;

  args.push(
    mapping.from,
    to
  );

  logger.step(t('deploy.transmitting', {
    from: mapping.from,
    to: mapping.to,
  }));

  await runCommandAsync.inUnixShell(connection.wsl)('rsync', [...args], {
    env: {
      SSH_AUTH_SOCK,
    },
    cwd,
    stdio: STDIO_INTERACTIVE,
    shell: false,
  });

}
