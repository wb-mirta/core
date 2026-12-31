import type { BuildTarget } from '@mirta/config';
import type { TemplateSequence } from '#template/types';

export interface ProjectContext {

  name: string;
  rootDir: string;
  shouldOverwrite: boolean;
  shouldCreate: boolean;

  target: BuildTarget;
  templates: TemplateSequence;

  barebone: boolean | undefined;

}
