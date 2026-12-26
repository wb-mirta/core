import { mock } from 'vitest-mock-extended';
import { useGetDevice } from '#get-device';
import { useTrackMqtt } from '#track-mqtt';
import { setValueSilent } from '#dev';
import { SimulatorInstance } from '#types';

import MqttValue = WbRules.MqttValue;

export function createInstance(): SimulatorInstance {

  const getDevice = useGetDevice();
  const trackMqtt = useTrackMqtt();

  function reset() {

    global.defineVirtualDevice = (deviceId: string, options: Partial<WbRules.DeviceOptions>) => {

      const controlsMap
        = options.cells ?? options.controls ?? {};

      const controlKeys = Object.keys(controlsMap);

      for (const controlKey of controlKeys) {

        const value = controlsMap[controlKey].value;

        if (value !== undefined)
          setValueSilent(`${deviceId}/${controlKey}`, value);

      }

      const device = mock<WbRules.Device>({
        getId() {

          return deviceId;

        },
        getCellId(controlName) {

          return `${deviceId}/${controlName}`;

        },
        getCellValue(controlName: string) {

          return dev[`${deviceId}/${controlName}`];

        },
        setCellValue(controlName: string, value: MqttValue) {

          dev[`${deviceId}/${controlName}`] = value;

        },
        isVirtual() {

          return true;

        },
        isControlExists(controlName) {

          return controlKeys.includes(controlName);

        },
        getControl(controlName: string) {

          if (!controlKeys.includes(controlName))
            return undefined;

          return global.getControl(`${deviceId}/${controlName}`);

        },
        publish(topic: string, message: MqttValue) {

          const normalizedTopic = topic.replace(/^\/+/, '');

          trackMqtt.publish({
            topic: `/devices/${deviceId}/${normalizedTopic}`,
            value: message,
          });

        },
      });

      getDevice.defineDevice(deviceId, device);

      return device;

    };

  }

  reset();

  return {
    reset,
  };

}

let instance: SimulatorInstance | undefined;

/** Имитатор конструкции defineVirtualDevice. */
export function useDefineVirtualDevice() {

  return instance ??= createInstance();

}
