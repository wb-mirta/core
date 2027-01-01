import { basename, resolve, sep } from 'node:path';
import { TARGET_WB20, type BuildTarget } from '@mirta/config';

import { CreationError, OperationCanceledError } from '#errors';
import { t } from '#i18n';
import type { ProjectSelection } from '#project/types';
import { resolveTemplateSequenceAsync } from '#template/index';
import { isDirEmptyAsync, isExistsAsync } from '#utils/file-system';
import { logger } from '#utils/logger';
import { confirmOverwriteAsync } from './overwrite.confirm';
import { promptProjectFolderAsync } from './project-folder.prompt';
import type { ProjectContext } from './types';
import { toValidPackageName } from '#package/resolver';

export interface ResolutionOptions {

  cwd?: string;

  target?: BuildTarget;

  projectFolder?: string;

  forceOverwrite?: boolean;

  barebone?: boolean;

}

export async function resolveProjectContextAsync(

  selection: ProjectSelection,
  options: ResolutionOptions = {}

): Promise<ProjectContext> {

  const {

    cwd = process.cwd(),
    target = TARGET_WB20,
    barebone,

  } = options;

  const defaultProjectName = `wb-mirta-${selection.type}`;
  const projectFolder = options.projectFolder || await promptProjectFolderAsync(defaultProjectName);

  if (options.projectFolder)
    logger.step(`${t('projectFolder.prompt')}: ${options.projectFolder}`);

  const projectRoot = resolve(cwd, projectFolder);

  if (!projectRoot.startsWith(cwd.endsWith('/') ? cwd : cwd + sep) && projectRoot !== cwd)
    throw CreationError.get('project.outsideRoot');

  const isExists = await isExistsAsync(projectRoot);
  const isEmpty = !isExists || await isDirEmptyAsync(projectRoot);

  let shouldOverwrite = false;

  if (!isEmpty) {

    shouldOverwrite
      = options.forceOverwrite === true || await confirmOverwriteAsync(projectRoot);

    if (!shouldOverwrite)
      throw new OperationCanceledError();

  }

  const projectName = toValidPackageName(basename(projectFolder))
    || defaultProjectName;

  const templates = await resolveTemplateSequenceAsync(selection);

  return {

    name: projectName,
    rootDir: projectRoot,

    shouldOverwrite,
    shouldCreate: !isExists,

    target,
    templates,
    barebone,

  };

}
