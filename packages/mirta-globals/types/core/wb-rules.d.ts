/// <reference path="./alarms.d.ts" />
/// <reference path="./utils.d.ts" />

/** Типы и интерфейсы правил wb-rules. */
declare namespace WbRules {

  /** Расширение для поддержки module.static */
  type ModuleStatic = Record<string, unknown>;

  /**
   * Набор методов для логирования.
   * @since 0.3.2
   **/
  interface LogMethods {

    /**
     * Запись в лог информационного сообщения, полезного в долгосрочной перспективе.
     * Используется форматированный вывод.
     *
     * @param format Форматируемый шаблон сообщения.
     * @param args Параметры для заполнения формата.
     *
     * @example
     * ```ts
     * log.info('Свет в комнате включён на {} мин.', 30)
     * ```
     **/
    info(format: string, ...args: unknown[]): void;

    /**
     * Запись в лог произвольного значения, полезного в долгосрочной перспективе.
     * @param value Значение для записи в лог.
     *
     **/
    info(value: unknown): void;

    /**
     * Запись в лог сообщения, полезного при отладке и не имеющего долгосрочной ценности.
     *
     * @param format Форматируемый шаблон сообщения.
     * @param args Параметры для заполнения формата.
     *
     * @example
     * ```ts
     * log.debug('Значение сенсора "{}": температура {} °C, влажность {} %', 'bathroom', 25, 40)
     **/
    debug(format: string, ...args: unknown[]): void;

    /**
     * Запись в лог произвольного значения, полезного при отладке и не имеющего долгосрочной ценности.
     *
     * @param value Значение для записи в лог.
     *
     * @example
     * ```ts
     * log.debug(JSON.stringify({ location: 'bathroom', temperature: 25, humidity: 40 }))
     * ```
     **/
    debug(value: unknown): void;

    /**
     * Запись в лог предупреждения о ненормальном или неожиданном событии,
     * не приводящем к остановке программы.
     *
     * Используется форматированный вывод.
     *
     * @param format Форматируемый шаблон сообщения.
     * @param args Параметры для заполнения формата.
     *
     * @example
     * ```ts
     * log.warning('Движение в охраняемой зоне: {}', 'hallway_sensor_1')
     * ```
     **/
    warning(format: string, ...args: unknown[]): void;

    /**
     * Запись в лог предупреждения о ненормальном или неожиданном значении,
     * не приводящем к остановке программы.
     *
     * @param value Значение для записи в лог.
     *
     **/
    warning(value: unknown): void;

    /**
     * Запись в лог критического события, приведшего к сбою и остановке выполнения.
     * Используется форматированный вывод.
     *
     * @param format Форматируемый шаблон сообщения.
     * @param args Параметры для заполнения формата.
     *
     * @example
     * ```ts
     * log.error('Перегев тёплого пола: {} °C, выключение', 30)
     * ```
     **/
    error(format: string, ...args: unknown[]): void;

    /**
     * Запись в лог критического значения, приведшего к сбою и остановке выполнения.
     *
     * @param value Значение для записи в лог.
     *
     **/
    error(value: unknown): void;
  }

  /** @deprecated since version 0.3.2 */
  type LogFunc = (format: string, ...args: unknown[]) => void;

  /** Интерфейс глобального логгера (вызов как функции аналогичен `log.info`). */
  type Log = LogMethods['info'] & LogMethods;

  /** Интерфейс отладочного логгера. */
  type Debug = LogMethods['debug'];

  /** Дескриптор расписания cron. */
  interface CronEntry {
    /** Строка спецификации cron-выражения. */
    spec: string;
  }

  /** Объект управления активным таймером или тикером. */
  interface Timer {
    /** Истина в момент срабатывания таймера внутри условия `when`. */
    firing: boolean;
    /** Останавливает таймер и удаляет его. */
    stop(): void;
  }

  /** Коллекция активных таймеров, индексированная по имени. */
  type TimerCollection = Record<string, Timer>;

  /** Допустимый тип значения топика MQTT. */
  type MqttValue = string | number | boolean;

