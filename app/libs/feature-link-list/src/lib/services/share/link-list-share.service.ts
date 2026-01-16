import { inject, Injectable } from '@angular/core';
import { TranslocoService } from '@jsverse/transloco';
import { BaseShareService } from '@sw-code/urbo-core';
import { LinkListConfig } from '../../link-list.module';

@Injectable()
export class LinkListShareService {
  private readonly baseShareService = inject(BaseShareService);
  private readonly translateService = inject(TranslocoService);
  private config!: LinkListConfig;

  setConfig(config: LinkListConfig): void {
    this.config = config;
  }

  async shareLink(index: number): Promise<void> {
    if (index < 0 || index >= this.config.links.length) {
      console.error('Invalid link index:', index);
      return;
    }

    const link = this.config.links[index];
    const title = this.translateService.translate(link.header);
    const url = window.location.href;
    const text = this.translateService.translate(link.description);

    await this.baseShareService.share(title, text, url);
  }
}
