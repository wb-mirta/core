import { resolve } from 'node:path';

import { initLocalizationAsync } from '@mirta/i18n';

import type { LocaleShape } from './locale-shape.gen';

export const { t, getLocale, setLocaleAsync }
  = await initLocalizationAsync<LocaleShape>({
    cwd: resolve(import.meta.dirname, '../'),
  });
