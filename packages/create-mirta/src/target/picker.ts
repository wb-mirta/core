import { TARGET_WB20, TARGET_WB30, type BuildTarget } from '@mirta/config';
import { CreationError } from '#errors';
import { t } from '#i18n';
import { prompts } from '#utils/prompts';

const SUPPORTED_TARGETS: readonly string[] = [TARGET_WB20, TARGET_WB30];

export function isBuildTarget(value: string): value is BuildTarget {

  return SUPPORTED_TARGETS.includes(value);

}

export async function pickTargetAsync(
  targetInput: string | undefined
): Promise<BuildTarget> {

  if (targetInput) {

    if (!isBuildTarget(targetInput))
      throw CreationError.get('target.unsupported', targetInput);

    return targetInput;

  }

  const { target } = await prompts({
    type: 'select',
    name: 'target',
    message: t('target.prompt'),
    hint: t('hint.select'),
    choices: [
      {
        title: t('target.wb20.title'),
        description: t('target.wb20.description'),
        value: TARGET_WB20,
        selected: true,
      },
      {
        title: t('target.wb30.title'),
        description: t('target.wb30.description'),
        value: TARGET_WB30,
      },
    ],
  }) as { target: BuildTarget };

  return target;

}
