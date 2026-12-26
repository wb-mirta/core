declare namespace WbRules {
  /**
   * Коллбэк завершения отправки уведомления (`null` при успехе или объект ошибки).
   * @param error Объект `Error` при сбое отправки или `null` при успешной передаче.
   *
   * @since 0.5.5
   **/
  type NotifyCallback = (error: Error | null) => void;

  /**
   * Параметры HTTP-запроса для {@link Notify.sendWebhook}.
   * @since 0.5.5
   **/
  interface WebhookOptions {
    /** Полный URL целевого ресурса. */
    url: string;
    /** HTTP-метод (по умолчанию `POST`). */
    method?: string;
    /** Тело запроса (объекты автоматически сериализуются в JSON). */
    body?: string | object;
    /** Заголовок `Content-Type` (определяется автоматически по содержимому `body`, если не указан). */
    contentType?: string;
    /** Словарь дополнительных HTTP-заголовков. */
    headers?: Record<string, string>;
  }

  /**
   * Дополнительные параметры сообщения Telegram для {@link Notify.sendTelegramMessage}.
   * @since 0.5.5
   **/
  interface TelegramMessageOptions {
    /** Режим разбора разметки (`parse_mode`), например `"MarkdownV2"` или `"HTML"`. */
    parseMode?: string;
    /** Отключить предпросмотр ссылок в сообщении (`disable_web_page_preview`). */
    disableWebPagePreview?: boolean;
    /** Отправить сообщение без звукового уведомления (`disable_notification`). */
    disableNotification?: boolean;
  }

  /** Сервис отправки произвольных уведомлений по внешним каналам связи. */
  interface Notify {
    /**
     * Отправляет электронное письмо указанному адресату.
     *
     * @param to Адрес электронной почты получателя.
     * @param subject Тема письма.
     * @param text Текст письма.
     * @param callback
     *
     **/
    sendEmail(to: string, subject: string, text: string, callback?: NotifyCallback): void;

    /**
     * Отправляет SMS на указанный номер через ModemManager или gammu.
     *
     * @param to Номер телефона получателя.
     * @param text Текст сообщения.
     * @param command Пользовательская команда отправки.
     * @param callback
     **/
    sendSMS(to: string, text: string, command?: string, callback?: NotifyCallback): void;

    /**
     * Отправляет SMS на указанный номер через `ModemManager` или `gammu`.
     *
     * @param to Номер телефона получателя.
     * @param text Текст сообщения.
     * @param callback Коллбэк завершения отправки.
     **/
    sendSMS(to: string, text: string, callback: NotifyCallback): void;

    /**
     * Отправляет произвольный HTTP-запрос с помощью `curl`.
     *
     * @param options Параметры HTTP-запроса.
     * @param callback Коллбэк завершения отправки.
     *
     * @since 0.5.5
     **/
    sendWebhook(options: WebhookOptions, callback?: NotifyCallback): void;

    /**
     * Отправляет сообщение в указанный чат или канал Telegram.
     *
     * @param token Токен бота Telegram.
     * @param chatId Идентификатор чата или `@username` канала.
     * @param text Текст сообщения.
     * @param options Дополнительные параметры форматирования и доставки.
     * @param callback Коллбэк завершения отправки.
     *
     * @since 0.3.2
     **/
    sendTelegramMessage(
      token: string,
      chatId: string,
      text: string,
      options?: TelegramMessageOptions,
      callback?: NotifyCallback
    ): void;

    /**
     * Отправляет сообщение в указанный чат или канал Telegram.
     *
     * @param token Токен бота Telegram.
     * @param chatId Идентификатор чата или `@username` канала.
     * @param text Текст сообщения.
     * @param callback Коллбэк завершения отправки.
     *
     * @since 0.5.5
     **/
    sendTelegramMessage(
      token: string,
      chatId: string,
      text: string,
      callback?: NotifyCallback
    ): void;

    /**
     * Приводит имя HTTP-метода к верхнему регистру и проверяет его корректность.
     * @param method Исходное имя HTTP-метода.
     *
     * @since 0.5.5
     **/
    normalizeWebhookMethod(method?: string): string;
  }
}
