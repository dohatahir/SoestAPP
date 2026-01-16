export type IonModalWithSheet = HTMLIonModalElement & {
  breakpoints?: number[];
  getCurrentBreakpoint?: () => Promise<number>;
  onDidPresent?: () => Promise<void>;
};
