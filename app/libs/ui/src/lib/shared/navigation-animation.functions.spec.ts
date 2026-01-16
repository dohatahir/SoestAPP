import { createAnimation } from '@ionic/angular/standalone';
import { iosTransitionAnimation } from '@ionic/angular/standalone';
import { DeviceService } from '@sw-code/urbo-core';
import { viewTransitionAnimationStrategy } from './navigation-animation.functions';
import { Mock } from 'vitest';

vi.mock('@ionic/angular/standalone', () => ({
  iosTransitionAnimation: vi.fn(),
  createAnimation: vi.fn(),
}));

vi.mock('@sw-code/urbo-core', () => ({
  DeviceService: {
    isIOS: vi.fn(),
    isNativePlatform: vi.fn(),
  },
}));

describe('viewTransitionAnimationStrategy', () => {
  let baseEl: HTMLElement;
  let opts: any;
  let mockAnimation: {
    onFinish: Mock;
  };

  beforeEach(() => {
    vi.clearAllMocks();

    opts = {
      baseEl: document.createElement('div'),
      direction: 'forward',
      enteringEl: document.createElement('div'),
      leavingEl: document.createElement('div'),
    };

    mockAnimation = {
      onFinish: vi.fn().mockReturnThis(),
    };

    (createAnimation as Mock).mockReturnValue(mockAnimation);
    (iosTransitionAnimation as Mock).mockReturnValue({});

    baseEl = document.createElement('div');
  });

  test('should use iosTransitionAnimation when direction is forward', () => {
    opts.direction = 'forward';

    viewTransitionAnimationStrategy(baseEl, opts);

    expect(iosTransitionAnimation).toHaveBeenCalledWith(baseEl, opts);
    expect(createAnimation).not.toHaveBeenCalled();
  });

  test('should use iosTransitionAnimation when not iOS', () => {
    opts.direction = 'back';
    (DeviceService.isIOS as Mock).mockReturnValue(false);

    viewTransitionAnimationStrategy(baseEl, opts);

    expect(iosTransitionAnimation).toHaveBeenCalledWith(baseEl, opts);
    expect(createAnimation).not.toHaveBeenCalled();
  });

  test('should use iosTransitionAnimation when on native iOS', () => {
    opts.direction = 'back';
    (DeviceService.isIOS as Mock).mockReturnValue(true);
    (DeviceService.isNativePlatform as Mock).mockReturnValue(true);

    viewTransitionAnimationStrategy(baseEl, opts);

    expect(iosTransitionAnimation).toHaveBeenCalledWith(baseEl, opts);
    expect(createAnimation).not.toHaveBeenCalled();
  });

  test('should create custom animation for back navigation on non-native iOS', () => {
    opts.direction = 'back';
    (DeviceService.isIOS as Mock).mockReturnValue(true);
    (DeviceService.isNativePlatform as Mock).mockReturnValue(false);

    viewTransitionAnimationStrategy(baseEl, opts);

    expect(createAnimation).toHaveBeenCalled();
    expect(iosTransitionAnimation).not.toHaveBeenCalled();
    expect(opts.enteringEl.classList.contains('navigation-entering-element')).toBeTruthy();
    expect(opts.leavingEl?.classList.contains('navigation-leaving-element')).toBeTruthy();
  });

  test('should remove classes when custom animation finishes', () => {
    opts.direction = 'back';
    (DeviceService.isIOS as Mock).mockReturnValue(true);
    (DeviceService.isNativePlatform as Mock).mockReturnValue(false);

    viewTransitionAnimationStrategy(baseEl, opts);

    const onFinishCallback = mockAnimation.onFinish.mock.calls[0][0];

    opts.enteringEl.classList.add('navigation-entering-element');
    opts.leavingEl?.classList.add('navigation-leaving-element');

    onFinishCallback();

    expect(opts.enteringEl.classList.contains('navigation-entering-element')).toBeFalsy();
    expect(opts.leavingEl?.classList.contains('navigation-leaving-element')).toBeFalsy();
  });

  test('should handle null leavingEl gracefully', () => {
    opts.direction = 'back';
    opts.leavingEl = undefined;
    (DeviceService.isIOS as Mock).mockReturnValue(true);
    (DeviceService.isNativePlatform as Mock).mockReturnValue(false);

    viewTransitionAnimationStrategy(baseEl, opts);

    expect(createAnimation).toHaveBeenCalled();
    expect(iosTransitionAnimation).not.toHaveBeenCalled();
    expect(opts.enteringEl.classList.contains('navigation-entering-element')).toBeTruthy();

    expect(() => {
      const onFinishCallback = mockAnimation.onFinish.mock.calls[0][0];
      onFinishCallback();
    }).not.toThrow();
  });
});
