vi.mock('node:fs/promises', () => ({
  access: vi.fn(),
}));

vi.mock('node:os', () => ({
  homedir: vi.fn(() => '/mocked/home'),
}));

vi.mock('@mirta/package', async (importOriginal) => {

  const actual = await importOriginal<typeof import('@mirta/package')>();
  return {
    toPosix: actual.toPosix,
  };

});

vi.mock('#errors/source-error', () => ({
  SourceError: {
    get: vi.fn((code: string, path: string) => new Error(`${code}: ${path}`)),
  },
}));

const fsPromises = await import('node:fs/promises');
const mockAccess = vi.mocked(fsPromises.access);

const { isExistsAsync, resolveSubpath } = await import('#utils/file-system');

describe('isExistsAsync', () => {

  beforeEach(() => {

    mockAccess.mockClear();

  });

  it('should return true when path exists', async () => {

    mockAccess.mockResolvedValue(undefined);

    const result = await isExistsAsync('/existing/path');

    expect(result).toBe(true);
    expect(mockAccess).toHaveBeenCalledWith('/existing/path');

  });

  it('should return false when path does not exist', async () => {

    mockAccess.mockRejectedValue(
      Object.assign(new Error('ENOENT'), { code: 'ENOENT' })
    );

    const result = await isExistsAsync('/non/existing/path');

    expect(result).toBe(false);

  });

  it('should throw on access denied', async () => {

    mockAccess.mockRejectedValue(
      Object.assign(new Error('EACCES'), { code: 'EACCES' })
    );

    await expect(isExistsAsync('/forbidden/path'))
      .rejects.toThrow('EACCES');

  });

});

describe('resolveSubpath', () => {

  it('should resolve relative path within root directory', () => {

    const result = resolveSubpath('/project', 'src/components');

    expect(result).toBe('src/components');

  });

  it('should resolve absolute target path within root', () => {

    const result = resolveSubpath('/project', '/project/src/utils');

    expect(result).toBe('src/utils');

  });

  it('should throw when path escapes root with ../', () => {

    expect(() => resolveSubpath('/project/app', '../../../etc/passwd')).toThrow('path.outsideRoot');

  });

  it('should throw when path contains ../ in the middle', () => {

    expect(() => resolveSubpath('/project', 'src/../../outside')).toThrow('path.outsideRoot');

  });

  it('should allow path that looks like escape but stays within root', () => {

    const result = resolveSubpath('/project', 'src/../lib');

    expect(result).toBe('lib');

  });

  it('should return empty string for root itself', () => {

    const result = resolveSubpath('/project', '/project');

    expect(result).toBe('');

  });

  it('should handle current directory reference', () => {

    const result = resolveSubpath('/project', './src/utils');

    expect(result).toBe('src/utils');

  });

  it('should convert backslashes to forward slashes (Windows)', () => {

    const result = resolveSubpath('/project', 'src\\components\\Button');

    expect(result).toBe('src/components/Button');

  });

  it('should resolve parent-relative path within outer rootDir boundary', () => {

    const result = resolveSubpath('/workspace/projects/app', '../../config/prod.json', '/workspace');

    expect(result).toBe('../../config/prod.json');

  });

  it('should resolve absolute path within outer rootDir boundary', () => {

    const result = resolveSubpath('/workspace/projects/app', '/workspace/config/prod.json', '/workspace');

    expect(result).toBe('../../config/prod.json');

  });

  it('should throw when path escapes outer rootDir boundary', () => {

    expect(() => resolveSubpath('/workspace/projects/app', '../../../etc/passwd', '/workspace'))
      .toThrow('path.outsideRoot');

  });

});
