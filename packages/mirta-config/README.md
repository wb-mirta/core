# @mirta/config

Configuration resolver with built-in defaults for Mirta Framework.

> [!NOTE]
> ⚠️ This package is part of Mirta's internal infrastructure. It is usually not used directly.

## Features

- **Zero-config defaults**: Provides built-in SSH connection, build target, and deployment mappings out of the box.
- **Type-safe schema**: Exports `defineConfig` helper and full TypeScript definitions (`MirtaConfig`, `BuildConfig`, `DeployConfig`, etc.).

## Usage

### Defining Configuration

```ts
import { defineConfig } from '@mirta/config';

export default defineConfig({
  connections: {
    default: '\${WB_CONN_SECRET}',
  },
  build: {
    target: 'wb20',
  },
});
```

### Resolving Configuration

```ts
import { resolveConfigAsync } from '@mirta/config';

const { config, userConfig } = await resolveConfigAsync(process.cwd());
```
