import { Component, inject, OnInit, ViewChild } from '@angular/core';
import { IonTabBar, IonTabButton, IonTabs } from '@ionic/angular/standalone';
import { TranslocoPipe } from '@jsverse/transloco';
import {
  AppInitializationService,
  KeyboardService,
  ModalBreakpointService,
  TabRefreshService,
  TabType,
} from '@sw-code/urbo-core';
import { GeneralIconComponent, IconFontSize, IconType } from '@sw-code/urbo-ui';
import { MapPageComponent } from '../../pages/map/map-page.component';

@Component({
  selector: 'app-tabs',
  templateUrl: 'tabs.component.html',
  styleUrls: ['tabs.component.scss'],
  imports: [IonTabs, IonTabBar, IonTabButton, GeneralIconComponent, TranslocoPipe],
})
export class TabsComponent implements OnInit {
  lastClickedTab: TabType = TabType.forYou;
  protected readonly tabType = TabType;
  protected readonly iconType = IconType;
  protected readonly iconFontSize = IconFontSize;
  @ViewChild(IonTabs, { static: true }) private readonly ionTabs!: IonTabs;
  @ViewChild(MapPageComponent) private readonly mapPage?: MapPageComponent;
  private readonly appInitService = inject(AppInitializationService);
  private readonly keyboardService = inject(KeyboardService);
  private readonly refreshService = inject(TabRefreshService);
  private readonly modalBreakpointService = inject(ModalBreakpointService);

  get isKeyboardOpen(): boolean {
    return this.keyboardService.isKeyboardOpen;
  }

  ngOnInit() {
    this.appInitService.setupBackButtonHandler(this.ionTabs);
  }

  async onTabClicked(tabType: TabType) {
    if (tabType !== TabType.map) {
      await this.modalBreakpointService.close();
    }
    if (tabType === this.lastClickedTab) {
      this.refreshService.triggerRefresh(tabType);
    }
    this.lastClickedTab = tabType;
  }

  // eslint-disable-next-line
  async onTabChange(event: any) {
    if (this.mapPage && event !== TabType.map) {
      await this.mapPage.closeFilterModal();
    }
  }
}