  /**
   * Уровень качества обслуживания (QoS) при публикации в MQTT:
   * - `0` — не более одного раза (без подтверждения);
   * - `1` — не менее одного раза (с подтверждением, возможны дубликаты);
   * - `2` — ровно один раз (четырёхшаговый обмен, без потерь и дублей).
   *
   * @since 0.5.5
   **/
  type MqttQoS = 0 | 1 | 2;

  /** Входящее сообщение из MQTT-брокера. */
  interface MqttMessage {
    /** Полный путь к MQTT-топику. */
    topic: string;
    /** Значение сообщения. */
    value: MqttValue;
    /** Уровень качества доставки сообщения. */
    qos: MqttQoS;
    /** Флаг сохранённого сообщения в брокере. */
    retained: boolean;
  }

  /** Реестр доступа к контролам устройств и их значениям. */
  type Dev = {
    [K in keyof WbControls]: ControlValueType<WbControls[K]>;
  }
  & Record<`${string}/${string}#error`, string>
  & Record<`${string}/${string}`, MqttValue>
  & Record<string, MqttValue | Record<string, MqttValue>>;

  /** Объект описания правила. */
  interface RuleOptions {
    /** Топик или список топиков (`deviceId/controlId`), изменение которых запускает правило. */
    whenChanged?: string[] | string;

    /** Правило срабатывает в момент перехода возвращаемого значения с `false` на `true`. */
    asSoonAs?(): boolean;

    /** Расписание {@link cron} или функция-условие срабатывания правила. */
    when?: CronEntry | (() => number | boolean);

    /**
     * Обработчик срабатывания правила.
     *
     * @param newValue Новое значение отслеживаемого контрола.
     * @param deviceId Идентификатор устройства, сгенерировавшего событие.
     * @param controlId Идентификатор контрола, по которому произошло событие.
     **/
    then(
      newValue: MqttValue,
      deviceId?: string,
      controlId?: string
    ): void;
  }

  /**
   * Дескриптор правила, возвращаемый функцией {@link defineRule}.
   * Используется для отключения, включения и принудительного запуска правила.
   *
   * @example
   * ```ts
   * const cabinetLightRule = defineRule('cabinet_light', {
   *   whenChanged: 'motion/sensor',
   *   then: (newValue) => dev['light/power'] = newValue
   * })
   *
   * disableRule(cabinetLightRule)
   * enableRule(cabinetLightRule)
   * ```
   *
   * @since 0.4.0
   **/
  type RuleHandle = Branded<number, 'WbRules.RuleHandle'>;

  /**
   * Соответствие стандартного типа контрола Wiren Board его типу значения.
   * @since 0.0.4
   **/
  interface TypeMappings {
    /** Переключатель (доступен для записи по умолчанию). */
    'switch': boolean;
    /** Переключатель только для записи (отправка команды без обратной связи). */
    'wo-switch': boolean;
    /** Индикатор тревоги / аварии. */
    'alarm': boolean;
    /** Кнопка без фиксации (единственный тип, не требующий начального `value`). */
    'pushbutton': boolean;

    /** Произвольная текстовая строка. */
    'text': string;
    /** Цвет в формате `"R;G;B"`, например `"255;127;0"`. */
    'rgb': string;

    /** Универсальное числовое значение. */
    'value': number;
    /** Целочисленный ползунок в диапазоне от `min` до `max`. */
    'range': number;
    /** Метка времени Unix в секундах. */
    'unixtime': number;
    /** Температура, °C. */
    'temperature': number;
    /** Относительная влажность, %. */
    'rel_humidity': number;
    /** Атмосферное давление, мбар. */
    'atmospheric_pressure': number;
    /** Интенсивность осадков, мм/ч. */
    'rainfall': number;
    /** Скорость ветра, м/с. */
    'wind_speed': number;
    /** Мощность, Вт. */
    'power': number;
    /** Потреблённая энергия, кВт·ч. */
    'power_consumption': number;
    /** Напряжение, В. */
    'voltage': number;
    /** Расход воды, м³/ч. */
    'water_flow': number;
    /** Объём воды, м³. */
    'water_consumption': number;
    /** Сопротивление, Ом. */
    'resistance': number;
    /** Концентрация газа, ppm. */
    'concentration': number;
    /** Давление, бар. */
    'pressure': number;
    /** Освещённость, лк. */
    'lux': number;
    /** Уровень звука, дБ. */
    'sound_level': number;
    /** Тепловая мощность, Гкал/ч. */
    'heat_power': number;
    /** Тепловая энергия, Гкал. */
    'heat_energy': number;
    /** Сила тока, А. */
    'current': number;
  }

