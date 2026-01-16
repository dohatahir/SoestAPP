import { NgClass, NgComponentOutlet } from '@angular/common';
import { Component, DestroyRef, inject, OnInit, Type } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { SegmentChangeEventDetail } from '@ionic/angular';
import {
  IonContent,
  IonHeader,
  IonLabel,
  IonSegment,
  IonSegmentButton,
} from '@ionic/angular/standalone';
import { TranslocoDirective, TranslocoService } from '@jsverse/transloco';
import {
  Category,
  ConnectivityService,
  DesignConfigService,
  FilterMapImages,
  GroupCategory,
  MapInteractionService,
  MapMode,
  MapNavigationService,
  MapService,
  ModuleRegistryService,
  NavService,
  PageType,
  StorageKeyType,
  StorageService,
} from '@sw-code/urbo-core';
import {
  ConnectivityErrorCardComponent,
  CustomButtonColorScheme,
  CustomButtonType,
  CustomHorizontalButtonComponent,
  CustomModalHeaderComponent,
  DragScrollDirective,
  GeneralIconComponent,
  IconColor,
  IconFontSize,
  IconType,
  SeparationLineComponent,
} from '@sw-code/urbo-ui';
import { filter, firstValueFrom } from 'rxjs';
import { environment } from '../../../../../environments/environment';
import { PoiListPageComponent } from '../../poi-list/poi-list-page.component';
import { FilterButtonComponent } from '../filter-button/filter-button.component';

@Component({
  selector: 'app-category-filter',
  templateUrl: './category-filter.component.html',
  styleUrls: ['./category-filter.component.scss'],
  imports: [
    TranslocoDirective,
    IonHeader,
    CustomModalHeaderComponent,
    IonContent,
    CustomHorizontalButtonComponent,
    SeparationLineComponent,
    FilterButtonComponent,
    DragScrollDirective,
    NgClass,
    NgComponentOutlet,
    IonSegment,
    IonSegmentButton,
    IonLabel,
    GeneralIconComponent,
    ConnectivityErrorCardComponent,
  ],
})
export class CategoryFilterComponent implements OnInit {
  categories: Category[] = [];
  mode: MapMode = 'normal';

  public translateService = inject(TranslocoService);
  private readonly moduleRegistry = inject(ModuleRegistryService);
  cityName: string = environment.featureHelp.cityInfo.cityName;
  nextPage = PoiListPageComponent;
  expanded = true;
  specialTitleKey?: string;
  specialIcon?: string;
  isConnected = true;

  private readonly selectedIdsSet = new Set<string>();
  filterImages?: FilterMapImages;
  favouritesComponents: Type<unknown>[] = [];
  disclaimerComponents: Type<unknown>[] = [];
  private readonly positionKeys = ['position1', 'position2', 'position3'] as const;

  protected readonly customButtonColorScheme = CustomButtonColorScheme;
  protected readonly customButtonType = CustomButtonType;
  protected readonly connectivityService = inject(ConnectivityService);
  private readonly navService = inject(NavService);
  private readonly mapNavigationService = inject(MapNavigationService);
  private readonly storageService = inject(StorageService);
  private readonly destroyRef = inject(DestroyRef);
  private readonly mapService = inject(MapService);
  private readonly themeService = inject(DesignConfigService);
  private readonly mapInteractionService = inject(MapInteractionService);
  private readonly moduleRegistryService = inject(ModuleRegistryService);

  ngOnInit() {
    void this.setSpecialTitle();
    void this.handleSelectedCategoryIdsStorage();
    this.subscribeToMapChanges();
    void this.setupConnectivitySubscription();

    const modsWithImages = this.moduleRegistry.getModulesByFilterMapImages();
    this.filterImages = modsWithImages[0]?.filterMapImages;

    this.mapNavigationService.filterCategories$
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe((categories) => {
        this.categories = categories;
        void this.handleSelectedCategoryIdsStorage();
      });

    const favModules = this.moduleRegistry.getModulesByFavouritesComponent();
    this.favouritesComponents = favModules.map((m) => m.favouritesComponent);

    const disclaimerModules = this.moduleRegistry.getModulesByDisclaimerComponent();
    this.disclaimerComponents = disclaimerModules.map((m) => m.disclaimerComponent);

    this.mapInteractionService.mode$.pipe(takeUntilDestroyed(this.destroyRef)).subscribe((m) => {
      if (this.mode !== m) {
        this.mode = m;
        void this.handleSelectedCategoryIdsStorage();
      }
    });
  }

  async setSpecialTitle() {
    await firstValueFrom(this.moduleRegistryService.getFirstSpecialMapIntegration$()).then(
      async (mapIntegration) => {
        if (mapIntegration?.translationKey) {
          this.specialTitleKey = mapIntegration.translationKey;
          this.specialIcon = mapIntegration.mainIcon;
        }
      },
    );
  }

