import { getLocale } from '#i18n';
import chalk from 'chalk';

const finalMessageEn = `\
${chalk.green('Welcome to your new wb-rules project!')} 🎉
Open it in VS Code or another editor and start building.

📚 Documentation & articles:
https://dzen.ru/wihome

💬 Chat with the author, coding help & project support:
https://boosty.to/wihome

⭐ Enjoying the framework? Give it a star on GitHub:
https://github.com/wb-mirta/core

Thank you for choosing Mirta!
`;

const finalMessageRu = `\
${chalk.green('Добро пожаловать в ваш новый проект wb-rules!')} 🎉
Откройте его в VSCode или другом редакторе и начинайте разработку.

📚 Документация и статьи:
https://dzen.ru/wihome

💬 Чат с автором, помощь по коду и поддержка проекта:
https://boosty.to/wihome

⭐ Нравится фреймворк? Поставьте ему звёздочку на GitHub:
https://github.com/wb-mirta/core

Спасибо, что выбрали Мирту!
`;

export function getFinalMessage() {

  const locale = getLocale();

  return locale === 'ru-RU'
    ? finalMessageRu
    : finalMessageEn;

}
