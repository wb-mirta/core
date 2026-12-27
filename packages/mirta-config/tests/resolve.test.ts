import { resolve } from 'node:path';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { DEFAULT_CONFIG_FILE } from '#constants';
import { SourceError } from '#errors/source-error';
import defaultConfig from '#default';
import { resolveConfigAsync } from '#resolve';

const mocks = vi.hoisted(() => ({
  readConfigAsync: vi.fn(),
  resolveMonorepoContextAsync: vi.fn(),
}));

vi.mock('#config', async (importOriginal) => {

  const actual = await importOriginal<typeof import('#config')>();
  return {
    ...actual,
    readConfigAsync: mocks.readConfigAsync,
  };

});

vi.mock('@mirta/workspace', () => ({
  resolveMonorepoContextAsync: mocks.resolveMonorepoContextAsync,
}));

describe('resolveConfigAsync', () => {

  const workspaceRoot = resolve('/workspace');
  const packageDir = resolve('/workspace/projects/controller-a');

  beforeEach(() => {

    vi.clearAllMocks();

  });

  it('returns default config when no user config exists in single project', async () => {

    mocks.resolveMonorepoContextAsync.mockResolvedValue({ rootDir: workspaceRoot });
    mocks.readConfigAsync.mockResolvedValue(undefined);

    const result = await resolveConfigAsync(workspaceRoot);

    expect(mocks.resolveMonorepoContextAsync).toHaveBeenCalledWith(workspaceRoot);
    expect(mocks.readConfigAsync).toHaveBeenCalledTimes(1);
    expect(mocks.readConfigAsync).toHaveBeenCalledWith(workspaceRoot, DEFAULT_CONFIG_FILE);

    expect(result.userConfig).toBeUndefined();
    expect(result.config).toEqual(defaultConfig);
    // Убеждаемся, что вернулась копия, а не ссылка на синглтон
    expect(result.config).not.toBe(defaultConfig);

  });

  it('merges root and local configs in monorepo with local priority', async () => {

    mocks.resolveMonorepoContextAsync.mockResolvedValue({ rootDir: workspaceRoot });

    mocks.readConfigAsync.mockImplementation((dir: string) => {

      if (dir === workspaceRoot) {

        return {
          connections: {
            default: 'ssh://root@192.168.1.10',
            shared: 'ssh://root@192.168.1.20',
          },
          build: {
            target: 'wb20',
          },
          deploy: {
            profiles: {
              default: {
                mappings: ['wb-rules-es5', 'templates'],
              },
            },
          },
        };

      }

      if (dir === packageDir) {

        return {
          connections: {
            default: 'ssh://root@192.168.1.50',
          },
          build: {
            target: 'wb30',
          },
          deploy: {
            profiles: {
              default: {
                // Массив должен перезаписаться целиком, а не склеиться
                mappings: ['wb-rules-wb30'],
              },
            },
          },
        };

      }

      return undefined;

    });

    const result = await resolveConfigAsync(packageDir);

    expect(mocks.readConfigAsync).toHaveBeenCalledTimes(2);
    expect(mocks.readConfigAsync).toHaveBeenNthCalledWith(1, workspaceRoot, DEFAULT_CONFIG_FILE);
    expect(mocks.readConfigAsync).toHaveBeenNthCalledWith(2, packageDir, DEFAULT_CONFIG_FILE);

    expect(result.userConfig).toEqual({
      connections: {
        default: 'ssh://root@192.168.1.50',
        shared: 'ssh://root@192.168.1.20',
      },
      build: {
        target: 'wb30',
      },
      deploy: {
        profiles: {
          default: {
            mappings: ['wb-rules-wb30'],
          },
        },
      },
    });

    expect(result.config.build?.target).toBe('wb30');
    expect(result.config.connections?.default).toBe('ssh://root@192.168.1.50');
    expect(result.config.connections?.shared).toBe('ssh://root@192.168.1.20');
    expect(result.config.deploy?.profiles?.default.mappings).toEqual(['wb-rules-wb30']);

  });

  it('uses only root config when package has no local config', async () => {

    mocks.resolveMonorepoContextAsync.mockResolvedValue({ rootDir: workspaceRoot });

    mocks.readConfigAsync.mockImplementation((dir: string) => {

      if (dir === workspaceRoot) {

        return {
          build: { target: 'wb30' },
        };

      }
      return undefined;

    });

    const result = await resolveConfigAsync(packageDir);

    expect(result.userConfig).toEqual({ build: { target: 'wb30' } });
    expect(result.config.build?.target).toBe('wb30');

  });

  it('skips workspace resolution when rootDir option is provided explicitly', async () => {

    mocks.readConfigAsync.mockResolvedValue(undefined);

    await resolveConfigAsync(packageDir, { rootDir: workspaceRoot });

    expect(mocks.resolveMonorepoContextAsync).not.toHaveBeenCalled();
    expect(mocks.readConfigAsync).toHaveBeenCalledTimes(2);

  });

  it('reads custom configPath in cwd while still reading default config from rootDir', async () => {

    mocks.readConfigAsync.mockImplementation((dir: string, file: string) => {

      if (dir === workspaceRoot && file === DEFAULT_CONFIG_FILE)
        return { connections: { shared: 'ssh://root@10.0.0.1' } };

      if (dir === packageDir && file === 'mirta.custom.json')
        return { build: { target: 'wb30' } };

      return undefined;

    });

    const result = await resolveConfigAsync(packageDir, {
      rootDir: workspaceRoot,
      configPath: 'mirta.custom.json',
    });

    expect(result.userConfig).toEqual({
      connections: { shared: 'ssh://root@10.0.0.1' },
      build: { target: 'wb30' },
    });

  });

  it('throws SourceError when explicit configPath is not found', async () => {

    mocks.readConfigAsync.mockResolvedValue(undefined);

    await expect(
      resolveConfigAsync(packageDir, {
        rootDir: workspaceRoot,
        configPath: 'missing.config.json',
      })
    ).rejects.toThrow(SourceError);

  });

});
