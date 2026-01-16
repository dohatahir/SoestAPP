import { inject, Injectable, InjectionToken } from '@angular/core';
import {
  AnimationConfig,
  ColorConfig,
  ComponentStyleConfig,
  DesignConfig,
  OpacityConfig,
  ShadowConfig,
  SpacingConfig,
  ThemeConfig,
  TypographyConfig,
  ZIndexConfig,
} from '../../interfaces/design-config.interface';
import {
  ACCENT_VAR_MAP,
  ANIMATION_VAR_MAP,
  BACKGROUND_VAR_MAP,
  BORDER_RADIUS_VAR_MAP,
  COLOR_VAR_MAP,
  DEFAULT_DESIGN_CONFIG,
  FOREGROUND_VAR_MAP,
  OPACITY_VAR_MAP,
  SHADOW_VAR_MAP,
  SPACING_VAR_MAP,
  TRANSITION_VAR_MAP,
  TYPOGRAPHY_SIZE_VAR_MAP,
  TYPOGRAPHY_WEIGHT_VAR_MAP,
  Z_INDEX_VAR_MAP,
} from './design-config-vars';
import { DeepPartial } from '../../util/types';
import { detectTheme$, mapPerTheme, PerTheme, selectByTheme, ThemeName } from './theme';
import { BehaviorSubject, map, Observable } from 'rxjs';

export const DESIGN_CONFIG = new InjectionToken<DeepPartial<DesignConfig>>('DESIGN_CONFIG');

@Injectable({
  providedIn: 'root',
})
export class DesignConfigService {
  private readonly config: DesignConfig;
  private readonly customConfig: DeepPartial<DesignConfig> | null = inject(DESIGN_CONFIG, {
    optional: true,
  });
  public readonly themeName$: BehaviorSubject<ThemeName>;
  public readonly isDarkMode$: Observable<boolean>;

  constructor() {
    this.config = this.applyOverrides(DEFAULT_DESIGN_CONFIG, this.customConfig || {});
    this.injectFontFaces();
    this.themeName$ = detectTheme$();

    this.applyConfigToCssVariables();
    this.themeName$.subscribe(() => {
      this.applyConfigToCssVariables();
    });

    this.isDarkMode$ = this.themeName$.pipe(map((name) => name === 'dark'));
  }

  init(): Promise<void> {
    this.injectFontFaces();
    this.applyConfigToCssVariables();
    return Promise.resolve();
  }

  public themeName(): ThemeName {
    return this.themeName$.value;
  }

  public is(name: ThemeName): boolean {
    return this.themeName() === name;
  }

  public select<T>(options: PerTheme<T>): T {
    return selectByTheme(this.themeName(), options);
  }

  public selectNullable<T>(options: PerTheme<T> | undefined): T | undefined {
    return options && selectByTheme(this.themeName(), options);
  }

  public field<B>(map: (theme: ThemeConfig) => B): PerTheme<B> {
    return mapPerTheme(this.getThemes(), map);
  }

  getTheme(): ThemeConfig {
    return this.select(this.getThemes());
  }

  getThemes(): PerTheme<ThemeConfig> {
    return { dark: this.config.dark, light: this.config.light };
  }

  getColors(): ColorConfig {
    return this.getTheme().colors;
  }

  getTypography(): TypographyConfig {
    const themeTypography = this.config.common.typography;

    return {
      ...themeTypography,
      fontPaths: this.config.common?.typography?.fontPaths || {},
    };
  }

  getComponentStyles(): ComponentStyleConfig {
    return this.config.common.components;
  }

  getSpacing(): SpacingConfig {
    return this.config.common.spacing;
  }

  private applyOverrides<T>(base: T, override: object): T {
    const merged = { ...base };

    const outObj = merged as unknown as Record<string, unknown>;
    const tgtObj = base as unknown as Record<string, unknown>;
    const srcObj = override as unknown as Record<string, unknown>;

    for (const key in srcObj) {
      const srcVal = srcObj[key];
      const tgtVal = tgtObj[key];

      if (isPlainObject(srcVal) && isPlainObject(tgtVal)) {
        outObj[key] = this.applyOverrides(tgtVal, srcVal);
      } else if (srcVal !== undefined) {
        outObj[key] = srcVal;
      }
    }

    return merged;
  }

  private injectFontFaces(): void {
    const paths = this.config.common?.typography?.fontPaths;
    if (!paths || document.getElementById('design-config-fontfaces')) {
      return;
    }

    const faceRules = this.createFontFaceRules(paths);
    if (faceRules.length === 0) {
      return;
    }

    this.appendFontFaceStyles(faceRules);
  }

