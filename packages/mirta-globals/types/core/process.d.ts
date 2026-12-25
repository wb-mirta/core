declare namespace WbRules {

  /**
   * Коллбэк, вызываемый при завершении дочернего процесса.
   * @param exitCode Код возврата процесса (0 при успешном завершении).
   * @param capturedOutput Перехваченный stdout процесса (если включён {@link SpawnOptions.captureOutput}).
   * @param capturedErrorOutput Перехваченный stderr процесса (если включён {@link SpawnOptions.captureErrorOutput}).
   *
   **/
  type ExitCallback = (
    exitCode: number,
    capturedOutput?: string,
    capturedErrorOutput?: string
  ) => void;

  /** Параметры запуска внешнего процесса через {@link spawn} или {@link runShellCommand}. */
  interface SpawnOptions {

    /** Захватить stdout процесса и передать строкой в {@link exitCallback}. */
    captureOutput?: boolean;

    /** Захватить stderr процесса и передать строкой в {@link exitCallback} (иначе пишется в stderr wb-rules). */
    captureErrorOutput?: boolean;

    /** Строка, передаваемая в стандартный поток ввода (stdin) процесса. */
    input?: string;

    /** Функция, вызываемая после завершения процесса. */
    exitCallback?: ExitCallback;
  }

}