  /**
   * Известный тип контрола устройства.
   * @since 0.5.5
   **/
  type ControlType = keyof TypeMappings;

  /**
   * Извлекает тип контрола из реестра {@link WbControls} по его ключу.
   * @since 0.5.5
   **/
  type ControlTypeByKey<K extends keyof WbControls>
    = WbControls[K] extends ControlType ? WbControls[K] : ControlType;

  /**
   * Известный или произвольный строковый тип контрола с сохранением автодополнения.
   * @since 0.5.5
   **/
  type MaybeControlType = ControlType | (string & {});

  /**
   * Выводит тип значения по типу контрола.
   * @since 0.5.5
   **/
  type ControlValueType<
    TControl extends MaybeControlType = ControlType
  >
    = TControl extends ControlType
      ? TypeMappings[TControl]
      : MqttValue;

  /** Объект параметров при установке значения контрола через {@link Control.setValue}. */
  interface ControlValueOptions<
    TControl extends MaybeControlType = ControlType
  > {
    /** Новое значение контрола. */
    value: ControlValueType<TControl>;

    /** Уведомить правила об изменении значения (по умолчанию `true`). */
    notify?: boolean;
  }

  /** Отображаемое имя: строка или словарь локализаций (`{ en: '...', ru: '...' }`). */
  type Title = string | TitleLocalized;

  /** Словарь локализованных заголовков по кодам языков. */
  type TitleLocalized = Record<string, string>;

  /**
   * Базовые определения контрола.
   * @since 0.1.0
   * @deprecated Используйте {@link ControlOptionsOfType}
   **/
  interface BaseControlType<TControl, TValue> {
    /** Тип контрола, публикуемый в MQTT-топике. */
    type: TControl;
    /** Значение по умолчанию. */
    value?: TValue;
  }

  /**
   * Общие параметры конфигурации контрола.
   * @since 0.5.5
   **/
  interface BaseControlOptions {
    /* Заголовок, публикуемый в MQTT-топике (meta/title). */
    title?: Title;

    /** При true при запуске контроллера всегда сбрасывается в значение по умолчанию вместо последнего сохранённого. */
    forceDefault?: boolean;

    /** Запрещает изменение значения контрола через интерфейс и MQTT. */
    readonly?: boolean;

    /**
     * Откладывает публикацию контрола в MQTT до первого присваивания ему значения.
     *
     * @example
     * ```ts
     * dev['deviceId/controlId'] = "string"
     * ```
     **/
    lazyInit?: boolean;

    /** Порядок следования контрола в интерфейсе устройства. */
    order?: number;
  }

  /**
   * Дополнительные параметры для числовых контролов.
   * @since 0.5.5
   **/
  interface __NumericControlExtension {
    /** Минимально допустимое значение. */
    min?: number;
    /** Максимально допустимое значение. */
    max?: number;
    /** Шаг изменения или количество знаков после запятой. */
    precision?: number;
  }

  /**
   * Дополнительные параметры для универсального числового контрола value.
   * @since 0.5.5
   **/
  interface __ValueControlExtension extends __NumericControlExtension {
    /** Словарь текстовых подписей к числовым значениям. */
    enum?: Record<number, Title>;
    /* Единицы измерения (например, `°C`, "Вт"). */
    units?: string;
  }

  /**
   * Карта расширенных параметров для конкретных типов контролов.
   * @since 0.5.5
   **/
  interface ControlOptionsExtensions {
    text: {
      /** Словарь текстовых подписей к строковым значениям. */
      enum?: Record<string, Title>;
    };
    value: __ValueControlExtension;
    range: __NumericControlExtension;
  }

