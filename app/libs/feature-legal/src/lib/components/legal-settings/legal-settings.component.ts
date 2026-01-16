import { Component, inject, OnInit } from '@angular/core';
import { IonList, IonListHeader } from '@ionic/angular/standalone';
import { TranslocoDirective } from '@jsverse/transloco';
import { CheckboxSettingComponent } from '@sw-code/urbo-ui';
import { CORE_MODULE_CONFIG, PrivacyService } from '@sw-code/urbo-core';

@Component({
  selector: 'lib-legal-settings',
  templateUrl: './legal-settings.component.html',
  styleUrls: ['./legal-settings.component.scss'],
  imports: [TranslocoDirective, IonList, IonListHeader, CheckboxSettingComponent],
})
export class LegalSettingsComponent implements OnInit {
  appTrackingActive = false;
  isMatomoAvailable = false;

  private readonly privacyService = inject(PrivacyService);

  protected readonly coreModuleConfig = inject(CORE_MODULE_CONFIG);

  constructor() {
    this.isMatomoAvailable = this.privacyService.isMatomoAvailable();
  }

  async ngOnInit(): Promise<void> {
    if (this.isMatomoAvailable) {
      this.appTrackingActive = await this.privacyService.isTrackingActive();
    }
  }

  activateAppTracking(): void {
    this.privacyService.activateTracking();
    this.appTrackingActive = true;
  }

  deactivateAppTracking(): void {
    this.privacyService.deactivateTracking();
    this.appTrackingActive = false;
  }
}
