export enum CustomButtonColorScheme {
  strong = 'strong',
  hintSecondary = 'hintSecondary',
  transparent = 'transparent',
  main = 'main',
  inherit = 'inherit',
  info = 'info',
  highlight = 'highlight',
  accentRed = 'accentRed',
}

export type CustomButtonColorSchemeString = `${CustomButtonColorScheme}` | CustomButtonColorScheme;

export enum CustomButtonFontScheme {
  content = 'content',
  default = 'default',
}

export type CustomButtonFontSchemeString = `${CustomButtonFontScheme}` | CustomButtonFontScheme;

export enum CustomButtonBorderScheme {
  hintBorder = 'hint-border',
  transparentBorder = 'transparent-border',
}

export type CustomButtonBorderSchemeString =
  | `${CustomButtonBorderScheme}`
  | CustomButtonBorderScheme;

export enum CustomButtonType {
  button = 'button',
  link = 'link',
}

export type CustomButtonTypeString = `${CustomButtonType}` | CustomButtonType;
