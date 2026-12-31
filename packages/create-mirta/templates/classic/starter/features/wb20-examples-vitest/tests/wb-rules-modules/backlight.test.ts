/**
 * @overview Юнит-тесты модуля управления подсветкой (wb-rules 2.0, таймеры).
 **/

import { useBacklight } from '#wbm/backlight';

describe('useBacklight (wb20)', () => {

  beforeEach(() => {

    vi.useFakeTimers();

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

});
