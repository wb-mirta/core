import { useEvent, type EventRaiser } from 'mirta';
import type { MqttMessageEventHandler, SimulatorInstance, RunPayload } from './types';
import { setValueSilent } from './dev';

interface RunOptions {

  /** Запускает правила даже если значение не изменилось. */
  force?: boolean;

  /** @internal Пропускает запись значения через `setValueSilent` (используется при вызове из `dev`). */
  skipValueUpdate?: boolean;

}

export interface DefineRuleSimulator extends SimulatorInstance {

  /** Отправляет одно или несколько сообщений. */
  run(payload: RunPayload | RunPayload[], options?: RunOptions): void;

}

function createInstance(): DefineRuleSimulator {

  let mqttEvent: EventRaiser<MqttMessageEventHandler>;

  function reset() {

    mqttEvent = useEvent<MqttMessageEventHandler>();

    global.defineRule = (variantA: WbRules.RuleOptions | string, variantB?: WbRules.RuleOptions) => {

      const rule = typeof variantA !== 'string'
        ? variantA
        : variantB;

      if (!rule)
        return 0 as WbRules.RuleHandle;

      mqttEvent.on(({ topic, value }) => {

        if (rule.whenChanged === topic)
          rule.then(value);

      });

      return 0 as WbRules.RuleHandle;

    };

  }

  /** Отправляет одно или несколько сообщений */
  function run(payload: RunPayload | RunPayload[], options: RunOptions = {}): void {

    const { force = false, skipValueUpdate = false } = options;

    payload = Array.isArray(payload) ? payload : [payload];

    payload.forEach((item) => {

      if (dev[item.topic] === item.value && !force) {

        // Значение не изменилось, симуляторы не запускаем.
        return;

      }

      // Обновляем внутреннее состояние при прямых вызовах run (включая force: true),
      // но пропускаем запись, если вызов пришёл из dev, где state уже зафиксирован.
      //
      if (!skipValueUpdate)
        setValueSilent(item.topic, item.value);

      mqttEvent.raise({
        topic: item.topic,
        value: item.value,
        qos: item.qos ?? 0,
        retained: item.retained ?? false,
      });

    });

  }

  reset();

  return {
    reset,
    run,
  };

}

// let instance: DefineRuleSimulator | undefined

/** Имитатор конструкции defineRule. */
export function useDefineRule() {

  return /* instance ??= */ createInstance();

}
