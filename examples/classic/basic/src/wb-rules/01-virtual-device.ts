// Виртуальное устройство

const deviceName = 'smart_counter';

const device = defineVirtualDevice(deviceName, {
  title: { en: 'Smart Counter', ru: 'Умный счётчик' },
  controls: {
    step: {
      title: { en: 'Step', ru: 'Шаг увеличения' },
      type: 'range',
      value: 1,
      min: 1,
      max: 5,
      order: 1,
    },
    increment: {
      title: { en: 'Add', ru: 'Увеличить' },
      type: 'pushbutton',
      order: 2,
    },
    count: {
      title: { en: 'Count', ru: 'Счётчик' },
      type: 'value',
      value: 0,
      order: 3,
    },
    status: {
      title: { en: 'Status', ru: 'Статус' },
      type: 'value',
      value: 1,
      order: 4,
      enum: {
        1: { en: 'Normal', ru: 'В норме' },
        2: { en: 'Warning', ru: 'Почти лимит' },
        3: { en: 'Limit Reached', ru: 'Лимит достигнут' },
      },
    },
    reset: {
      title: { en: 'Reset', ru: 'Сбросить' },
      type: 'pushbutton',
      order: 5,
    },
  },
});

// 1. Увеличение счётчика (установка значения через глобальный объект dev)
defineRule({
  whenChanged: `${deviceName}/increment`,
  then: function () {

    const current = Number(dev[`${deviceName}/count`]);
    const step = Number(dev[`${deviceName}/step`]);

    dev[`${deviceName}/count`] = current + step;

  },
});

// 2. Обновление статуса при изменении счётчика (демонстрация enum)
defineRule({
  whenChanged: `${deviceName}/count`,
  then: function (newValue: number) {

    let status = 1;

    if (newValue >= 10) {

      status = 3;

    }
    else if (newValue >= 7) {

      status = 2;

    }
    dev[`${deviceName}/status`] = status;

  },
});

// 3. Сброс (установка значения через API объекта устройства)
defineRule({
  whenChanged: `${deviceName}/reset`,
  then: function () {

    device.getControl('count')?.setValue(0);
    device.getControl('step')?.setValue(1);

  },
});
