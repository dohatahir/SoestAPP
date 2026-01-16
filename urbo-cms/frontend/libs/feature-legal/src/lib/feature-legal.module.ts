import { ModuleWithProviders, NgModule, inject, provideAppInitializer } from '@angular/core';
import {
  CoreModule,
  FeatureModule,
  ModuleCategory,
  ModuleInfo,
  ModuleRegistryService,
} from '@sw-code/urbo-cms-core';
import { UIModule } from '@sw-code/urbo-cms-ui';

const MODULES = [CoreModule, UIModule];

@NgModule({
  imports: [...MODULES],
  exports: [...MODULES],
})
export class FeatureLegalModule {
  readonly featureModule: FeatureModule;
  moduleName = 'Legal';

  constructor() {
    this.featureModule = {
      info: new ModuleInfo('Rechtstexte', ModuleCategory.MODULES, 'pi pi-file-edit', 'legal'),
      routes: [
        {
          path: 'legal',
          loadChildren: () => import('./components/routing.module').then((m) => m.RoutingModule),
        },
      ],
      dashboardData: {
        moduleName: this.moduleName,
        entityCount: 0,
      },
    };
  }

  static forRoot(): ModuleWithProviders<FeatureLegalModule> {
    return {
      ngModule: FeatureLegalModule,
      providers: [
        provideAppInitializer(() => {
          const initializerFn = (
            (registry: ModuleRegistryService, module: FeatureLegalModule) => () => {
              registry.registerFeature(module.featureModule);
            }
          )(inject(ModuleRegistryService), inject(FeatureLegalModule));
          return initializerFn();
        }),
      ],
    };
  }
}
