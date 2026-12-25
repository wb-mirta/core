/// <reference path="../core/wb-rules.d.ts" />

declare namespace WbRules {

  /**
   * Описание правила с поддержкой асинхронности в `then`.
   *
   * @since 0.5.5
   *
   **/
  interface AsyncRuleOptions extends Omit<RuleOptions, 'then'> {

    /**
     * Асинхронная функция, которая вызывается при срабатывании правила.
     *
     * @param newValue Новое значение
     * @param deviceId Устройство, сгенерировавшее событие
     * @param controlId Поле, по которому произошло событие
     *
     **/
    then(
      newValue: MqttValue,
      deviceId?: string,
      controlId?: string
    ): Promise<void>;
  }

}

/**
 * Регистрирует именованное правило обработки событий.
 * @param name Уникальное наименование правила.
 * @param options Конфигурация условий и обработчика правила с поддержкой асинхронности.
 *
 * @since 0.5.5
 *
 **/
declare function defineRule(
  name: string,
  options: WbRules.AsyncRuleOptions
): WbRules.RuleHandle;

/**
 * Регистрирует анонимное правило обработки событий.
 * @param options Конфигурация условий и обработчика правила с поддержкой асинхронности.
 *
 * @since 0.5.5
 *
 **/
declare function defineRule(
  options: WbRules.AsyncRuleOptions
): WbRules.RuleHandle;

/**
 * Функция ожидания очередного изменения значения контрола.
 * @since 0.5.5
 *
 **/
declare function changed<
  TControl extends Extract<keyof WbControls, string>
>(
  control: TControl,
  timeoutMs?: number
): Promise<WbRules.ControlValueOfType<WbControls[TControl]>>;

declare function changed<
  TValue extends WbRules.MqttValue = WbRules.MqttValue
>(
  control: string,
  timeoutMs?: number
): Promise<TValue>;

/**
 * Асинхронное ожидание.
 * @param durationMs Длительность задержки, в миллисекундах.
 *
 * @since 0.5.5
 *
 **/
declare function sleep(durationMs: number): Promise<void>;

/**
 * Ожидает очередное входящее сообщение по указанному MQTT-топику.
 *
 * @param topic Шаблон или путь MQTT-топика для прослушивания.
 * @param timeoutMs Максимальное время ожидания в миллисекундах.

 * @since 0.5.5
 **/
declare function nextMqtt(
  topic: string,
  timeoutMs?: number
): Promise<WbRules.MqttMessage>;
