import { mock } from 'vitest-mock-extended';
import { useGetDevice } from './get-device';
import { useGetControl } from './get-control';
import { useTrackMqtt } from './track-mqtt';
import MqttValue = WbRules.MqttValue;

export interface ZigbeeDevice {
  withLastSeen(value: string): ZigbeeDevice;
  with(controlId: string, value: WbRules.MqttValue): ZigbeeDevice;
  publishIsReady(): ZigbeeDevice;
  publish(controlId: string, value: WbRules.MqttValue): ZigbeeDevice;
}

export function defineZigbeeDevice(deviceId: string): ZigbeeDevice {

  const getDevice = useGetDevice();
  const getControl = useGetControl();
  const trackMqtt = useTrackMqtt();

  getDevice.defineDevice(deviceId, mock<WbRules.Device>({
    getId() {

      return deviceId;

    },
    getCellId(cellName) {

      return `${deviceId}/${cellName}`;

    },
    getCellValue(controlName: string) {

      return dev[`${deviceId}/${controlName}`];

    },
    setCellValue(controlName: string, value: MqttValue) {

      dev[`${deviceId}/${controlName}`] = value;

    },
    publish(topic: string, message: MqttValue) {

      const normalizedTopic = topic.replace(/^\/+/, '');

      trackMqtt.publish({
        topic: `/devices/${deviceId}/${normalizedTopic}`,
        value: message,
      });

    },
    isVirtual() {

      return true;

    },
    isControlExists(controlName) {

      return `${deviceId}/${controlName}` in dev;

    },
    getControl(controlName: string) {

      return global.getControl(`${deviceId}/${controlName}`);

    },
  }));

  return {

    withLastSeen(value: WbRules.MqttValue) {

      getControl.defineValue(deviceId, 'last_seen', value);
      return this;

    },

    with(controlId: string, value: WbRules.MqttValue) {

      getControl.defineValue(deviceId, controlId, value);
      return this;

    },

    publishIsReady() {

      trackMqtt.publish({
        topic: `zigbee2mqtt/${deviceId}`,
        value: '',
      });

      return this;

    },

    publish(controlId: string, value: WbRules.MqttValue) {

      trackMqtt.publish({
        topic: `/devices/${deviceId}/controls/${controlId}`,
        value,
      });

      return this;

    },
  };

}
