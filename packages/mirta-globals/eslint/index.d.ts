export interface GlobalsMirta {
  readonly '__DEV__': 'readonly';
  readonly '__TEST__': 'readonly';
  readonly 'log': 'readonly';
  readonly 'debug': 'readonly';
  readonly 'dev': 'readonly';
  readonly 'cron': 'readonly';
  readonly 'timers': 'readonly';
  readonly 'defineRule': 'readonly';
  readonly 'disableRule': 'readonly';
  readonly 'enableRule': 'readonly';
  readonly 'runRule': 'readonly';
  readonly 'changed': 'readonly';
  readonly 'defineAlias': 'readonly';
  readonly 'defineVirtualDevice': 'readonly';
  readonly 'getDevice': 'readonly';
  readonly 'getControl': 'readonly';
  readonly 'startTicker': 'readonly';
  readonly 'startTimer': 'readonly';
  readonly 'sleep': 'readonly';
  readonly 'spawn': 'readonly';
  readonly 'runShellCommand': 'readonly';
  readonly 'readConfig': 'readonly';
  readonly 'trackMqtt': 'readonly';
  readonly 'nextMqtt': 'readonly';
  readonly 'publish': 'readonly';
  readonly 'StorableObject': 'readonly';
  readonly 'PersistentStorage': 'readonly';
  readonly 'Notify': 'readonly';
  readonly 'Alarms': 'readonly';
}

declare const globals: GlobalsMirta;

export default globals;
