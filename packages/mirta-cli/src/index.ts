import { createStagedArgs } from '@mirta/staged-args';

import { setLocaleAsync, t } from '#i18n';
import { getHelpMessage } from '#message-help';
import { resolveRunnerAsync } from '#runners';
import { assertNoParseErrors } from '#utils/assertions';
import { GitError, GithubError, WorkflowStatusError } from '#utils/github';
import { logger } from '#utils/logger';
import { PromptCanceledError } from '#utils/prompts';
import { OperationCanceledError, ShellError } from '#utils/shell';

import cliPackage from '../package.json' with { type: 'json' };

const commonOptions = {

  locale: {
    type: 'string',
  },
  version: {
    type: 'boolean',
    short: 'v',
  },
  help: {
    type: 'boolean',
    short: 'h',
  },
  debug: {
    type: 'boolean',
  },

} as const;

async function run() {

  const args = createStagedArgs(
    process.argv.slice(2)
  );

  const parseResult = args.parse(commonOptions);
  assertNoParseErrors(parseResult);

  const { values: argv, positionals, stagedArgs: runnerArgs } = parseResult.data;

  if (argv.locale)
    await setLocaleAsync(argv.locale);

  if (argv.version) {

    console.log(`${cliPackage.name} v${cliPackage.version}`);
    return;

  }

  if (argv.help || !positionals.length) {

    console.log(getHelpMessage());
    return;

  }

  if (argv.debug)
    logger.setLevel('debug');

  const module = await resolveRunnerAsync(positionals[0]);

  await module.runAsync(runnerArgs);

}

function prettify(message: string, name?: string) {

  if (name && message.startsWith(name))
    return message.slice(name.length);

  return message;

}

run().catch((e: unknown) => {

  if (e instanceof GitError || e instanceof GithubError || e instanceof WorkflowStatusError || e instanceof ShellError) {

    logger.error(prettify(e.message, e.name));

  }
  else if (e instanceof PromptCanceledError || e instanceof OperationCanceledError) {

    logger.cancel(t('step.canceled'));

  }
  else if (e instanceof Error && 'code' in e) {

    // if (e.code === 'ENOENT')

    logger.error(prettify(e.message, e.name));

  }
  else if (e instanceof Error) {

    logger.error(prettify(e.message, e.name));

  }
  else if (typeof e === 'string') {

    logger.error(e);

  }

  process.exit(1);

});
