import { AfterViewInit, Component, inject, Input, ViewChild } from '@angular/core';
import { IonNav } from '@ionic/angular/standalone';
import { NavService } from '@sw-code/urbo-core';

@Component({
  selector: 'app-map-base-filter',
  imports: [IonNav],
  templateUrl: './map-base-filter.component.html',
  styleUrls: ['./map-base-filter.component.scss'],
})
export class MapBaseFilterComponent implements AfterViewInit {
  @ViewChild(IonNav, { static: true }) nav!: IonNav;
  // eslint-disable-next-line
  @Input() rootPage: any;
  // eslint-disable-next-line
  @Input() rootParams: any;

  private readonly navService = inject(NavService);

  ngAfterViewInit() {
    this.navService.attachIonNav(this.nav);
    if (this.rootPage) {
      void this.nav.setRoot(this.rootPage, this.rootParams, { animated: true });
    }
  }
}
