import { Injectable } from '@angular/core';
import aboutData from '../../assets/config/dynamic/about.json';

import { About } from '../../models/about.model';

@Injectable({ providedIn: 'root' })
export class AboutService {
  private about: About = {
    appVersion: aboutData.appVersion ?? '0',
  };

  loadAbout(): Promise<About> {
    return Promise.resolve(this.about);
  }

  get(): About {
    return this.about;
  }
}
