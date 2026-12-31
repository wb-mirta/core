/**
 * @overview Юнит-тесты модуля управления подсветкой с @mirta/store (wb-rules 2.0).
 **/

import { useBacklight } from '#wbm/backlight';
import { useBacklightStore } from '#wbm/backlight-store';

describe('useBacklight (wb20)', () => {

  beforeEach(() => {

    vi.useFakeTimers();
    const store = useBacklightStore();
    store.setMode('day');
    store.setBrightness(100);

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

    backlight.nextMode();
    expect(backlight.mode).toBe('evening');

    vi.advanceTimersByTime(600);
    expect(backlight.brightness).toBe(40);
    expect(onBrightnessChange).toHaveBeenLastCalledWith(40);

    backlight.nextMode();
    vi.advanceTimersByTime(300);
    expect(backlight.mode).toBe('night');
    expect(backlight.brightness).toBe(10);
    expect(onBrightnessChange).toHaveBeenLastCalledWith(10);

    backlight.nextMode();
    vi.advanceTimersByTime(900);
    expect(backlight.mode).toBe('day');
    expect(backlight.brightness).toBe(100);
    expect(onBrightnessChange).toHaveBeenLastCalledWith(100);

  });

});
