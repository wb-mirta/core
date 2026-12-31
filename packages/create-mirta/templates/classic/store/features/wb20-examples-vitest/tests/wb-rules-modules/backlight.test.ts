/**
 * @overview Юнит-тесты модуля управления подсветкой с профилями из @mirta/store (wb-rules 2.0).
 *
 **/
import { useBacklight } from '#wbm/backlight';
import { useBacklightStore } from '#wbm/backlight-store';

describe('useBacklight (wb20)', () => {

  beforeEach(() => {

    vi.useFakeTimers();

    const store = useBacklightStore();
    store.setLevel('day', 100);
    store.setLevel('evening', 40);
    store.setLevel('night', 10);
    store.setTransition(5, 50);

  });

  afterEach(() => {

    vi.useRealTimers();

  });

  it('should start in day mode with 100% brightness', () => {

    const backlight = useBacklight();

    expect(backlight.mode).toBe('day');
    expect(backlight.brightness).toBe(100);

  });

  it('should smoothly transition to evening mode and cycle back to day', () => {

    const onBrightnessChange = vi.fn();
    const backlight = useBacklight({ onBrightnessChange });

    // day (100%) -> evening (40%): 12 шагов по 5% * 50 мс = 600 мс
    backlight.nextMode();
    expect(backlight.mode).toBe('evening');

    vi.advanceTimersByTime(600);
    expect(backlight.brightness).toBe(40);
    expect(onBrightnessChange).toHaveBeenLastCalledWith(40);

    // evening (40%) -> night (10%): 6 шагов по 5% * 50 мс = 300 мс
    backlight.nextMode();
    vi.advanceTimersByTime(300);
    expect(backlight.mode).toBe('night');
    expect(backlight.brightness).toBe(10);
    expect(onBrightnessChange).toHaveBeenLastCalledWith(10);

    // night (10%) -> day (100%): 18 шагов по 5% * 50 мс = 900 мс
    backlight.nextMode();
    vi.advanceTimersByTime(900);
    expect(backlight.mode).toBe('day');
    expect(backlight.brightness).toBe(100);
    expect(onBrightnessChange).toHaveBeenLastCalledWith(100);

  });

  it('should apply custom profile levels and transition settings from store', () => {

    const store = useBacklightStore();
    store.setLevel('evening', 60);
    store.setTransition(10, 25);

    const backlight = useBacklight();

    // day (100%) -> evening (60%): 4 шага по 10% * 25 мс = 100 мс
    backlight.setMode('evening');
    vi.advanceTimersByTime(100);

    expect(backlight.brightness).toBe(60);

  });

});
