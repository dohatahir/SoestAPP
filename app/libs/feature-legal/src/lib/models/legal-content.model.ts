import { Localization } from '@sw-code/urbo-core';

export abstract class LegalContent {
  title: Localization[];
  content: Localization[];

  constructor(title: Localization[], content: Localization[]) {
    this.title = title;
    this.content = content;
  }
}
