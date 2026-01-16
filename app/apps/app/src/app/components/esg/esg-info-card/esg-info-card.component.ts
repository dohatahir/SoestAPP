import { Component, inject } from '@angular/core';
import { TranslocoDirective } from '@jsverse/transloco';
import { IonCard, IonCol } from '@ionic/angular/standalone';
import {
  CustomButtonColorScheme,
  CustomButtonType,
  CustomVerticalButtonComponent,
} from '@sw-code/urbo-ui';
import { BrowserService, DeviceService } from '@sw-code/urbo-core';
import { environment } from '../../../../environments/environment';

@Component({
  selector: 'lib-esg-info-card',
  templateUrl: './esg-info-card.component.html',
  styleUrls: ['./esg-info-card.component.scss'],
  imports: [TranslocoDirective, IonCard, CustomVerticalButtonComponent, IonCol],
})
export class EsgInfoCardComponent {
  iosStoreUrl = environment.links.module.featureWaste.esgIosStoreUrl;
  androidStoreUrl = environment.links.module.featureWaste.esgAndroidStoreUrl;
  esgWebUrl = environment.links.module.featureWaste.esgWebUrl;
  externalUrl?: string;
  protected readonly customButtonColorScheme = CustomButtonColorScheme;
  protected readonly customButtonType = CustomButtonType;
  protected deviceService = inject(DeviceService);
  protected isIOS: () => boolean = DeviceService.isIOS;
  protected isNativePlatform: () => boolean = DeviceService.isNativePlatform;
  private readonly browserService = inject(BrowserService);

  async openWasteAppUrl(e: Event) {
    e.preventDefault();
    if (DeviceService.isIOS()) {
      this.externalUrl = this.iosStoreUrl;
      await this.browserService.openBrowser(this.iosStoreUrl);
    } else if (DeviceService.isAndroid()) {
      this.externalUrl = this.androidStoreUrl;
      await this.browserService.openBrowser(this.androidStoreUrl);
    }
  }

  async openEsgUrl(e: Event) {
    e.preventDefault();
    await this.browserService.openBrowser(this.esgWebUrl);
  }
}
