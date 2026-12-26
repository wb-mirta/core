import type { GlobalsMirtaWb20 } from '../wb20/index.js';

export interface GlobalsMirtaWb30 extends GlobalsMirtaWb20 {
  readonly 'changed': 'readonly';
  readonly 'sleep': 'readonly';
  readonly 'nextMqtt': 'readonly';
}

declare const globals: GlobalsMirtaWb30;

export default globals;