  /**
   * Полный набор допустимых опций для контрола заданного типа `T`
   * @since 0.5.5
   **/
  type ControlOptionsOfType<TControl extends ControlType> = Expand<
    BaseControlOptions & {
      /** Тип контрола. */
      type: TControl;
      /** Начальное значение контрола. */
      value?: TypeMappings[TControl];
    }
    & (
      TControl extends keyof ControlOptionsExtensions
        ? ControlOptionsExtensions[TControl]
        : TControl extends 'unixtime'
          ? {}
          : TypeMappings[TControl] extends number
            ? __NumericControlExtension
            : {}
    )
  >;

  /**
   * Возвращает расширенные свойства для указанного типа контрола.
   * @since 0.1.0
   * @deprecated Используйте {@link ControlOptionsOfType} или {@link ControlOptionsExtensions}
   **/
  type ControlTypeExtension<TControl>
    = TControl extends keyof ControlOptionsExtensions
      ? ControlOptionsExtensions[TControl]
      : {};

  /**
   * Объединение опций конфигурации для всех типов контролов.
   * @since 0.5.5
   **/
  type ControlOptions = {
    [K in ControlType]: ControlOptionsOfType<K>
  }[ControlType];

  /**
   * Опции контрола типа `text`.
   * @since 0.3.2
   **/
  type TextControlOptions = ControlOptionsOfType<'text'>;

  /**
   * Опции контрола типа `value`.
   * @since 0.3.2
   **/
  type ValueControlOptions = ControlOptionsOfType<'value'>;

  /**
   * Опции контрола типа `range`.
   * @since 0.3.2
   **/
  type RangeControlOptions = ControlOptionsOfType<'range'>;

  /**
   * Опции контрола типа `switch`.
   * @since 0.3.2
   **/
  type SwitchControlOptions = ControlOptionsOfType<'switch'>;

  /**
   * Опции контрола типа `pushbutton`.
   * @since 0.3.2
   **/
  type PushButtonControlOptions = ControlOptionsOfType<'pushbutton'>;

  /**
   * Опции контрола типа `rgb`.
   * @since 0.3.2
   **/
  type RgbControlOptions = ControlOptionsOfType<'rgb'>;

  /**
   * Опции контрола типа `alarm`.
   * @since 0.3.2
   **/
  type AlarmControlOptions = ControlOptionsOfType<'alarm'>;

  /**
   * Словарь описаний контролов виртуального устройства.
   * @since 0.5.5
   **/
  type ControlOptionsMap = Record<string, ControlOptions>;

  /**
   * Словарь описаний контролов виртуального устройства.
   * @deprecated Используйте {@link ControlOptionsMap}
   **/
  type ControlOptionsTree = ControlOptionsMap;

  /**
   * Конфигурация устройства с актуальным полем `controls`.
   * @param title Отображаемое имя устройства.
   * @param controls Словарь описаний контролов устройства.
   *
   * @since 0.5.5
   **/
  interface ControlDeviceOptions {
    title: Title;
    controls: ControlOptionsMap;
  }

  /**
   * Конфигурация устройства с устаревшим полем `cells`.
   * @param title Отображаемое имя устройства.
   * @param cells Словарь описаний контролов устройства.
   *
   * @since 0.5.5
   * @deprecated Используйте {@link ControlDeviceOptions} с полем `controls`.
   **/
  interface CellDeviceOptions {
    title: Title;
    cells: ControlOptionsMap;
  }

  /** Конфигурация устройства при вызове {@link defineVirtualDevice}. */
  type DeviceOptions = ControlDeviceOptions & { cells?: never } | CellDeviceOptions & { controls?: never };

  /**
   * Извлекает словарь контролов из конфигурации виртуального устройства (`controls` или `cells`).
   * @since 0.5.5
   **/
  type __DeviceControls<S extends DeviceOptions>
    = S extends
    | { controls: infer TControls extends ControlOptionsMap }
    | { cells: infer TControls extends ControlOptionsMap }
      ? TControls
      : ControlOptionsMap;

  /** Объект управления контролом устройства. */
  interface Control<TControl extends MaybeControlType = ControlType> {
    /** Устанавливает отображаемый заголовок контрола. */
    setTitle(title: Title): void;

    /** Устанавливает текстовое описание контрола. */
    setDescription(description: string): void;

    /** Устанавливает тип контрола. */
    setType(type: ControlType): void;

