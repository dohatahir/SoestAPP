import { Component, inject, OnInit } from '@angular/core';
import { TranslocoDirective, TranslocoService } from '@jsverse/transloco';
import { CondensedHeaderLayoutComponent, IconFontSize, IconType } from '@sw-code/urbo-ui';
import { IonCol, IonItem, IonList, IonRow } from '@ionic/angular/standalone';
import { ListingItemComponent } from '../components/listing-item/listing-item.component';
import { MapsNavigationService } from '@sw-code/urbo-core';
import { HELP_CONFIG_TOKEN, HelpModuleConfig } from '../helps-tokens';

@Component({
  selector: 'lib-help',
  templateUrl: './help-page.component.html',
  styleUrls: ['./help-page.component.scss'],
  imports: [
    TranslocoDirective,
    CondensedHeaderLayoutComponent,
    IonRow,
    IonCol,
    IonList,
    IonItem,
    ListingItemComponent,
  ],
})
export class HelpPageComponent implements OnInit {
  protected readonly iconType = IconType;
  protected readonly iconFontSize = IconFontSize;
  protected readonly config: HelpModuleConfig;
  private readonly mapsNavigationService = inject(MapsNavigationService);
  private readonly translocoService = inject(TranslocoService);

  constructor() {
    // #region agent log
    fetch('http://127.0.0.1:7242/ingest/c4dd67a9-de93-4d23-a928-1cde9d3af60e',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({location:'help-page.component.ts:31',message:'HelpPageComponent constructor called',data:{activeRequests:performance.getEntriesByType('resource').filter((r:any)=>r.name.includes('@ng/component')).length},timestamp:Date.now(),sessionId:'debug-session',runId:'run1',hypothesisId:'A,B,C'})}).catch(()=>{});
    // #endregion
    this.config = inject<HelpModuleConfig>(HELP_CONFIG_TOKEN);
  }

  ngOnInit(): void {
    // #region agent log
    const activeRequests = performance.getEntriesByType('resource').filter((r:any)=>r.name.includes('@ng/component')).length;
    const allRequests = performance.getEntriesByType('resource').length;
    fetch('http://127.0.0.1:7242/ingest/c4dd67a9-de93-4d23-a928-1cde9d3af60e',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({location:'help-page.component.ts:36',message:'HelpPageComponent ngOnInit called',data:{activeComponentRequests:activeRequests,totalRequests:allRequests,memoryInfo:(performance as any).memory?{usedJSHeapSize:(performance as any).memory.usedJSHeapSize,totalJSHeapSize:(performance as any).memory.totalJSHeapSize}:null},timestamp:Date.now(),sessionId:'debug-session',runId:'run1',hypothesisId:'A,B,C'})}).catch(()=>{});
    // #endregion
  }

  get mainPhoneNumber(): string {
    return this.config.phoneNumbers.mainNumber;
  }

  get secondaryPhoneNumber(): string {
    return this.config.phoneNumbers.secondaryNumber;
  }

  get appSupportPhoneNumber(): string {
    return this.config.phoneNumbers.appSupportNumber;
  }

  get addressStreet(): string {
    return this.config.address.street;
  }

  get email(): string {
    return this.config.email;
  }

  get cityName(): string {
    return this.config.cityInfo.cityName;
  }

  get appName(): string {
    return this.config.appName;
  }

  get officeName(): string {
    return this.config.cityInfo.officeName;
  }

  get supportCenterName(): string {
    return this.config.cityInfo.supportCenterName;
  }

  get supportCenterHours(): string {
    const activeLang = this.translocoService.getActiveLang() as 'en' | 'de';
    return (
      this.config.cityInfo.supportCenterHours[activeLang] ??
      this.config.cityInfo.supportCenterHours.en
    );
  }

  get mainPhoneNumberUrl(): string {
    return this.formatPhoneNumberForUrl(this.mainPhoneNumber);
  }

  get secondaryPhoneNumberUrl(): string {
    return this.formatPhoneNumberForUrl(this.secondaryPhoneNumber);
  }

  get appSupportPhoneNumberUrl(): string {
    return this.formatPhoneNumberForUrl(this.appSupportPhoneNumber);
  }

  private formatPhoneNumberForUrl(phoneNumber: string): string {
    return 'tel:' + phoneNumber.replace(/[^\d+]/g, '');
  }

  async navigateToHelpLocation(): Promise<void> {
    const { latitude, longitude } = this.config.address.coordinates;
    await this.mapsNavigationService.navigateToLocation(latitude, longitude);
  }
}
