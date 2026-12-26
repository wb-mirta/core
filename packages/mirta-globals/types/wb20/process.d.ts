/// <reference path="../core/process.d.ts" />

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
): void;

/**
 * Выполняет команду в системной оболочке (/bin/sh -c).
 *
 * @param command Командная строка для выполнения.
 * @param options Настройки захвата вывода или функция завершения {@link WbRules.ExitCallback}.
 */
declare function runShellCommand(
  command: string,
  options?: WbRules.SpawnOptions | WbRules.ExitCallback
): void;
