import { Component, inject, OnInit } from '@angular/core';
import { TranslocoDirective } from '@jsverse/transloco';
import {
  ActionButtonBarComponent,
  CondensedHeaderLayoutComponent,
  CustomButtonColorScheme,
  CustomButtonType,
  CustomVerticalButtonComponent,
} from '@sw-code/urbo-ui';
import { IonGrid, IonRow } from '@ionic/angular/standalone';
import { LinkListShareService } from '../services/share/link-list-share.service';
import { LinkListConfig } from '../link-list.module';
import { BrowserService, DeviceService } from '@sw-code/urbo-core';
import { ActivatedRoute } from '@angular/router';

@Component({
  selector: 'lib-link-list',
  templateUrl: './link-list-page.component.html',
  styleUrls: ['./link-list-page.component.scss'],
  imports: [
    TranslocoDirective,
    CondensedHeaderLayoutComponent,
    IonGrid,
    IonRow,
    CustomVerticalButtonComponent,
    ActionButtonBarComponent,
  ],
  providers: [LinkListShareService],
})
export class LinkListPageComponent implements OnInit {
  config!: LinkListConfig;
  protected readonly customButtonColorScheme = CustomButtonColorScheme;
  protected readonly customButtonType = CustomButtonType;
  private readonly browserService = inject(BrowserService);
  private readonly deviceService = inject(DeviceService);
  private readonly route = inject(ActivatedRoute);
  private readonly shareService = inject(LinkListShareService);

  ngOnInit(): void {
    this.config = this.route.snapshot.data['config'];
    this.shareService.setConfig(this.config);
  }

  async openLink(event: Event, url: string) {
    event.preventDefault();
    await this.browserService.openBrowser(url);
  }

  async openInBrowser(url: string) {
    await this.browserService.openBrowser(url);
  }

  async shareLink(index: number) {
    await this.shareService.shareLink(index);
  }
}
