/**
 * @overview Инициализация демонстрационного виртуального устройства подсветки.
 *
 * В реальном проекте замените это устройство на реальный диммер,
 * сохранив идентификатор или обновив `DEVICE_ID` в модуле `#wbm/backlight`.
 *
 **/
import { DEVICE_ID, DEVICE_OPTIONS } from '#wbm/backlight';

defineVirtualDevice(DEVICE_ID, DEVICE_OPTIONS);
