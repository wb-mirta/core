# @mirta/rollup

[![en](https://img.shields.io/badge/lang-en-dimgray.svg?style=flat-square)](https://github.com/wb-mirta/core/blob/latest/packages/mirta-rollup/README.md)
[![ru](https://img.shields.io/badge/lang-ru-olivedrab.svg?style=flat-square)](https://github.com/wb-mirta/core/blob/latest/packages/mirta-rollup/README.ru.md)
[![NPM Version](https://img.shields.io/npm/v/@mirta/rollup?style=flat-square)](https://npmjs.com/package/@mirta/rollup)
[![NPM Downloads](https://img.shields.io/npm/dm/@mirta/rollup?style=flat-square&logo=npm)](https://npmjs.com/package/@mirta/rollup)

> Готовые конфигурации сборки с zero-config и возможностью кастомизации,  
> а также публичные API для загрузки `.env`-файлов и определения контекста проекта.

`@mirta/rollup` — это **основной инструмент сборки** экосистемы на базе фреймворка Мирта.

Он предоставляет:
- Готовые zero-config конфигурации для сборки под контроллеры Wiren Board и для публикации на NPM.
- Фабрики конфигураций для кастомизации.
- Утилиты для загрузки переменных окружения.
- Работу с контекстом проекта — на основе `@mirta/workspace`.

Используется как самим фреймворком, так и проектами, созданными через `create-mirta`.<br/>
**Не предназначен для выполнения в среде Duktape на контроллерах Wiren Board.**

## 🧩 Режимы сборки

### 1. `@mirta/rollup/config` — сборка под контроллер

Для проектов автоматизации на базе [wb-rules](https://github.com/wirenboard/wb-rules), исполняемых на контроллерах Wiren Board.

#### Использование

```bash
# Установка
pnpm add -D @mirta/rollup

# Сборка без rollup.config.mjs
rollup -c node:@mirta/rollup/config

# Сборка с указанием альтернативного файла конфигурации Mirta
rollup -c node:@mirta/rollup/config --config-mirta config/wb30.json
```
#### Особенности

- Вход: `src/wb-rules/*.[jt]s`;
- Формат: `cjs`;
- Целевые среды выполнения (`build.target` в `mirta.config.json`):
  - **`wb20` (по умолчанию)** — сборка в `dist/es5` с транспиляцией Babel + `@mirta/polyfills` для классического движка Duktape (ES5);
  - **`wb30`** — сборка в `dist/wb30` напрямую из TypeScript без транспиляции Babel для движка QuickJS (`wb-rules 3.0`, ES2026+).
- Автоматическая адаптация `require()` через внутренний плагин `wb-rules-imports`;
- Переменные окружения:
  - загружаются из `.env*` файлов;
  - фильтруются по префиксам: `MIRTA_`, `APP_`;
- Поддержка монорепозиториев: использует `@mirta/workspace` и `@mirta/config` для разрешения конфигурации.

#### Настройка сборки под `wb-rules 3.0` (`wb30`)

Чтобы переключить сборку на движок QuickJS, укажите `"target": "wb30"` в `mirta.config.json`:

```jsonc
{
  "build": {
    "target": "wb30"
  }
}
```

> **Важно:** Режим `wb30` отключает Babel, но не переопределяет настройки компилятора TypeScript. Убедитесь, что в вашем `tsconfig.json` (или `tsconfig.build.json`) унаследован `@mirta/tsconfig` или явно задан современный `compilerOptions.target` (например, `"ESNext"` или `"ES2026"`), иначе TypeScript сам понизит синтаксис (`async`/`await`, стрелочные функции) до ES5.

✅ Автоматически добавляется в проекты, сгенерированные через `create-mirta`, как `devDependency` — используется для их сборки.

### 2. `@mirta/rollup/config-package` — сборка в NPM-пакеты

Для проектов, распространяемых через NPM в виде подключаемых модулей экосистемы Мирта.

#### Использование

```sh
# Без rollup.config.mjs
rollup -c node:@mirta/rollup/config-package

# При сборке инструментов командной строки без exports
rollup -c node:@mirta/rollup/config-package --config-skip-exports

```
#### Особенности

- Вход: `src/index.ts`;
- Формат: `es` → `.mjs`;
- Валидация соответствия `src/` ↔ `package.json#exports`;
- Генерация типов: `.d.mts` через `rollup-plugin-dts` с исправлением алиасов;
- Внешние зависимости: корректно определяются с помощью `@mirta/workspace`.

✅ Автоматически добавляется в пакеты, сгенерированные через `create-mirta` с шаблоном "распространяемый модуль".

## 🛠 Фабрики конфигураций (для кастомизации)

Для полного контроля используйте прямые функции:

```ts
import { defineConfig, definePackageConfig } from '@mirta/rollup'

// Для проекта под контроллер
export default defineConfig({
  cwd: process.cwd(),
  external: [/^lodash/],
  envLoader: {
    prefix: 'APP_',
  },
})

// Для пакета
export default definePackageConfig({
  cwd: process.cwd(),
  input: 'src/main.ts',
  external: ['some-legacy-dep'],
})

```
### Преимущества
- Следуют стандартам сборки фреймворка Mirta;
- Позволяют расширять поведение по умолчанию;
- Идеальны для сложных проектов.

## 🔄 Архитектурная роль

Пакет обеспечивает **консистентность** и **предсказуемость** на всех уровнях экосистемы:

- Все пакеты фреймворка собираются с помощью `@mirta/rollup`;
- Генерируемые `create-mirta` пакеты используют конфигурации `@mirta/rollup/config` и `@mirta/rollup/config-package`, обеспечивая единый стандарт сборки для `wb-rules`.

Так формируется **замкнутая цепочка доверия**: инструмент, создающий проект, сам прошёл через тот же процесс, что и результат.
