import { PerTheme } from '../services/design/theme';

export class CustomIcon {
  private _fileName: string | undefined;
  color: PerTheme<string | undefined>;

  constructor(fileName?: string, lightThemeHexColor?: string, darkThemeHexColor?: string) {
    this._fileName = fileName;
    this.color = { dark: darkThemeHexColor, light: lightThemeHexColor };

    if (lightThemeHexColor && !CSS.supports('color', lightThemeHexColor))
      throw new Error(`Light theme color is not a valid color string: ${lightThemeHexColor}`);

    if (darkThemeHexColor && !CSS.supports('color', darkThemeHexColor))
      throw new Error(`Light theme color is not a valid color string: ${darkThemeHexColor}`);
  }

  get fileName(): string | undefined {
    return this._fileName;
  }

  set fileName(url: string | null) {
    this._fileName = url ?? undefined;
  }
}