  private async setupConnectivitySubscription(): Promise<void> {
    this.isConnected = await this.connectivityService.checkOnlineStatus();
    this.connectivityService
      .getNetworkStatus()
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe((status) => {
        this.isConnected = status.connected;
      });
  }

  private getStorageKey(): string {
    return this.mode === 'special' ? StorageKeyType.SPECIAL_MAP : StorageKeyType.CORE_MAP;
  }

  getCategoryIconColor(category: Category, group: GroupCategory): string | undefined {
    if (category.customIcon) {
      const iconColor = this.themeService.select(category.customIcon.color);
      if (iconColor?.length) return iconColor;
    }

    const groupColor = this.themeService.select(group.color);
    if (groupColor?.length) return groupColor;

    return undefined;
  }

  async selectCategory(category: Category) {
    if (category.dashboardComponent) {
      await this.navService.pushPage(
        category.dashboardComponent,
        {
          categoryId: category.id,
          categories: this.categories,
          fromMap: true,
        },
        { animated: true },
      );
    } else {
      await this.navService.pushPage(
        this.nextPage,
        {
          categoryId: category.id,
          categories: this.categories,
          categoryName: category.groupCategory?.getLocalizedName(
            this.translateService.getActiveLang(),
          ),
        },
        { animated: true },
      );
    }
  }

  getGroupedCategories(): { group: GroupCategory; categories: Category[] }[] {
    return this.mapService.buildGroupedCategories(this.categories);
  }

  toggleFilter(group: { group: GroupCategory; categories: Category[] }) {
    const allSelected = group.categories.every((c) => this.selectedIdsSet.has(c.id));
    if (allSelected) {
      group.categories.forEach((c) => this.selectedIdsSet.delete(c.id));
    } else {
      group.categories.forEach((c) => this.selectedIdsSet.add(c.id));
    }

    const ids = Array.from(this.selectedIdsSet);

    this.mapNavigationService.setUpdateMap(
      '',
      '',
      [PageType.filterList],
      PageType.filterList,
      this.translateService.translate('map.category_filter.title') ?? '',
      false,
      ids,
    );

    void this.persistSelectedIds();
  }

  private async handleSelectedCategoryIdsStorage() {
    const key = this.getStorageKey();
    const saved = await this.storageService.getObject<string[]>(key);
    if (Array.isArray(saved) && saved.length) {
      this.selectedIdsSet.clear();
      for (const id of saved) if (id) this.selectedIdsSet.add(id);
    }
  }

  private subscribeToMapChanges() {
    this.mapNavigationService.mapEvents$
      .pipe(
        takeUntilDestroyed(this.destroyRef),
        filter((e): e is NonNullable<typeof e> => !!e),
      )
      .subscribe(async (event) => {
        const ids = Array.isArray(event.selectedCategoryIds)
          ? event.selectedCategoryIds.filter(
              (id): id is string => typeof id === 'string' && id.length > 0,
            )
          : [];

        if (!ids.length) return;

        const knownIds = new Set(this.categories.map((c) => c.id));
        const matches = ids.filter((id) => knownIds.has(id)).length;
        if (matches === 0) return;

        this.selectedIdsSet.clear();
        for (const id of ids) this.selectedIdsSet.add(id);
      });
  }

  private async persistSelectedIds(): Promise<void> {
    const key = this.getStorageKey();
    await this.storageService.set<string[]>(key, Array.from(this.selectedIdsSet));
    this.mapInteractionService.filterInteracted.emit();
  }

  isGroupSelected(group: { group: GroupCategory; categories: Category[] }): boolean {
    return group.categories.every((c) => this.selectedIdsSet.has(c.id));
  }

  onSearchChange(term: string): void {
    this.mapNavigationService.setSearchQuery(term);
  }

  handleSearchState(state: boolean): void {
    this.mapNavigationService.handleSearchState(state);
  }

  onModeSegmentChange(ev: CustomEvent<SegmentChangeEventDetail>) {
    const next = (ev.detail.value ?? 'normal') as MapMode;
    this.setMode(next);
  }

  setMode(mode: MapMode) {
    this.mode = mode;
    this.mapInteractionService.setMode(mode);
    void this.handleSelectedCategoryIdsStorage();
  }

  getFilterImageForIndex(i: number): string | null {
    if (!this.filterImages || !Number.isFinite(i)) return null;

    if (i < 0 || i >= this.positionKeys.length) return null;

    const posKey = this.positionKeys[i];
    const theme: 'dark' | 'light' = this.themeService.themeName();
    const src = this.filterImages[posKey]?.[theme];

    return typeof src === 'string' && src.length > 0 ? src : null;
  }

  protected readonly iconType = IconType;
  protected readonly iconFontSize = IconFontSize;
  protected readonly iconColor = IconColor;
}
