import { resolve } from 'node:path';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { DEFAULT_CONFIG_FILE, TARGET_WB20, TARGET_WB30 } from '#constants';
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

  it('returns deep clone of default config when no user config exists in single project', async () => {

    mocks.resolveMonorepoContextAsync.mockResolvedValue({ rootDir: workspaceRoot });
    mocks.readConfigAsync.mockResolvedValue(undefined);

    const result = await resolveConfigAsync(workspaceRoot);

    expect(mocks.resolveMonorepoContextAsync).toHaveBeenCalledWith(workspaceRoot);
    expect(mocks.readConfigAsync).toHaveBeenCalledTimes(1);

    expect(mocks.readConfigAsync).toHaveBeenCalledWith(
      workspaceRoot,
      DEFAULT_CONFIG_FILE,
      workspaceRoot
    );

    expect(result.userConfig).toBeUndefined();
    expect(result.config).toEqual(defaultConfig);
    expect(result.config).not.toBe(defaultConfig);
    expect(result.config.deploy?.profiles?.default).not.toBe(
      defaultConfig.deploy?.profiles?.default
    );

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
            target: TARGET_WB20,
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
            target: TARGET_WB30,
          },
          deploy: {
            profiles: {
              default: {
                mappings: [TARGET_WB30],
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
    expect(mocks.readConfigAsync).toHaveBeenNthCalledWith(2, packageDir, DEFAULT_CONFIG_FILE, workspaceRoot);

    expect(result.userConfig).toEqual({
      connections: {
        default: 'ssh://root@192.168.1.50',
        shared: 'ssh://root@192.168.1.20',
      },
      build: {
        target: TARGET_WB30,
      },
      deploy: {
        profiles: {
          default: {
            mappings: [TARGET_WB30],
          },
        },
      },
    });

    expect(result.config.build?.target).toBe(TARGET_WB30);
    expect(result.config.connections?.default).toBe('ssh://root@192.168.1.50');
    expect(result.config.connections?.shared).toBe('ssh://root@192.168.1.20');
    expect(result.config.deploy?.profiles?.default?.mappings).toEqual([TARGET_WB30]);

  });

  it('uses only root config when package has no local config', async () => {

    mocks.resolveMonorepoContextAsync.mockResolvedValue({ rootDir: workspaceRoot });

    mocks.readConfigAsync.mockImplementation((dir: string) => {

      if (dir === workspaceRoot)
        return { build: { target: TARGET_WB30 } };

      return undefined;

    });

    const result = await resolveConfigAsync(packageDir);

    expect(result.userConfig).toEqual({ build: { target: TARGET_WB30 } });
    expect(result.config.build?.target).toBe(TARGET_WB30);

  });

  it('skips workspace resolution when rootDir option is provided explicitly', async () => {

    mocks.readConfigAsync.mockResolvedValue(undefined);

    await resolveConfigAsync(packageDir, { rootDir: workspaceRoot });

    expect(mocks.resolveMonorepoContextAsync).not.toHaveBeenCalled();
    expect(mocks.readConfigAsync).toHaveBeenCalledTimes(2);

  });

  it('prefers local configPath in cwd over same-named file in rootDir without merging default config', async () => {

    mocks.readConfigAsync.mockImplementation((dir: string, file: string) => {

      if (dir === workspaceRoot && file === DEFAULT_CONFIG_FILE)
        return { connections: { shared: 'ssh://root@10.0.0.1' } };

      if (dir === workspaceRoot && file === 'config/prod.json')
        return { connections: { prod: 'ssh://root@10.0.0.2' }, build: { target: TARGET_WB20 } };

      if (dir === packageDir && file === 'config/prod.json')
        return { build: { target: TARGET_WB30 } };

      return undefined;

    });

    const result = await resolveConfigAsync(packageDir, {
      rootDir: workspaceRoot,
      configPath: 'config/prod.json',
    });

    // Читается только packageDir/config/prod.json с границей workspaceRoot
    expect(mocks.readConfigAsync).toHaveBeenCalledTimes(1);
    expect(mocks.readConfigAsync).toHaveBeenCalledWith(packageDir, 'config/prod.json', workspaceRoot);
    expect(result.userConfig).toEqual({ build: { target: TARGET_WB30 } });
    expect(result.config.connections).toEqual(defaultConfig.connections);

  });

  it('falls back to configPath in rootDir when not found in cwd', async () => {

    mocks.readConfigAsync.mockImplementation((dir: string, file: string) => {

      if (dir === workspaceRoot && file === 'config/prod.json')
        return { connections: { prod: 'ssh://root@10.0.0.2' } };

      return undefined;

    });

    const result = await resolveConfigAsync(packageDir, {
      rootDir: workspaceRoot,
      configPath: 'config/prod.json',
    });

    expect(mocks.readConfigAsync).toHaveBeenCalledTimes(2);
    expect(mocks.readConfigAsync).toHaveBeenNthCalledWith(1, packageDir, 'config/prod.json', workspaceRoot);
    expect(mocks.readConfigAsync).toHaveBeenNthCalledWith(2, workspaceRoot, 'config/prod.json');
    expect(result.userConfig).toEqual({ connections: { prod: 'ssh://root@10.0.0.2' } });

  });

  it('throws SourceError when explicit configPath is empty string', async () => {

    await expect(
      resolveConfigAsync(packageDir, {
        rootDir: workspaceRoot,
        configPath: '   ',
      })
    ).rejects.toThrow(SourceError);

    expect(mocks.readConfigAsync).not.toHaveBeenCalled();

  });

  it('switches default deploy profile mappings to wb30 when build.target is wb30', async () => {

    mocks.resolveMonorepoContextAsync.mockResolvedValue({ rootDir: workspaceRoot });

    mocks.readConfigAsync.mockImplementation((dir: string) => {

      if (dir === workspaceRoot)
        return { build: { target: TARGET_WB30 } };

      return undefined;

    });

    const result = await resolveConfigAsync(packageDir);

    expect(result.config.build?.target).toBe(TARGET_WB30);
    expect(result.config.deploy?.profiles?.default?.mappings).toEqual([TARGET_WB30]);

  });

  it('preserves explicit default profile mappings when build.target is wb30', async () => {

    mocks.resolveMonorepoContextAsync.mockResolvedValue({ rootDir: workspaceRoot });

    mocks.readConfigAsync.mockImplementation((dir: string) => {

      if (dir === packageDir) {

        return {
          build: { target: TARGET_WB30 },
          deploy: {
            profiles: {
              default: {
                mappings: ['custom-mapping'],
              },
            },
          },
        };

      }

      return undefined;

    });

    const result = await resolveConfigAsync(packageDir);

    expect(result.config.deploy?.profiles?.default?.mappings).toEqual(['custom-mapping']);

  });

  it('switches default deploy profile mappings to wb30 when custom profiles omit default', async () => {

    mocks.resolveMonorepoContextAsync.mockResolvedValue({ rootDir: workspaceRoot });

    mocks.readConfigAsync.mockImplementation((dir: string) => {

      if (dir === packageDir) {

        return {
          build: { target: TARGET_WB30 },
          deploy: {
            profiles: {
              prod: {
                connection: 'prod',
              },
            },
          },
        };

      }

      return undefined;

    });

    const result = await resolveConfigAsync(packageDir);

    expect(result.config.deploy?.profiles?.default?.mappings).toEqual([TARGET_WB30]);

  });

  it('switches default deploy profile mappings to wb30 when explicit configPath sets target wb30', async () => {

    mocks.readConfigAsync.mockImplementation((dir: string, file: string) => {

      if (dir === packageDir && file === 'config/wb30.json')
        return { build: { target: TARGET_WB30 } };

      return undefined;

    });

    const result = await resolveConfigAsync(packageDir, {
      rootDir: workspaceRoot,
      configPath: 'config/wb30.json',
    });

    expect(result.config.build?.target).toBe(TARGET_WB30);
    expect(result.config.deploy?.profiles?.default?.mappings).toEqual([TARGET_WB30]);

  });

});
