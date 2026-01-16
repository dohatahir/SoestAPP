import {
  AnimationConfig,
  ColorConfig,
  ComponentStyleConfig,
  DesignConfig,
  OpacityConfig,
  ShadowConfig,
  SpacingConfig,
  TypographyConfig,
  ZIndexConfig,
} from '../../interfaces/design-config.interface';

export const COLOR_VAR_MAP: Record<
  keyof Pick<
    ColorConfig,
    | 'primary'
    | 'secondary'
    | 'ionColorPrimary'
    | 'ionCardBackground'
    | 'ionText'
    | 'ionTextRBG'
    | 'buttonPrimaryNormal'
    | 'backgroundRGB'
  >,
  string
> = {
  primary: '--Color-Primary',
  ionColorPrimary: '--ion-color-primary',
  ionText: '--ion-text-color',
  ionTextRBG: '--ion-text-color-rgb',
  ionCardBackground: '--ion-card-background',
  secondary: '--Secondary-Background',
  buttonPrimaryNormal: '--color-button-primary-normal',
  backgroundRGB: '--background-rgb',
};

export const BACKGROUND_VAR_MAP: Record<keyof ColorConfig['background'], string> = {
  layer4: '--layer4',
  layer2: '--layer2',
  layer1: '--layer1',
  colored2: '--layer1-2',
  layer0: '--layer0',
  error: '--Error-Background',
  warning: '--Warning-Background',
  hint: '--Hint-Background',
  hintHighlight: '--Hint-Background-2',
  tertiary: '--Tertiary-Background',
  layer3: '--layer3',
};

export const FOREGROUND_VAR_MAP: Record<keyof ColorConfig['foreground'], string> = {
  main: '--Main-Foreground',
  secondary: '--Secondary-Foreground',
  link: '--Main-Foreground-Link',
  onError: '--On-Error-Foreground',
  hint: '--Hint-Foreground',
};

export const ACCENT_VAR_MAP: Record<keyof ColorConfig['accent'], string> = {
  green: '--color-accent-green',
  mint: '--color-accent-mint',
  teal: '--color-accent-teal',
  blue: '--color-accent-blue',
  violet: '--color-accent-violet',
  red: '--color-accent-red',
  orange: '--color-accent-orange',
  grey: '--color-accent-grey',
};

export const TYPOGRAPHY_SIZE_VAR_MAP: Record<keyof TypographyConfig['sizes'], string> = {
  headerSmall: '--text-size-header-small',
  headerMedium: '--text-size-header-medium',
  headerLarge: '--text-size-header-large',
  bodySmall: '--text-size-body-small',
  body: '--text-size-body',
  bodyLarge: '--text-size-body-large',
};

export const TYPOGRAPHY_WEIGHT_VAR_MAP: Record<keyof TypographyConfig['weights'], string> = {
  regular: '--text-weight-regular',
  medium: '--text-weight-medium',
  bold: '--text-weight-bold',
};

export const BORDER_RADIUS_VAR_MAP: Record<keyof ComponentStyleConfig['borderRadius'], string> = {
  card: '--card-corner-radius',
  button: '--button-border-radius',
  input: '--input-border-radius',
  pill: '--pill-border-radius',
  small: '--border-radius-small',
  medium: '--border-radius-medium',
  large: '--border-radius-large',
};

export const SPACING_VAR_MAP: Record<keyof SpacingConfig, string> = {
  tabbarHeight: '--tabbar-height',
  small: '--spacing-small',
  minorMin: '--spacing-minor-min',
  minor: '--spacing-minor',
  medium: '--spacing-medium',
  large: '--spacing-large',
  feedSection: '--feed-section-spacing',
  feedItem: '--feed-item-spacing',
  contentSubsection: '--content-subsection-spacing',
  contentSection: '--content-section-spacing',
  xxSmall: '--spacing-xx-small',
  xSmall: '--spacing-x-small',
  mediumSmall: '--spacing-medium-small',
  mediumLarge: '--spacing-medium-large',
  xLarge: '--spacing-x-large',
  xxLarge: '--spacing-xx-large',
  displayEdge: '--display-edge-spacing',
  menuButtonList: '--menu-button-list-spacing',
  minimumLineSpacing: '--minimum-line-spacing',
};

