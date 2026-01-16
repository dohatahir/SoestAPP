import { inject, Injectable } from '@angular/core';
import { Title } from '@angular/platform-browser';
import { CORE_MODULE_CONFIG } from '../core-module.config';

@Injectable()
export class TitleService {
  private readonly title = inject(Title);
  private readonly appName = inject(CORE_MODULE_CONFIG, { optional: true })?.appName;

  setTitle(title: string) {
    this.title.setTitle(title + ' — ' + (this.appName ?? 'SoestApp'));
  }
}
