/**
 * @overview Юнит-тесты модуля управления подсветкой (wb-rules 3.0, async/await).
 **/

import { useBacklight } from '#wbm/backlight';

describe('useBacklight (wb30)', () => {

  beforeEach(() => {

    vi.stubGlobal('sleep', vi.fn().mockResolvedValue(undefined));

  });

  afterEach(() => {

    vi.unstubAllGlobals();

  });

  it('should start in day mode with 100% brightness', () => {

    const backlight = useBacklight();

    expect(backlight.mode).toBe('day');
    expect(backlight.brightness).toBe(100);

  });

  it('should smoothly transition to evening mode and cycle back to day', async () => {

    const onBrightnessChange = vi.fn();
    const backlight = useBacklight({ onBrightnessChange });

    await backlight.nextModeAsync();
    expect(backlight.mode).toBe('evening');
    expect(backlight.brightness).toBe(40);
    expect(onBrightnessChange).toHaveBeenLastCalledWith(40);

    await backlight.nextModeAsync();
    expect(backlight.mode).toBe('night');
    expect(backlight.brightness).toBe(10);
    expect(onBrightnessChange).toHaveBeenLastCalledWith(10);

    await backlight.nextModeAsync();
    expect(backlight.mode).toBe('day');
    expect(backlight.brightness).toBe(100);
    expect(onBrightnessChange).toHaveBeenLastCalledWith(100);

  });

});
