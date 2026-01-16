import { BehaviorSubject, fromEventPattern, map } from 'rxjs';

export type ThemeName = 'light' | 'dark';

export type PerTheme<T> = {
  light: T;
  dark: T;
};

export function selectByTheme<T>(theme: ThemeName, options: PerTheme<T>): T {
  return options[theme];
}

export function mapPerTheme<A, B>(theme: PerTheme<A>, map: (theme: A) => B): PerTheme<B> {
  return {
    light: map(theme.light),
    dark: map(theme.dark),
  };
}

const isDarkModeQuery = '(prefers-color-scheme: dark)';

export function detectTheme(): ThemeName {
  const isDark = globalThis.matchMedia?.(isDarkModeQuery)?.matches ?? false;
  return isDark ? 'dark' : 'light';
}

export function detectTheme$(): BehaviorSubject<ThemeName> {
  if (globalThis.matchMedia) {
    const isDarkQuery = globalThis.matchMedia(isDarkModeQuery);

    const themeName$ = fromEventPattern<MediaQueryListEvent>(
      (listener) => isDarkQuery.addEventListener('change', listener),
      (listener) => isDarkQuery.removeEventListener('change', listener),
    ).pipe(map((evt) => (evt.matches ? 'dark' : 'light')));

    const value$ = new BehaviorSubject<ThemeName>(isDarkQuery.matches ? 'dark' : 'light');
    themeName$.subscribe(value$);
    return value$;
  } else {
    return new BehaviorSubject<ThemeName>('light');
  }
}
