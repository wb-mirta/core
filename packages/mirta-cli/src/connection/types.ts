/**
 * Путь к модулю PKCS#11 (например, для Rutoken).
 * Отличается от обычной строки для предотвращения передачи некорректных значений.
 *
 * @since 0.4.0
 *
 **/
export type Pkcs11Path = Branded<string, 'Pkcs11Path'>;

/**
 * Путь к приватному SSH-ключу.
 * Используется для аутентификации через ssh-agent.
 *
 * @since 0.4.0
 *
 **/
export type KeyPath = Branded<string, 'KeyPath'>;

/**
 * Время жизни ключа или токена в формате OpenSSH (например, '30m', '1h', '1h30m').
 * Поддерживается в параметрах подключения.
 *
 * @since 0.4.0
 *
 **/
export type TimeToLive = Branded<string, 'TimeToLive'>;

/**
 * Имя дистрибутива WSL2 (например, 'Ubuntu-22.04').
 * Используется для выполнения команд в нужной среде на Windows.
 *
 * @since 0.4.0
 *
 **/
export type WslDistroName = Branded<string, 'WslDistro'>;

/**
 * Описание подключения к удалённому хосту по SSH.
 *
 * Поддерживает:
 * - PKCS#11 токен
 * - Приватный ключ
 * - Указание TTL для ключа
 * - Выполнение через WSL2
 *
 * @since 0.4.0
 *
 **/
export interface MirtaConnection extends Record<string, unknown> {

  /**
   * Тип подключения. На данный момент поддерживается только 'ssh'.
   *
   **/
  type: string;

  /**
   * Адрес хоста (IP или домен).
   *
   **/
  hostname: string;

  /**
   * Порт SSH (по умолчанию 22).
   *
   **/
  port?: number;

  /**
   * Имя пользователя (по умолчанию 'root').
   *
   **/
  username?: string;

  /**
   * Путь к библиотеке PKCS#11 (например, `/usr/lib/librtpkcs11ecp.so`).
   *
   **/
  pkcs11?: Pkcs11Path;

  /**
   * Путь к приватному SSH-ключу.
   *
   **/
  key?: KeyPath;

  /**
   * Время жизни ключа в ssh-agent (например, '30m', '1h', '1h30m').
   *
   **/
  ttl?: TimeToLive;

  /**
   * Имя дистрибутива WSL2 для выполнения команд на Windows.
   *
   **/
  wsl?: WslDistroName;

}