  private createFontFaceRules(paths: Record<string, string>): string[] {
    const { contentFont, mainFont, mapFont } = this.config.common.typography;
    const extractFamily = (s?: string) => (s ?? '').split(',')[0].replace(/['"]/g, '').trim();

    const contentFam = extractFamily(contentFont);
    const mainFam = extractFamily(mainFont);
    const mapFam = extractFamily(mapFont);

    return Object.entries(paths).reduce<string[]>((rules, [key, url]) => {
      if (!url) return rules;

      if (/^mapfont/i.test(key) && !mapFam) return rules;

      rules.push(this.buildFontFaceRule(key, url, contentFam, mainFam, mapFam));
      return rules;
    }, []);
  }

  private buildFontFaceRule(
    key: string,
    url: string,
    contentFam: string,
    mainFam: string,
    mapFam: string,
  ): string {
    const low = key.toLowerCase();
    let family = mainFam;
    if (low.startsWith('contentfont')) family = contentFam;
    else if (low.startsWith('mapfont')) family = mapFam;

    if (!family) return '';

    const fmt = this.determineFormat(url);

    return `
      @font-face {
        font-family: '${family}';
        font-style: normal;
        font-weight: 100 1000;
        font-stretch: 100%;
        font-display: swap;
        src: url('${url}') format('${fmt}');
      }
    `;
  }

  private determineFormat(url: string): string {
    if (url.endsWith('.woff2')) return 'woff2';
    if (url.endsWith('.woff')) return 'woff';
    if (url.endsWith('.ttf')) return 'truetype';
    if (url.endsWith('.otf')) return 'opentype';
    return '';
  }

  private appendFontFaceStyles(faceRules: string[]): void {
    try {
      const styleEl = document.createElement('style');
      styleEl.id = 'design-config-fontfaces';
      styleEl.textContent = faceRules.join('\n');
      document.head.appendChild(styleEl);
    } catch (error) {
      console.error('Failed to inject font faces:', error);
    }
  }

  private applyConfigToCssVariables(): void {
    const root = document.documentElement;
    const colors = this.getColors();
    const typography = this.getTypography();
    const components = this.getComponentStyles();
    const spacing = this.getSpacing();
    const common = this.config.common;
    const theme = this.getTheme();

    this.applyTopLevelColors(root, colors);
    this.applyBackgroundColors(root, colors);
    this.applyForegroundColors(root, colors);
    this.applyAccentColors(root, colors);
    this.applyMapAndTaskbarColors(root, colors);
    this.applyTypographyVariables(root, typography);
    this.applyComponentVariables(root, components);
    this.applySpacingVariables(root, spacing);
    this.applyBorderRadiusVariables(root, components.borderRadius);
    this.applyShadowVariables(root, theme.shadows);
    this.applyAnimationVariables(root, common?.animations);
    this.applyZIndexVariables(root, common?.zIndex);
    this.applyOpacityVariables(root, common?.opacity);

    this.applyThemeAttribute(root);
  }

  private setVar(root: HTMLElement, name: string, value?: string): void {
    if (value) root.style.setProperty(name, value);
  }

  private applyTopLevelColors(root: HTMLElement, colors: ColorConfig): void {
    (Object.keys(COLOR_VAR_MAP) as Array<keyof typeof COLOR_VAR_MAP>).forEach((k) =>
      this.setVar(root, COLOR_VAR_MAP[k], colors[k]),
    );
  }

  private applyBackgroundColors(root: HTMLElement, colors: ColorConfig): void {
    (Object.keys(BACKGROUND_VAR_MAP) as Array<keyof typeof BACKGROUND_VAR_MAP>).forEach((k) =>
      this.setVar(root, BACKGROUND_VAR_MAP[k], colors.background?.[k]),
    );
  }

  private applyForegroundColors(root: HTMLElement, colors: ColorConfig): void {
    (Object.keys(FOREGROUND_VAR_MAP) as Array<keyof typeof FOREGROUND_VAR_MAP>).forEach((k) =>
      this.setVar(root, FOREGROUND_VAR_MAP[k], colors.foreground?.[k]),
    );
  }

  private applyAccentColors(root: HTMLElement, colors: ColorConfig): void {
    (Object.keys(ACCENT_VAR_MAP) as Array<keyof typeof ACCENT_VAR_MAP>).forEach((k) =>
      this.setVar(root, ACCENT_VAR_MAP[k], colors.accent?.[k]),
    );
  }

  private applyMapAndTaskbarColors(root: HTMLElement, colors: ColorConfig): void {
    this.setVar(root, '--map-marker-color', colors.accent?.grey);
    this.setVar(root, '--Taskbar-Highlight-Fill', colors.taskbar?.highlightFill);
  }

  private applyTypographyVariables(root: HTMLElement, typography: TypographyConfig): void {
    this.setVar(root, '--Content-Font', typography.contentFont);
    this.setVar(root, '--ion-font-family', typography.mainFont);
    this.setVar(root, '--Map-Font', typography.mapFont);

    const sizes = typography.sizes;
    if (sizes) {
      (Object.keys(TYPOGRAPHY_SIZE_VAR_MAP) as Array<keyof TypographyConfig['sizes']>).forEach(
        (key) => {
          const cssVar = TYPOGRAPHY_SIZE_VAR_MAP[key];
          const value = sizes[key];
          this.setVar(root, cssVar, value);
        },
      );
    }

    const weights = typography.weights;
    if (weights) {
      (Object.keys(TYPOGRAPHY_WEIGHT_VAR_MAP) as Array<keyof TypographyConfig['weights']>).forEach(
        (key) => {
          const cssVar = TYPOGRAPHY_WEIGHT_VAR_MAP[key];
          const value = weights[key];
          this.setVar(root, cssVar, value);
        },
      );
    }

    this.setVar(root, '--text-line-height-body', typography.lineHeight?.body);
  }

  private applyBorderRadiusVariables(
    root: HTMLElement,
    borders?: ComponentStyleConfig['borderRadius'],
  ): void {
    if (!borders) return;
    (
      Object.entries(BORDER_RADIUS_VAR_MAP) as Array<[keyof typeof BORDER_RADIUS_VAR_MAP, string]>
    ).forEach(([key, cssVar]) => {
      const value = borders[key];
      this.setVar(root, cssVar, value);
    });
  }

  private applyShadowVariables(root: HTMLElement, shadows?: ShadowConfig): void {
    if (!shadows) return;

    (Object.entries(SHADOW_VAR_MAP) as Array<[keyof typeof SHADOW_VAR_MAP, string]>).forEach(
      ([key, cssVar]) => {
        const value = shadows[key];
        this.setVar(root, cssVar, value);
      },
    );
  }

  private applyAnimationVariables(root: HTMLElement, animations: AnimationConfig): void {
    const transitions = animations.transitions;
    const durations = animations.durations;

    (
      Object.entries(TRANSITION_VAR_MAP) as Array<[keyof typeof TRANSITION_VAR_MAP, string]>
    ).forEach(([key, cssVar]) => {
      const value = transitions[key];
      this.setVar(root, cssVar, value);
    });

    (Object.entries(ANIMATION_VAR_MAP) as Array<[keyof typeof ANIMATION_VAR_MAP, string]>).forEach(
      ([key, cssVar]) => {
        const value = durations[key];
        this.setVar(root, cssVar, value);
      },
    );
  }

  private applyOpacityVariables(root: HTMLElement, opacity?: OpacityConfig): void {
    if (!opacity) return;

    Object.entries(OPACITY_VAR_MAP).forEach(([key, cssVar]) => {
      const value = opacity[key as keyof OpacityConfig];
      this.setVar(root, cssVar, value);
    });
  }

  private applyZIndexVariables(root: HTMLElement, zIndex?: ZIndexConfig): void {
    if (!zIndex) return;

    Object.entries(Z_INDEX_VAR_MAP).forEach(([key, cssVar]) => {
      const value = zIndex[key as keyof ZIndexConfig];
      this.setVar(root, cssVar, value);
    });
  }

  private applyComponentVariables(root: HTMLElement, comps: ComponentStyleConfig): void {
    this.setVar(root, '--card-text-padding-vertical', comps.cards?.padding?.vertical);
    this.setVar(root, '--card-text-padding-horizontal', comps.cards?.padding?.horizontal);
    this.setVar(root, '--card-text-spacing', comps.cards?.textSpacing);
  }

  private applySpacingVariables(root: HTMLElement, spacing: SpacingConfig): void {
    Object.entries(SPACING_VAR_MAP).forEach(([key, cssVar]) => {
      const value = spacing[key as keyof SpacingConfig];
      this.setVar(root, cssVar, value);
    });
  }

  private applyThemeAttribute(root: HTMLElement): void {
    root.setAttribute('data-theme', this.themeName());
  }
}

function isPlainObject(v: unknown): v is Record<string, unknown> {
  return typeof v === 'object' && v !== null && !Array.isArray(v);
}
