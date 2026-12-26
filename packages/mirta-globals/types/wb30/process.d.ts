/// <reference path="../core/process.d.ts" />

/**
 * Результат выполнения внешнего процесса.
 * @since 0.5.5
 *
 **/
interface SpawnResult {
  /**
   * Код возврата процесса (`0` при успешном завершении).
   *
   * @remarks
   * Ненулевой код возврата не отклоняет промис — он завершается успешно
   * с соответствующим значением `exitCode`.
   *
   **/
  exitCode: number;
  /** Перехваченный stdout процесса (если включён {@link SpawnOptions.captureOutput}). */
  capturedOutput: string | null;
  /** Перехваченный stderr процесса (если включён {@link SpawnOptions.captureErrorOutput}). */
  capturedErrorOutput?: string;
}

/**
 * Запускает внешний исполняемый файл без вызова командной оболочки.
 * @param cmd Имя или путь к исполняемому файлу.
 * @param args Список аргументов командной строки.
 * @param options Настройки захвата вывода или функция завершения {@link WbRules.ExitCallback}.
 *
 **/
declare function spawn(
  cmd: string,
  args: string[],
  options?: WbRules.SpawnOptions | WbRules.ExitCallback
): Promise<SpawnResult>;

/**
 * Выполняет команду в системной оболочке (/bin/sh -c).
 *
 * @param command Командная строка для выполнения.
 * @param options Настройки захвата вывода или функция завершения {@link WbRules.ExitCallback}.
 */
declare function runShellCommand(
  command: string,
  options?: WbRules.SpawnOptions | WbRules.ExitCallback
): Promise<SpawnResult>;
