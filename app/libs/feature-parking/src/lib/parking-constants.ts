import { InjectionToken } from '@angular/core';
import { ModuleInfo } from '@sw-code/urbo-core';

export const PARKING_MODULE_INFO = new InjectionToken<ModuleInfo>('ParkingModuleInfoHolderToken');
export const PARKING_FAVORITES_KEY = 'parkingFavorites';
