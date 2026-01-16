import { Component, inject, Input, OnInit } from '@angular/core';
import { TranslocoDirective } from '@jsverse/transloco';
import {
  CustomButtonColorScheme,
  CustomButtonType,
} from '../../enums/custom-button-schemes.types.enum';
import {
  FeedUpdateService,
  ModuleInfo,
  ModuleSettings,
  SettingsPersistenceService,
  StorageKeyType,
} from '@sw-code/urbo-core';
import { GeneralIconComponent } from '../general-icon/general-icon.component';
import { FeedSectionHeaderComponent } from '../feed-section-header/feed-section-header.component';

@Component({
  selector: 'lib-custom-settings-list',
  templateUrl: './custom-settings-list.component.html',
  styleUrls: ['./custom-settings-list.component.scss'],
  imports: [TranslocoDirective, GeneralIconComponent, FeedSectionHeaderComponent],
})
export class CustomSettingsListComponent implements OnInit {
  @Input() title = '';
  @Input() categoryText = '';
  @Input() items: ModuleSettings[] = [];
  @Input({ required: true }) moduleInfo!: ModuleInfo;
  @Input({ required: true }) storageKeyType!: StorageKeyType;
  @Input() isLoading = true;
  @Input() skeletonCount = 5;
  settings: Record<string, boolean | string> = {};
  protected readonly customButtonColorScheme = CustomButtonColorScheme;
  protected readonly customButtonType = CustomButtonType;
  private readonly feedUpdateService = inject(FeedUpdateService);
  private readonly settingsPersistenceService = inject(SettingsPersistenceService);

  ngOnInit() {
    void this.loadSettings();
  }

  async loadSettings(): Promise<void> {
    const savedSettings = await this.settingsPersistenceService.getSettings<
      Record<string, boolean | string>
    >(this.moduleInfo, this.storageKeyType);

    this.settings = savedSettings ?? {};
  }

  isAnyItemSelected(): boolean {
    if (this.items.length === 0) return false;

    return this.items.some((item) => {
      const settingKey = item.id ?? item.name;
      return this.settings[settingKey] === true;
    });
  }

  async toggleAllSettings() {
    if (this.isAnyItemSelected()) {
      await this.deactivateAllSettings();
    } else {
      await this.activateAllSettings();
    }
  }

  async switchCheckbox(item: ModuleSettings) {
    const settingKey = item.id ?? item.name;
    this.settings[settingKey] = !this.settings[settingKey];
    await this.saveSettings();
  }

  async activateAllSettings() {
    this.items.forEach((item) => {
      const settingKey = item.id ?? item.name;
      this.settings[settingKey] = true;
    });

    await this.saveSettings();
  }

  async deactivateAllSettings() {
    this.items.forEach((item) => {
      const settingKey = item.id ?? item.name;
      this.settings[settingKey] = false;
    });

    await this.saveSettings();
  }

  async saveSettings() {
    await this.settingsPersistenceService.saveSettings(
      this.moduleInfo,
      this.storageKeyType,
      this.settings,
    );

    this.feedUpdateService.notifyFeedUpdate();
  }
}
