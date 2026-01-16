import { inject, Injectable } from '@angular/core';
import { StorageService } from '../storage/storage.service';
import { JsonParsingService } from '../json/json-parsing.service';
import { ModuleInfo } from '../../models/menu.model';
import { StorageKeyType } from '../../enums/storage-key.type';

@Injectable()
export class SettingsPersistenceService {
  private readonly storageService = inject(StorageService);
  private readonly jsonParsingService = inject(JsonParsingService);

  async saveSettings(
    moduleInfo: ModuleInfo,
    storageKeyType: StorageKeyType,
    settings: { [key: string]: boolean | string } | object,
  ): Promise<void> {
    const settingsString = this.jsonParsingService.stringifyJson(settings);
    await this.storageService.set(this.generateKey(moduleInfo, storageKeyType), settingsString);
  }

  async getSettings<T = Record<string, boolean | string>>(
    moduleInfo: ModuleInfo,
    storageKeyType: StorageKeyType,
  ): Promise<T | null> {
    return this.storageService.getObject<T>(this.generateKey(moduleInfo, storageKeyType));
  }

  async getEnabledSettingsKeys(
    moduleInfo: ModuleInfo,
    storageKeyType: StorageKeyType,
  ): Promise<string[]> {
    const settings = await this.getSettings(moduleInfo, storageKeyType);
    if (!settings) {
      return [];
    }
    return Object.keys(settings).filter((key) => Boolean(settings[key]));
  }

  async getSettingsValues(
    moduleInfo: ModuleInfo,
    storageKeyType: StorageKeyType,
  ): Promise<(boolean | string)[]> {
    const settings = await this.getSettings(moduleInfo, storageKeyType);
    return settings ? Object.values(settings) : [];
  }

  async getStorage(): Promise<string> {
    const keys = await this.storageService.getKeys();
    const snapshot: Record<string, unknown> = {};

    for (const key of keys) {
      snapshot[key] = await this.storageService.getString(key);
    }

    return JSON.stringify(snapshot);
  }

  async removeSettings(moduleInfo: ModuleInfo, storageKeyType: StorageKeyType) {
    await this.storageService.remove(this.generateKey(moduleInfo, storageKeyType));
  }

  async updateSettings(
    moduleInfo: ModuleInfo,
    newItems: string[],
    existingSettings: { [key: string]: boolean | string },
    keyType: StorageKeyType,
  ): Promise<void> {
    const updatedSettings = { ...existingSettings };

    newItems.forEach((item) => {
      if (!(item in existingSettings)) {
        updatedSettings[item] = true;
      }
    });

    Object.keys(updatedSettings).forEach((key) => {
      if (!newItems.includes(key)) {
        delete updatedSettings[key];
      }
    });

    if (this.settingsHaveChanged(existingSettings, updatedSettings)) {
      await this.saveSettings(moduleInfo, keyType, updatedSettings);
    }
  }

  private generateKey(moduleInfo: ModuleInfo, storageKeyType: StorageKeyType): string {
    return this.storageService.generateStorageKey(moduleInfo, storageKeyType);
  }

  private settingsHaveChanged(
    originalSettings: { [key: string]: boolean | string },
    updatedSettings: { [key: string]: boolean | string },
  ): boolean {
    return (
      Object.keys(originalSettings).length !== Object.keys(updatedSettings).length ||
      !Object.keys(updatedSettings).every(
        (key) =>
          Object.prototype.hasOwnProperty.call(originalSettings, key) &&
          originalSettings[key] === updatedSettings[key],
      )
    );
  }
}
