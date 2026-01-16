import { vi } from 'vitest';
import { getTestBed } from '@angular/core/testing';
import '@analogjs/vitest-angular/setup-zone';
import { Directive } from '@angular/core';
import { BrowserTestingModule, platformBrowserTesting } from '@angular/platform-browser/testing';

getTestBed().initTestEnvironment(BrowserTestingModule, platformBrowserTesting());

process.env.TZ = 'UTC';

Object.defineProperty(window, 'CSS', {
  value: {
    supports: () => true,
  },
});

Object.defineProperty(window, 'matchMedia', {
  writable: true,
  value: vi.fn().mockImplementation((query) => ({
    matches: false,
    media: query,
    onchange: null,
    addListener: vi.fn(),
    removeListener: vi.fn(),
    addEventListener: vi.fn(),
    removeEventListener: vi.fn(),
    dispatchEvent: vi.fn(),
  })),
});

// eslint-disable-next-line @typescript-eslint/no-empty-function
window.URL.createObjectURL = function () {} as never;

@Directive({
  selector: '[libViewTransition]',
})
export class MockViewTransitionDirective {}

vi.mock(
  './libs/ui/src/lib/directives/ionic-view-transition-strategy/view-transition.directive.ts',
  async (importOriginal) => {
    const actual =
      await importOriginal<
        typeof import('./libs/ui/src/lib/directives/ionic-view-transition-strategy/view-transition.directive.ts')
      >();
    return {
      ...actual,
      ViewTransitionDirective: MockViewTransitionDirective,
    };
  },
);