export const SHADOW_VAR_MAP: Record<keyof ShadowConfig, string> = {
  default: '--default-shadow',
  strong: '--strong-shadow',
  subtle: '--subtle-shadow',
  soft: '--shadow-soft',
  hard: '--shadow-hard',
  pressed: '--shadow-pressed',
};

export const ANIMATION_VAR_MAP: Record<keyof AnimationConfig['durations'], string> = {
  fast: '--animation-duration-fast',
  medium: '--animation-duration-medium',
  slow: '--animation-duration-slow',
};

export const TRANSITION_VAR_MAP: Record<keyof AnimationConfig['transitions'], string> = {
  fast: '--transition-fast',
  medium: '--transition-medium',
  slow: '--transition-slow',
};

export const Z_INDEX_VAR_MAP: Record<keyof ZIndexConfig, string> = {
  background: '--z-index-background',
  base: '--z-index-base',
  overlay: '--z-index-overlay',
  modal: '--z-index-modal',
  tooltip: '--z-index-tooltip',
};

export const OPACITY_VAR_MAP: Record<keyof OpacityConfig, string> = {
  low: '--opacity-low',
  medium: '--opacity-medium',
  high: '--opacity-high',
};

export const MODAL_VAR_MAP: Record<keyof ComponentStyleConfig['modal'], string> = {
  height: '--modal-height',
  width: '--modal-width',
  borderRadius: '--modal-border-radius',
};

