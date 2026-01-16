export interface DesignConfig {
  light: ThemeConfig;
  dark: ThemeConfig;
  common: CommonConfig;
}

export interface ThemeConfig {
  colors: ColorConfig;
  shadows: ShadowConfig;
}

export interface CommonConfig {
  components: ComponentStyleConfig;
  assets: AssetConfig;
  spacing: SpacingConfig;
  typography: TypographyConfig;
  animations: AnimationConfig;
  zIndex: ZIndexConfig;
  opacity: OpacityConfig;
}

export interface ColorConfig {
  primary: string;
  ionColorPrimary: string;
  ionCardBackground: string;
  ionText: string;
  ionTextRBG: string;
  secondary: string;
  buttonPrimaryNormal: string;
  backgroundRGB: string;
  accent: {
    green: string;
    mint: string;
    teal: string;
    blue: string;
    violet: string;
    red: string;
    orange: string;
    grey: string;
  };
  background: {
    // Formerly known as `background.containerized`.
    // Used for: the left and right background only on desktop.
    layer0: string;

    // Formerly known as `background.colored`.
    // Used for: all page backgrounds.
    layer1: string;

    // Formerly known as `background.elevated`.
    layer2: string;

    // Formerly known as `background.elevatedColored`.
    // Used for the top bar, when scrolled down.
    layer3: string;

    // Formerly known as `background.maximum`.
    // Used for: cards and non-primary buttons.
    layer4: string;

    colored2: string;
    error: string;
    warning: string;
    hint: string;
    hintHighlight: string;
    tertiary: string;
  };
  foreground: {
    main: string;
    secondary: string;
    link: string;
    onError: string;
    hint: string;
  };
  map: {
    marker: {
      scale: number;
    };
  };
  taskbar: {
    highlightFill: string;
  };
  waste: {
    foreground: WasteColors;
    background: WasteColors;
  };
}

export interface ShadowConfig {
  default: string;
  pressed: string;
  strong: string;
  subtle: string;

  soft: string;
  hard: string;
}

export interface WasteColors {
  WASTEPAPER: string;
  YELLOW_BAG: string;
  BIOWASTE: string;
  RESIDUAL_WASTE: string;
  RESIDUAL_WASTE_4WEEKLY: string;
  RESIDUAL_WASTE_14DAILY: string;
  DIAPER_WASTE: string;
  CHRISTMAS_TREE: string;
}

export interface TypographyConfig {
  contentFont: string;
  mainFont: string;
  mapFont: string;
  sizes: {
    headerLarge: string;
    headerMedium: string;
    headerSmall: string;
    bodySmall: string;
    body: string;
    bodyLarge: string;
  };
  weights: {
    regular: string;
    medium: string;
    bold: string;
  };
  lineHeight: {
    body: string;
  };
  fontPaths: {
    contentFontRegular: string;
    contentFontBold: string;
    mainFontRegular: string;
    mainFontSemiBold: string;
    mainFontBold: string;
    mapFontFlex: string;
  };
}

export interface AssetConfig {
  logos: {
    darkMode: string;
    lightMode: string;
  };
  onboarding: {
    [key: string]: string;
  };
  icons: {
    [key: string]: string;
  };
}

export interface ComponentStyleConfig {
  borderRadius: {
    card: string;
    button: string;
    input: string;
    pill: string;

    small: string;
    medium: string;
    large: string;
  };
  cards: {
    padding: {
      vertical: string;
      horizontal: string;
    };
    textSpacing: string;
  };
  modal: {
    height: string;
    width: string;
    borderRadius: string;
  };
}

export interface SpacingConfig {
  tabbarHeight: string;
  small: string;
  minorMin: string;
  minor: string;
  medium: string;
  large: string;
  feedSection: string;
  feedItem: string;
  contentSubsection: string;
  contentSection: string;
  displayEdge: string;
  menuButtonList: string;
  xxSmall: string;
  xSmall: string;
  mediumSmall: string;
  mediumLarge: string;
  xLarge: string;
  xxLarge: string;
  minimumLineSpacing: string;
}

export interface AnimationConfig {
  transitions: {
    fast: string;
    medium: string;
    slow: string;
  };
  durations: {
    fast: string;
    medium: string;
    slow: string;
  };
}

export interface ZIndexConfig {
  background: string;
  base: string;
  overlay: string;
  modal: string;
  tooltip: string;
}

export interface OpacityConfig {
  low: string;
  medium: string;
  high: string;
}
