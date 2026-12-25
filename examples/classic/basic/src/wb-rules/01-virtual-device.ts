// Виртуальное устройство
//
// Адаптированная версия примера
// https://wiki.wirenboard.com/wiki/index.php?title=Rule_Examples

const deviceName = 'my-virtual-device';

// Создаем виртуальный девайс для отображения в веб-интерфейсе.
const device = defineVirtualDevice(deviceName, {
  title: {
    'en': 'My Virtual Device',
    'ru': 'Мое виртуальное устройство',
  },
  cells: {
    value: {
      title: { 'en': 'Value', 'ru': 'Значение' },
      type: 'range',
      value: 1,
      min: 1,
      max: 3,
    },
    state: {
      title: { 'en': 'State', 'ru': 'Состояние' },
      type: 'value',
      value: 1,
      enum: {
        1: { 'en': 'Normal', 'ru': 'В норме' },
        2: { 'en': 'Warning', 'ru': 'Внимание' },
        3: { 'en': 'Crash', 'ru': 'Авария' },
      },
    },
  },
});

// Вариант установки значения через API устройства.
device.getControl('state')?.setValue(1);

defineRule({
  whenChanged: deviceName + '/value',
  then: function (newValue) {

    // Вариант установки значения через глобальный объект dev.
    dev[`${deviceName}/state`] = newValue;

  },
});