    /** Устанавливает единицы измерения. */
    setUnits(units: string): void;

    /** Переключает режим «только для чтения». */
    setReadonly(isReadonly: boolean): void;

    /** Устанавливает верхний предел значения. */
    setMax(max: number): void;

    /** Устанавливает нижний предел значения. */
    setMin(min: number): void;

    /** Устанавливает шаг / точность (количество знаков после запятой). */
    setPrecision(precision: number): void;

    /**
     * Устанавливает текст ошибки уровня контрола (только для виртуальных устройств).
     *
     * @param message Текст ошибки (передайте пустую строку для сброса).
     */
    setError(message: string): void;

    /** Устанавливает порядковый номер контрола при отображении в интерфейсе. */
    setOrder(order: number): void;

    /** Записывает новое значение контрола или объект с флагом уведомления. */
    setValue(
      value: ControlValueType<TControl> | ControlValueOptions<TControl>
    ): void;

    /** Возвращает идентификатор контрола. */
    getId(): string;

    /**
     * Возвращает заголовок контрола.
     *
     * @param lang Код языка (по умолчанию "en").
     */
    getTitle(lang?: string): string;

    /** Возвращает текстовое описание контрола. */
    getDescription(): string;

    /** Возвращает тип контрола. */
    getType(): string;

    /** Возвращает единицы измерения. */
    getUnits(): string;

    /** Возвращает true, если контрол доступен только для чтения. */
    getReadonly(): boolean;

    /** Возвращает максимально допустимое значение. */
    getMax(): number;

    /** Возвращает минимально допустимое значение. */
    getMin(): number;

    /** Возвращает точность (количество знаков после запятой). */
    getPrecision(): number;

    /** Возвращает текст ошибки контрола или пустую строку при её отсутствии. */
    getError(): string;

    /** Возвращает порядковый номер контрола в интерфейсе. */
    getOrder(): number;

    /** Возвращает текущее значение контрола. */
    getValue(): ControlValueType<TControl>;
  }

  /** Интерфейс устройства в модели Wiren Board. */
  interface Device<
    TOptions extends DeviceOptions = DeviceOptions,
    TControls extends ControlOptionsMap = __DeviceControls<TOptions>
  > {
    /** Возвращает идентификатор устройства. */
    getId(): string;

    /** Возвращает полный путь к контролу в формате "deviceId/controlId". */
    getCellId(controlName: string): string;

    /** Возвращает текущее значение известного контрола устройства. */
    getCellValue<
      K extends keyof TControls & string
    >(cellName: K): ControlValueType<TControls[K]['type']>;

    /** Возвращает текущее значение контрола устройства по его имени. */
    getCellValue(controlName: string): MqttValue;

    /** Записывает новое значение контрола устройства. */
    setCellValue<K extends string>(
      cellName: K,
      value: K extends keyof TControls
        ? ControlValueType<TControls[K]['type']>
        : MqttValue
    ): void;

    /** Возвращает объект контрола по имени или `undefined`, если он не найден. */
    getControl<K extends keyof TControls & string>(
      controlKey: K
    ): Control<TControls[K]['type']> | undefined;

    getControl(controlName: string): Control | undefined;

    /** Добавляет новый контрол к виртуальному устройству. */
    addControl(controlName: string, description: ControlOptions): void;

    /** Удаляет контрол у виртуального устройства. */
    removeControl(controlName: string): void;

    /** Проверяет существование контрола с указанным именем. */
    isControlExists(controlName: string): boolean;

    /** Возвращает список всех контролов устройства. */
    controlsList(): Control[];

    /**
     * Публикует сообщение в подтопик устройства (`/devices/<deviceId>/<topic>`).
     *
     * @param topic Относительный путь к подтопику устройства.
     * @param message Публикуемое значение.
     *
     **/
    publish(topic: string, message: MqttValue): void;

    /** Возвращает true, если устройство является виртуальным. */
    isVirtual(): boolean;

    /**
     * Устанавливает текст ошибки уровня устройства (только для виртуальных устройств).
     * @param message Текст ошибки (передайте пустую строку для сброса).
     */
    setError(message: string): void;

    /** Возвращает текст ошибки устройства или пустую строку при её отсутствии. */
    getError(): string;
  }

