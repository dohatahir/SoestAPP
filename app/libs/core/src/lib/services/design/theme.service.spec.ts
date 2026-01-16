import { TestBed } from '@angular/core/testing';
import { DesignConfigService } from './design-config.service';

describe('DesignConfigService', () => {
  beforeAll(() => {
    Object.defineProperty(window, 'matchMedia', {
      writable: true,
      value: vi.fn().mockImplementation((query: string) => ({
        matches: query.includes('dark'),
        media: query,
        onchange: null,
        addEventListener: vi.fn(),
        removeEventListener: vi.fn(),
        dispatchEvent: vi.fn(),
        addListener: vi.fn(),
        removeListener: vi.fn(),
      })),
    });
  });

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [DesignConfigService],
    });
  });

  afterEach(() => {
    vi.clearAllMocks();
  });

  it('should be created', () => {
    expect(TestBed.inject(DesignConfigService)).toBeTruthy();
  });

  it('should detect dark mode when prefers-color-scheme is dark', () => {
    vi.spyOn(window, 'matchMedia').mockImplementation((query: string) => ({
      matches: true,
      media: query,
      onchange: null,
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
      dispatchEvent: vi.fn(),
      addListener: vi.fn(),
      removeListener: vi.fn(),
    }));

    const service = TestBed.inject(DesignConfigService);
    expect(service.is('dark')).toBe(true);
  });

  it('should detect light mode when prefers-color-scheme is light', () => {
    vi.spyOn(window, 'matchMedia').mockImplementation((query: string) => ({
      matches: false,
      media: query,
      onchange: null,
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
      dispatchEvent: vi.fn(),
      addListener: vi.fn(),
      removeListener: vi.fn(),
    }));

    const service = TestBed.inject(DesignConfigService);
    expect(service.is('dark')).toBe(false);
  });

  describe('theme change handling', () => {
    it('should update isDarkMode$ when the media query changes to dark mode', () => {
      const listeners: { [key: string]: EventListener } = {};

      vi.spyOn(window, 'matchMedia').mockImplementation(
        (query: string): MediaQueryList => ({
          matches: false,
          media: query,
          onchange: null,
          addEventListener: (event: string, listener: EventListenerOrEventListenerObject) => {
            listeners[event] = listener as EventListener;
          },
          removeEventListener: vi.fn(),
          dispatchEvent: vi.fn(),
          addListener: vi.fn(),
          removeListener: vi.fn(),
        }),
      );

      const service = TestBed.inject(DesignConfigService);

      const isDarkModeValues: boolean[] = [];
      service.isDarkMode$.subscribe((value) => isDarkModeValues.push(value));

      (listeners['change'] as EventListener)({
        matches: true,
      } as MediaQueryListEvent);

      expect(isDarkModeValues).toEqual([false, true]);
    });

    it('should update isDarkMode$ when the media query changes to light mode', () => {
      const listeners: { [key: string]: EventListener } = {};

      vi.spyOn(window, 'matchMedia').mockImplementation(
        (query: string): MediaQueryList => ({
          matches: true,
          media: query,
          onchange: null,
          addEventListener: (event: string, listener: EventListenerOrEventListenerObject) => {
            listeners[event] = listener as EventListener;
          },
          removeEventListener: vi.fn(),
          dispatchEvent: vi.fn(),
          addListener: vi.fn(),
          removeListener: vi.fn(),
        }),
      );

      const isDarkModeValues: boolean[] = [];

      const service = TestBed.inject(DesignConfigService);
      service.isDarkMode$.subscribe((value) => isDarkModeValues.push(value));

      (listeners['change'] as EventListener)({
        matches: false,
      } as MediaQueryListEvent);

      expect(isDarkModeValues).toEqual([true, false]);
    });
  });
});