export const DEFAULT_DESIGN_CONFIG: DesignConfig = {
  light: {
    colors: {
      primary: 'rgba(190, 0, 0, 1)',
      ionColorPrimary: 'rgba(190, 0, 0, 1)',
      secondary: 'rgba(0, 0, 0, 0.1)',
      ionText: 'rgba(0, 0, 0, 0.85)',
      ionTextRBG: 'rgb(0, 0, 0)',
      ionCardBackground: 'rgb(255, 255, 255)',
      buttonPrimaryNormal: '#ffffff',
      backgroundRGB: '90,90,90',
      accent: {
        green: '#6FA204',
        mint: '#0BAA6A',
        teal: '#289191',
        blue: '#53B2FC',
        violet: '#7D6CDC',
        red: '#E94237',
        orange: '#DC6A01',
        grey: '#8F8F8F',
      },
      background: {
        layer0: '#EDE8DE',
        layer1: 'rgba(244, 241, 235, 1)',
        layer2: 'rgba(248, 246, 242, 1)',
        layer3: 'rgba(244, 241, 235, 1)',
        layer4: 'rgba(255, 255, 255, 1)',
        colored2: 'rgba(244, 241, 235, 1)',
        error: 'rgba(236, 120, 12, 1)',
        warning: 'rgba(255, 216, 187, 1)',
        hint: 'rgba(179, 232, 255, 1)',
        hintHighlight: 'rgba(179, 232, 255, 1)',
        tertiary: 'rgba(0, 0, 0, 0.05)',
      },
      foreground: {
        main: 'rgba(0, 0, 0, 0.7)',
        secondary: 'rgba(0, 0, 0, 0.6)',
        link: 'rgba(190, 0, 10, 0.8)',
        onError: 'rgba(255, 255, 255, 1)',
        hint: 'rgba(0, 0, 0, 0.05)',
      },
      map: {
        marker: {
          scale: 0.6,
        },
      },
      taskbar: {
        highlightFill: 'rgba(190, 0, 0, 1)',
      },
      waste: {
        foreground: {
          WASTEPAPER: '#003499',
          YELLOW_BAG: '#DFA100',
          BIOWASTE: '#117A00',
          RESIDUAL_WASTE: '#525252',
          RESIDUAL_WASTE_4WEEKLY: '#525252',
          RESIDUAL_WASTE_14DAILY: '#525252',
          DIAPER_WASTE: '#525252',
          CHRISTMAS_TREE: '#117A00',
        },
        background: {
          WASTEPAPER: '#679BFF',
          YELLOW_BAG: '#FFEB7D',
          BIOWASTE: '#88D66D',
          RESIDUAL_WASTE: '#B6B6B6',
          RESIDUAL_WASTE_4WEEKLY: '#B6B6B6',
          RESIDUAL_WASTE_14DAILY: '#B6B6B6',
          DIAPER_WASTE: '#B6B6B6',
          CHRISTMAS_TREE: '#88D66D',
        },
      },
    },
    shadows: {
      default:
        '0 2px 2px 0 rgba(0, 0, 0, 0.05), 0 4px 6px 0 rgba(16, 25, 32, 0.05), 0 8px 32px 0 rgba(18, 66, 92, 0.1)',
      pressed:
        '0 1px 1px 0 rgba(0, 0, 0, 0.1), 0 2px 2px 0 rgba(16, 25, 32, 0.1), 0 0 2px 0 rgba(18, 66, 92, 0.15)',
      strong:
        '0 8px 32px 0 rgba(18, 66, 92, 0.1), 0 4px 6px 0 rgba(16, 25, 32, 0.05), 0 2px 2px 0 rgba(0, 0, 0, 0.05)',
      subtle: 'none',
      soft: 'none',
      hard: 'none',
    },
  },
  dark: {
    colors: {
      primary: '#D34E56',
      ionColorPrimary: '#D34E56',
      secondary: 'rgba(255, 255, 255, 0.2)',
      ionText: 'rgba(255, 255, 255, 0.8)',
      ionTextRBG: 'rgb(255, 255, 255)',
      ionCardBackground: 'rgba(64, 73, 69, 1)',
      buttonPrimaryNormal: '#000000',
      backgroundRGB: '140,140,140',
      accent: {
        green: '#BEE176',
        mint: '#7DDAA6',
        teal: '#00B8B7',
        blue: '#72C0FF',
        violet: '#B9ACFF',
        red: '#FF838C',
        orange: '#FFA566',
        grey: '#BEBEBE',
      },
      background: {
        layer0: '#212524',
        layer1: 'rgba(0, 0, 0, 1)',
        layer2: 'rgba(37, 42, 41, 1)',
        layer3: 'rgba(0, 0, 0, 1)',
        layer4: 'rgba(64, 73, 69, 1)',
        colored2: 'rgba(0, 0, 0, 1)',
        error: 'rgba(236, 119, 12, 0.9)',
        warning: 'rgba(144, 64, 32, 1)',
        hint: 'rgba(30, 79, 90, 1)',
        hintHighlight: 'rgba(30, 79, 90, 1)',
        tertiary: 'rgba(255, 255, 255, 0.1)',
      },
      foreground: {
        main: 'rgba(255, 255, 255, 1)',
        secondary: 'rgba(255, 255, 255, 0.8)',
        link: 'rgba(255, 87, 97, 0.8)',
        onError: 'rgba(255, 255, 255, 1)',
        hint: 'rgba(255, 255, 255, 0.15)',
      },
      map: {
        marker: {
          scale: 0.6,
        },
      },
      taskbar: {
        highlightFill: 'rgba(224, 241, 234, 1)',
      },
      waste: {
        foreground: {
          WASTEPAPER: '#679BFF',
          YELLOW_BAG: '#FFEB7D',
          BIOWASTE: '#88D66D',
          RESIDUAL_WASTE: '#B6B6B6',
          RESIDUAL_WASTE_4WEEKLY: '#B6B6B6',
          RESIDUAL_WASTE_14DAILY: '#B6B6B6',
          DIAPER_WASTE: '#B6B6B6',
          CHRISTMAS_TREE: '#88D66D',
        },
        background: {
          WASTEPAPER: '#003499',
          YELLOW_BAG: '#DFA100',
          BIOWASTE: '#117A00',
          RESIDUAL_WASTE: '#525252',
          RESIDUAL_WASTE_4WEEKLY: '#525252',
          RESIDUAL_WASTE_14DAILY: '#525252',
          DIAPER_WASTE: '#525252',
          CHRISTMAS_TREE: '#117A00',
        },
      },
    },
    shadows: {
      default:
        '0 2px 2px 0 rgba(0, 0, 0, 0.05), 0 4px 6px 0 rgba(16, 25, 32, 0.05), 0 8px 32px 0 rgba(18, 66, 92, 0.1)',
      pressed:
        '0 1px 1px 0 rgba(0, 0, 0, 0.1), 0 2px 2px 0 rgba(16, 25, 32, 0.1), 0 0 2px 0 rgba(18, 66, 92, 0.15)',
      strong:
        '0 8px 32px 0 rgba(18, 66, 92, 0.1), 0 4px 6px 0 rgba(16, 25, 32, 0.05), 0 2px 2px 0 rgba(0, 0, 0, 0.05)',
      subtle: 'none',
      soft: 'none',
      hard: 'none',
    },
  },
  common: {
    components: {
      borderRadius: {
        card: '1.25rem',
        button: '0.625rem',
        input: '0.625rem',
        pill: '62.5rem',
        small: '0.5rem',
        medium: '1rem',
        large: '2rem',
      },
      cards: {
        padding: {
          vertical: '0.625rem',
          horizontal: '0.9375rem',
        },
        textSpacing: '0.3125rem',
      },
      modal: {
        height: '70%',
        width: '95%',
        borderRadius: '16px',
      },
    },
    assets: {
      logos: {
        darkMode: 'assets/signing/dark_swcode.svg',
        lightMode: 'assets/signing/light_swcode.svg',
      },
      onboarding: {
        discover: 'assets/illustrations/discover.svg',
        events: 'assets/illustrations/events.svg',
        hi: 'assets/illustrations/hi.svg',
        citizenServices: 'assets/illustrations/citizen_services.svg',
      },
      icons: {},
    },
    spacing: {
      tabbarHeight: '61px',
      small: '0.3125rem',
      minorMin: '0.625rem',
      minor: '0.9375rem',
      medium: '2.5rem',
      large: '5rem',
      feedSection: '5rem',
      feedItem: '0.9375rem',
      contentSubsection: '2.5rem',
      contentSection: '5rem',
      displayEdge: '0.9375rem',
      menuButtonList: '0.9375rem',
      xxSmall: '0.125rem',
      xSmall: '0.25rem',
      mediumSmall: '0.75rem',
      mediumLarge: '3rem',
      xLarge: '6rem',
      xxLarge: '8rem',
      minimumLineSpacing: '0.3125rem',
    },
    typography: {
      contentFont: 'Roboto Flex',
      mainFont: 'Roboto Flex',
      mapFont: 'Roboto Flex',
      lineHeight: {
        body: '150%',
      },
      sizes: {
        headerSmall: '1.5rem',
        headerMedium: '2rem',
        headerLarge: '2.5rem',
        bodySmall: '0.875rem',
        body: '1rem',
        bodyLarge: '1.25rem',
      },
      weights: {
        regular: '400',
        medium: '500',
        bold: '700',
      },
      fontPaths: {
        contentFontRegular: 'assets/fonts/roboto-flex/Roboto-Flex.woff2',
        contentFontBold: 'assets/fonts/roboto-flex/Roboto-Flex.woff2',
        mainFontRegular: 'assets/fonts/roboto-flex/Roboto-Flex.woff2',
        mainFontSemiBold: 'assets/fonts/roboto-flex/Roboto-Flex.woff2',
        mainFontBold: 'assets/fonts/roboto-flex/Roboto-Flex.woff2',
        mapFontFlex: 'assets/fonts/roboto-flex/Roboto-Flex.woff2',
      },
    },
    animations: {
      transitions: {
        fast: '150ms ease-in-out',
        medium: '300ms ease-in-out',
        slow: '500ms ease-in-out',
      },
      durations: {
        fast: '150ms',
        medium: '300ms',
        slow: '500ms',
      },
    },
    zIndex: {
      background: '0',
      base: '10',
      overlay: '1000',
      modal: '1050',
      tooltip: '1100',
    },
    opacity: {
      low: '0.2',
      medium: '0.5',
      high: '0.8',
    },
  },
};