  /** Параметры чтения JSON-конфигурации через {@link readConfig}. */
  interface ReadConfigOptions {
    /** Записывать ли ошибку в лог, если файл не найден. */
    logErrorOnNoFile: boolean;
  }

  /** Параметры инициализации энергонезависимого хранилища {@link PersistentStorage}. */
  interface StorageOptions {
    /** При true хранилище доступно из всех файлов правил, иначе локально для текущего скрипта. */
    global: boolean;
  }
}

declare namespace NodeJS {
  interface Module {
    /**
     * Данные, общие для всех экземпляров данного модуля.
     * @remarks Для типизации используйте `@mirta/store`.
     **/
    static: WbRules.ModuleStatic;
  }
}

/**
 * Расширяемый реестр известных контролов для строгой типизации dev и getControl.
 *
 * @example
 * Создать в корне проекта файл `types/global.d.ts` следующего содержания:
 * ```ts
 * declare interface WbControls {
 *   'climate/temperature': 'temperature'; // -> number
 *   'living/light': 'switch';             // -> boolean
 * }
 * ```
 *
 * @since 0.5.5
 *
 **/
// eslint-disable-next-line @typescript-eslint/no-empty-object-type
declare interface WbControls {}

/**
 * Путь к текущему сценарию wb-rules (точке входа), включая вызовы внутри модулей.
 * @example '/etc/wb-rules/my-script.js'
 *
 **/
declare var __filename: string;

/** Глобальный объект для записи сообщений в журнал контроллера и отладочную консоль. */
declare var log: WbRules.Log;

/**
 * Глобальный объект для вывода отладочных сообщений в журнал контроллера и консоль.
 *
 * @since 0.3.2
 *
 **/
declare var debug: WbRules.Debug;

/** Глобальный объект доступа к MQTT-топикам устройств и их значениям. */
declare var dev: WbRules.Dev;

/** Глобальный реестр активных именованных таймеров и тикеров. */
declare var timers: WbRules.TimerCollection;

/**
 * Создаёт расписание для cron-правила.
 *
 * Подробное описание формата выражений используемой cron-библиотеки:

 * https://pkg.go.dev/github.com/robfig/cron/v3#hdr-CRON_Expression_Format
 *
 * @example
 * ```ts
 * defineRule('cron_hourly', {
 *   when: cron('@hourly'),
 *   then: () => log('@hourly rule raised')
 * })
 * ```
 **/
declare function cron(spec: string): WbRules.CronEntry;

/**
 * Регистрирует именованное правило обработки событий.
 * @param name Уникальное наименование правила.
 * @param options Конфигурация условий и обработчика правила.
 *
 **/
declare function defineRule(name: string, options: WbRules.RuleOptions): WbRules.RuleHandle;

/**
 * Регистрирует анонимное правило обработки событий.
 * @param options Конфигурация условий и обработчика правила.
 *
 **/
declare function defineRule(options: WbRules.RuleOptions): WbRules.RuleHandle;

/**
 * Отключает правило без удаления из памяти (перестаёт реагировать на события).
 *
 * @param rule - Дескриптор правила, возвращённый {@link defineRule}.
 *
 * @example
 * ```ts
 * const cabinetLightRule = defineRule({ ... })
 * disableRule(cabinetLightRule)
 * ```
 * @since 0.4.0
 *
 **/
declare function disableRule(rule: WbRules.RuleHandle): void;

/**
 * Включает ранее отключённое правило.
 *
 * @param rule - Дескриптор правила, возвращённый {@link defineRule}.
 *
 * @example
 * ```ts
 * enableRule(cabinetLightRule)
 * ```
 * @since 0.4.0
 *
 **/
declare function enableRule(rule: WbRules.RuleHandle): void;

/**
 * Принудительно запускает обработчик then указанного правила.
 *
 * @warning
 * Контекст вызова будет пустым (`newValue`, `deviceId` и `controlId` равны `undefined`).
 *
 * Не используйте `runRule` для правил, зависящих от этих аргументов.
 * Вместо этого выносите общую логику в отдельную функцию и вызывайте её напрямую.
 *
 * @param rule - Дескриптор правила, возвращённый {@link defineRule}.
 *
 * @since 0.4.0
 *
 **/
