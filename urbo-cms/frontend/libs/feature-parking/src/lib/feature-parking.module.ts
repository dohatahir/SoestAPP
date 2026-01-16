import { inject, ModuleWithProviders, NgModule, provideAppInitializer } from '@angular/core';
import {
  FeatureModule,
  MenuItem,
  ModuleCategory,
  ModuleInfo,
  ModuleRegistryService,
} from '@sw-code/urbo-cms-core';
import { UIModule } from '@sw-code/urbo-cms-ui';
import { ParkingAdapter } from './parking.adapter';
import { take } from 'rxjs';

const MODULES = [UIModule];

@NgModule({
  declarations: [],
  imports: [...MODULES],
  exports: [...MODULES],
})
export class FeatureParkingModule {
  private readonly parkingAdapter = inject(ParkingAdapter);

  readonly featureModule: FeatureModule;
  moduleName = 'Parkplätze';

  constructor() {
    this.featureModule = {
      info: new ModuleInfo(this.moduleName, ModuleCategory.MODULES, 'pi pi-car', 'parking', [
        new MenuItem('Übersicht', 'pi pi-table', 'parking'),
      ]),
      routes: [
        {
          path: 'parking',
          loadComponent: () =>
            import('./components/parking-dashboard.component').then(
              (m) => m.ParkingDashboardComponent,
            ),
        },
        {
          path: 'parking/:id',
          loadComponent: () =>
            import('./components/parking-details/parking-details.component').then(
              (m) => m.ParkingDetailsComponent,
            ),
        },
        {
          path: 'parking/:id/edit-regular-times',
          loadComponent: () =>
            import('./components/edit-regular-parking-times/edit-regular-parking-times.component').then(
              (m) => m.EditRegularParkingTimesComponent,
            ),
        },
        {
          path: 'parking/:id/edit-special-times',
          loadComponent: () =>
            import('./components/edit-special-opening-times/edit-special-opening-times-component').then(
              (m) => m.EditSpecialOpeningTimesComponent,
            ),
        },
      ],
      dashboardData: {
        moduleName: this.moduleName,
        entityCount: 0,
      },
    };

    this.parkingAdapter
      .getParkingAreas()
      .pipe(take(1))
      .subscribe({
        next: (parkingAreas) => {
          if (this.featureModule.dashboardData && parkingAreas) {
            this.featureModule.dashboardData.entityCount = parkingAreas.total;
          }
        },
        error: (error) => {
          console.error('Error fetching parking count', error);
        },
      });
  }

  static forRoot(): ModuleWithProviders<FeatureParkingModule> {
    return {
      ngModule: FeatureParkingModule,
      providers: [
        provideAppInitializer(() => {
          const initializerFn = (
            (registry: ModuleRegistryService, module: FeatureParkingModule) => () => {
              registry.registerFeature(module.featureModule);
            }
          )(inject(ModuleRegistryService), inject(FeatureParkingModule));
          return initializerFn();
        }),
      ],
    };
  }
}
