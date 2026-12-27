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

const { expandHomeDir } = await import('#utils/file-system');

describe('expandHomeDir', () => {

  const originalPlatform = process.platform;

  afterEach(() => {

    Object.defineProperty(process, 'platform', {
      value: originalPlatform,
    });

  });

  it('should expand ~ to home directory on Unix', () => {

    Object.defineProperty(process, 'platform', { value: 'linux' });

    const result = expandHomeDir('~/.ssh/id_rsa');

    expect(result).toBe('/mocked/home/.ssh/id_rsa');
    expect(result).not.toContain('~');

  });

  it('should expand ~ to home directory on macOS', () => {

    Object.defineProperty(process, 'platform', { value: 'darwin' });

    const result = expandHomeDir('~/.ssh/config');

    expect(result).toBe('/mocked/home/.ssh/config');
    expect(result).not.toContain('~');

  });

  it('should not expand ~ on Windows', () => {

    Object.defineProperty(process, 'platform', { value: 'win32' });

    const result = expandHomeDir('~/.ssh/id_rsa');

    expect(result).toBe('~/.ssh/id_rsa');

  });

  it('should return path unchanged when not starting with ~', () => {

    const result = expandHomeDir('/absolute/path/file.txt');

    expect(result).toBe('/absolute/path/file.txt');

  });

  it('should handle ~ only (home directory itself)', () => {

    Object.defineProperty(process, 'platform', { value: 'linux' });

    const result = expandHomeDir('~');

    expect(result).not.toBe('~');
    expect(result).toBe('/mocked/home');

  });

  it('should not expand ~user syntax (different user home)', () => {

    Object.defineProperty(process, 'platform', { value: 'linux' });

    const result = expandHomeDir('~otheruser/documents');

    expect(result).toBe('~otheruser/documents');

  });

});