declare function runRule(rule: WbRules.RuleHandle): void;

/**
 * Создаёт виртуальное устройство в модели Wiren Board.
 * @param deviceId Уникальный идентификатор устройства.
 * @param options Заголовок и набор контролов устройства.
 *
 * @since 0.5.5
 **/
declare function defineVirtualDevice<TOptions extends WbRules.ControlDeviceOptions>(
  deviceId: string,
  options: TOptions & { cells?: never }
): WbRules.Device<TOptions>;

/**
 * Создаёт виртуальное устройство в модели Wiren Board.
 * @param deviceId Уникальный идентификатор устройства.
 * @param options Заголовок и набор контролов устройства.
 *
 * @deprecated Вместо `cells` используйте `controls`.
 **/
declare function defineVirtualDevice<TOptions extends WbRules.CellDeviceOptions>(
  deviceId: string,
  options: TOptions & { controls?: never }
): WbRules.Device<TOptions>;

/**
 * Создаёт виртуальное устройство в модели Wiren Board.
 * @param deviceId Уникальный идентификатор устройства.
 * @param options Заголовок и набор контролов устройства.
 **/
declare function defineVirtualDevice<TOptions extends WbRules.DeviceOptions>(
  deviceId: string,
  options: TOptions
): WbRules.Device<TOptions>;

/**
 * Возвращает объект устройства по его идентификатору или `undefined`, если устройство не найдено.
 * @param deviceId Идентификатор устройства.
 *
 **/
declare function getDevice(deviceId: string): WbRules.Device | undefined;

/**
 * Возвращает объект известного контрола с выведенным типом значения.
 *
 * @param controlKey Ключ контрола в формате `deviceId/controlId`.
 *
 **/
declare function getControl<K extends Extract<keyof WbControls, string>>(
  controlKey: K
): WbRules.Control<WbRules.ControlTypeByKey<K>> | undefined;

/**
 * Возвращает объект контрола устройства или `undefined`, если контрол не найден.
 *
 * @param controlKey Ключ контрола в формате `deviceId/controlId`.
 *
 **/
declare function getControl(controlKey: string): WbRules.Control | undefined;

/**
 * Запускает периодический таймер с заданным интервалом.
 * Состояние отслеживается через `timers.<name>.firing` в условии when {@link defineRule}.
 *
 * @param name Идентификатор таймера в глобальном наборе {@link timers}.
 * @param interval Интервал срабатывания, в миллисекундах.
 *
 **/
declare function startTicker(name: string, interval: number): void;

/**
 * Запускает однократный таймер с заданной задержкой.
 * Состояние отслеживается через `timers.<name>.firing` в условии when {@link defineRule}.
 *
 * Подробнее см. [руководство по однократным таймерам](https://github.com/wirenboard/wb-rules?tab=readme-ov-file#однократные)
 *
 * @param name Идентификатор таймера в глобальном наборе {@link timers}.
 * @param delay
 *
 * Используется при работе с определениями правил:
 *
 * @example
 * ```ts
 * defineRule('1', {
 *   asSoonAs: () => dev['test_buzzer/enabled'],
 *   then: () => {
 *     startTimer('one_second', 1000)
 *     dev['buzzer/enabled'] = true
 *   }
 * })
 *
 * defineRule('2', {
 *   when: () => timers.one_second.firing,
 *   then: () => {
 *     dev['buzzer/enabled'] = false
 *     dev['test_buzzed/enabled'] = false
 *   }
 * })
 *
 * ```
 */
declare function startTimer(name: string, delay: number): void;

/**
 * Считывает и парсит JSON-файл конфигурации.
 *
 * @param fileName Путь к файлу конфигурации.
 * @param options Параметры обработки ошибок при отсутствии файла.
 */
declare function readConfig(
  fileName: string,
  options?: WbRules.ReadConfigOptions
): object;

/**
 * Создаёт глобальный псевдоним для контрола устройства.
 * @param alias Имя глобальной переменной-псевдонима.
 * @param controlKey Ключ контрола в формате `deviceId/controlId`.
 *
 * @example
 * ```ts
 * defineAlias('heaterOn', 'Relays/Relay 1')
 * ```
 */
