import chalk from 'chalk';
import { getLocale } from '#i18n';

const { dim, yellow } = chalk;

const helpMessageEn = `\
Creates a new wb-rules project with the Mirta Framework

Starts the CLI in interactive mode when required options are not provided,
or if the directory argument is not specified.

${yellow('Usage:')}
  create-mirta [options...] [directory]

${yellow('Feature flags:')}
  --eslint
    ${dim('Add ESLint for code quality')}
  --vitest
    ${dim('Add Vitest for unit testing')}

${yellow('Options:')}
  --target
    ${dim('Set wb-rules version (wb20 or wb30)')}
  --template
    ${dim('Specify project template (e.g., starter, store, mono-package)')}
  --ssh
    ${dim('Set SSH destination of deployment process as [username@][hostname][:port]')}
  --rutoken
    ${dim('Use Rutoken ECP as encrypted store of SSH private key')}
  -f, --force
    ${dim('Create the project even if the directory is not empty')}
  -b, --bare
    ${dim('Create a barebone project without any code')}
  -v, --version
    ${dim('Display the version number of this CLI')}
  -h, --help
    ${dim('Display this help message')}
`;

const helpMessageRu = `\
Создаёт новый проект wb-rules с использованием Mirta Framework

Запускает CLI в интерактивном режиме, если не указаны параметры проекта
или не задано имя целевой директории.

${yellow('Использование:')}
  create-mirta [options...] [directory]

${yellow('Флаги функционала:')}
  --eslint
    ${dim('Добавить ESLint для контроля качества кода')}
  --vitest
    ${dim('Добавить Mirta Testing для юнит-тестирования')}

${yellow('Опции:')}
  --target
    ${dim('Указать версию wb-rules (wb20 или wb30)')}
  --template
    ${dim('Указать шаблон проекта (например, starter, store, mono-package)')}
  --ssh
    ${dim('Настроить подключение SSH для деплоя в формате [username@][hostname][:port]')}
  --rutoken
    ${dim('Использовать Рутокен ЭЦП в качестве хранилища для закрытого ключа SSH')}
  -f, --force
    ${dim('Создать проект, даже если целевая директория содержит файлы')}
  -b, --bare
    ${dim('Создать проект-заготовку, без кода примеров')}
  -v, --version
    ${dim('Отобразить номер версии данного CLI')}
  -h, --help
    ${dim('Отобразить данное сообщение')}
`;

export function getHelpMessage() {

  const locale = getLocale();

  return locale === 'ru-RU'
    ? helpMessageRu
    : helpMessageEn;

}
