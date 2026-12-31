/**
 * @overview Юнит-тесты модуля управления подсветкой с @mirta/store (wb-rules 3.0).
 **/

import { useBacklight } from '#wbm/backlight';
import { useBacklightStore } from '#wbm/backlight-store';

describe('useBacklight (wb30)', () => {

  beforeEach(() => {

    vi.stubGlobal('sleep', vi.fn().mockResolvedValue(undefined));
    const store = useBacklightStore();
    store.setMode('day');
    store.setBrightness(100);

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
