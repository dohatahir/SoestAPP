import { ModuleWithProviders, NgModule, inject, provideAppInitializer } from '@angular/core';
import {
  CoreModule,
  FeatureModule,
  MenuItem,
  ModuleCategory,
  ModuleInfo,
  ModuleRegistryService,
} from '@sw-code/urbo-cms-core';
import { DatePipe } from '@angular/common';
import { ConfirmationService } from 'primeng/api';
import { STELE_MODULE_CONFIG, SteleModuleConfig } from './stele-module.config';
import { UIModule } from '@sw-code/urbo-cms-ui';
import { RouterModule } from '@angular/router';

const MODULES = [CoreModule, UIModule, RouterModule];
const PROVIDERS = [DatePipe, ConfirmationService];

@NgModule({
  imports: [...MODULES],
  exports: [...MODULES],
  providers: [...PROVIDERS],
})
export class FeatureSteleModule {
  readonly featureModule: FeatureModule;
  moduleName = 'Stele';

  constructor() {
    this.featureModule = {
      info: new ModuleInfo(this.moduleName, ModuleCategory.MODULES, 'pi pi-map-marker', 'stele', [
        new MenuItem('Stelen', 'pi pi-table', 'stele'),
        new MenuItem('Stelenkonfigurationen', 'pi pi-cog', 'stele/configurations'),
        new MenuItem('Slides / Ordner', 'pi pi-images', 'stele/slides/folders'),
        new MenuItem('Kontakte', 'pi pi-users', 'stele/contacts'),
      ]),
      routes: [
        {
          path: 'stele',
          loadChildren: () => import('./components/routing.module').then((m) => m.RoutingModule),
        },
      ],
      dashboardData: {
        moduleName: this.moduleName,
        entityCount: 0,
      },
    };
  }

  static forRoot(config: SteleModuleConfig): ModuleWithProviders<FeatureSteleModule> {
    return {
      ngModule: FeatureSteleModule,
      providers: [
        { provide: STELE_MODULE_CONFIG, useValue: config },
        provideAppInitializer(() => {
          const initializerFn = (
            (registry: ModuleRegistryService, module: FeatureSteleModule) => () => {
              registry.registerFeature(module.featureModule);
            }
          )(inject(ModuleRegistryService), inject(FeatureSteleModule));
          return initializerFn();
        }),
      ],
    };
  }
}
