import { mock } from 'vitest-mock-extended';
import { useGetDevice } from '#get-device';
import { SimulatorInstance } from '#types';
import { setValueSilent } from '#dev';

export function createInstance(): SimulatorInstance {

  const getDevice = useGetDevice();

  function reset() {

    global.defineVirtualDevice = (deviceId: string, options: WbRules.DeviceOptions) => {

      const rawControls = 'controls' in options
        ? options.controls
        : options.cells;

      const controls = Object.keys(rawControls);

      for (const controlName of controls) {

        const value = rawControls[controlName].value;

        if (value !== undefined)
          setValueSilent(`${deviceId}/${controlName}`, value);

      }

      const device = mock<WbRules.Device>({
        getId() {

          return deviceId;

        },
        getCellId(controlName) {

          return `${deviceId}/${controlName}`;

        },
        isVirtual() {

          return true;

        },
        isControlExists(controlName) {

          return controls.includes(controlName);

        },
        getControl(controlName: string) {

          if (!controls.includes(controlName))
            return undefined;

          return global.getControl(`${deviceId}/${controlName}`);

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
