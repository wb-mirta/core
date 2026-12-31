/**
 * @overview Юнит-тесты модуля управления подсветкой с профилями из @mirta/store (wb-rules 3.0).
 *
 **/
import { useBacklight } from '#wbm/backlight';
import { useBacklightStore } from '#wbm/backlight-store';

describe('useBacklight (wb30)', () => {

  beforeEach(() => {

    vi.stubGlobal('sleep', vi.fn().mockResolvedValue(undefined));

    const store = useBacklightStore();
    store.setLevel('day', 100);
    store.setLevel('evening', 40);
    store.setLevel('night', 10);
    store.setTransition(5, 50);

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

  it('should apply custom profile levels and transition settings from store', async () => {

    const store = useBacklightStore();
    store.setLevel('evening', 60);
    store.setTransition(10, 25);

    const backlight = useBacklight();

    await backlight.setModeAsync('evening');

    expect(backlight.brightness).toBe(60);
    // 4 шага по 10% (100 -> 90 -> 80 -> 70 -> 60) с задержкой 25 мс
    expect(sleep).toHaveBeenCalledTimes(4);
    expect(sleep).toHaveBeenLastCalledWith(25);

  });

});
