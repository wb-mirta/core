# @mirta/config

Configuration resolver with built-in defaults for Mirta Framework.

> [!NOTE]
> ⚠️ This package is part of Mirta's internal infrastructure. It is usually not used directly.

## Features

- **Zero-config defaults**: Provides built-in SSH connection, build target, and deployment mappings out of the box.
- **Cascading monorepo resolution**: Automatically merges root and package-level `mirta.config.json` files (`defaultConfig` ← `rootConfig` ← `localConfig`).
- **Type-safe schema**: Exports `defineConfig` helper, target constants (`TARGET_WB20`, `TARGET_WB30`), and full TypeScript definitions (`MirtaConfig`, `BuildConfig`, `DeployConfig`, etc.).

## Usage

### Defining Configuration

```ts
import { defineConfig } from '@mirta/config';

export default defineConfig({
  connections: {
    default: '\${WB_CONN_SECRET}',
  },
  build: {
    target: 'wb30',
  },
});
```

### Build Target (`build.target`)

The `build.target` field specifies the target controller rule engine (`"wb20"` by default, or `"wb30"` for `wb-rules 3.0` / QuickJS). When `"target": "wb30"` is set:

1. `@mirta/rollup` switches the output directory from `dist/es5` to `dist/wb30` and disables Babel transpilation (ensure your `tsconfig.json` specifies a modern `compilerOptions.target`, such as `"ESNext"`).
2. The `default` deploy profile automatically switches its mappings to `["wb30"]` (`dist/wb30/...`), unless `deploy.profiles.default.mappings` is explicitly overridden in your configuration.

### Resolving Configuration

```ts
import { resolveConfigAsync } from '@mirta/config';

const { config, userConfig } = await resolveConfigAsync(process.cwd());
```
