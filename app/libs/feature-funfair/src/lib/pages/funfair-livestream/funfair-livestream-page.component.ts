import { Component, inject } from '@angular/core';
import { TranslocoDirective } from '@jsverse/transloco';
import { ActionButtonBarComponent, CondensedHeaderLayoutComponent } from '@sw-code/urbo-ui';

import { BaseShareService, BrowserService } from '@sw-code/urbo-core';

@Component({
  selector: 'lib-funfair-livestream',
  templateUrl: './funfair-livestream-page.component.html',
  imports: [TranslocoDirective, CondensedHeaderLayoutComponent, ActionButtonBarComponent],
})
export class FunfairLivestreamPageComponent {
  sections = [
    {
      title: 'feature_funfair.livestream.first_section.title',
      content: 'feature_funfair.livestream.first_section.content',
      linkUrl: 'https://www.so-ist-soest.de/de/webcams.php',
    },
  ];
  private readonly shareService = inject(BaseShareService);
  private readonly browserService = inject(BrowserService);

  openUrl(url: string) {
    void this.browserService.openInExternalBrowser(url);
  }

  shareLink(linkUrl: string) {
    void this.shareService.share('', linkUrl, linkUrl);
  }
}