declare function defineAlias(alias: string, controlKey: string): void;

interface String {
  /**
   * Последовательно заменяет плейсхолдеры `{}` в строке на строковые значения аргументов.
   * @param args Значения для подстановки.
   */
  format(...args: (string | number | boolean)[]): string;

  /**
   * Последовательно заменяет плейсхолдеры `{}` в строке, вычисляя JS-выражения внутри строки.
   * @param args Значения для подстановки.
   *
   * @warning Выполняет произвольный код внутри строки. Не использовать для пользовательского ввода.
   */
  xformat(...args: (string | number | boolean)[]): string;
}

/**
 * Подписывается на сообщения MQTT-топика (поддерживаются маски # и +).
 * @param topic Шаблон MQTT-топика.
 * @param callback Обработчик входящего сообщения.
 */
declare function trackMqtt(
  topic: string,
  callback: (message: WbRules.MqttMessage) => void
): void;

/**
 * Публикует произвольное сообщение в MQTT-брокер.
 * @param topic Целевой MQTT-топик.
 * @param value Публикуемое значение.
 * @param qos Уровень качества доставки (по умолчанию `0`).
 * @param retain Сохранять ли сообщение в брокере как последнее известное (по умолчанию `false`).
 *
 * @warning Не используйте `publish()` для изменения значения контролов устройств.
 */
declare function publish(
  topic: string,
  value: WbRules.MqttValue,
  qos?: WbRules.MqttQoS,
  retain?: boolean
): void;

/**
 * Создаёт реактивный прокси-объект, автоматически сохраняющий изменения своих свойств в {@link PersistentStorage}.
 *
 * Важно: отслеживание изменений поддерживается только для возвращаемого функцией объекта.
 * Исходный объект не получит никакой дополнительной функциональности.
 *
 * @template TObject Тип исходного объекта. Обычно выводится автоматически (type inference), но при необходимости его можно задать явно.
 *
 * @param source Исходный объект, который будет проксирован.
 *
 * @example
 *
 * ```ts
 * // Оборачивание объекта в прокси.
 * const user = StorableObject({ id: 1, name: 'Alice' })
 *
 * // Подключение к энергонезависимому хранилищу.
 * const storage = new PersistentStorage('users', { global: true })
 * storage['user'] = user
 *
 * // Объект автоматически отслеживает изменения и передаёт их в хранилище.
 * user.name = 'Bob'
 *
 * ```
 * @example
 *
 * ```ts
 * interface User {
 *   id: number,
 *   name: string
 * }
 *
 * // Подключение к энергонезависимому хранилищу.
 * const storage = new PersistentStorage('users', { global: true })
 *
 * // Извлечение объекта.
 * const retrievedUser = storage['user'] as User
 *
 * // Изменения опять будут автоматически передаваться в хранилище.
 * retrievedUser.name = 'Charlie'
 *
 * ```
 */
declare function StorableObject<TObject>(source: TObject): TObject;

/** Энергонезависимое хранилище данных, сохраняемое между перезагрузками контроллера. */
declare class PersistentStorage {
  constructor(name: string, options: WbRules.StorageOptions);
}

/**
 * Сервис уведомлений Notify — инструмент для отправки произвольных
 * сообщений по разным каналам коммуникации (почта, SMS, Telegram).
 *
 **/
declare var Notify: WbRules.Notify;

/**
 * Сервис оповещений Alarms — инструмент для автоматической отправки
 * шаблонных сообщений по разным каналам коммуникации (почта, SMS, Telegram)
 * при обнаружении отклонения от нормы в значениях отслеживаемых контролов.
 *
 * @example
 * Загрузка конфигурации из JSON-файла:
 * ```ts
 * Alarms.load('/etc/wb-rules/alarms.conf')
 * ```
 * @example
 * Непосредственная настройка блока алармов через объект конфигурации:
 * ```ts
 * Alarms.load({
 *   deviceName: 'example_alarms',
 *   deviceTitle: 'Example Alarms',
 *   recipients: [],
 *   alarms: []
 * })
 * ```
 *
 * @since 0.3.3
 *
 **/
declare var Alarms: WbRules.Alarms;
