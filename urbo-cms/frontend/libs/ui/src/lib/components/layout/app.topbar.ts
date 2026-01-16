import { Component, ElementRef, ViewChild, inject } from '@angular/core';
import { RouterModule } from '@angular/router';

import { StyleClassModule } from 'primeng/styleclass';
import { InputTextModule } from 'primeng/inputtext';
import { ButtonModule } from 'primeng/button';
import { IconFieldModule } from 'primeng/iconfield';
import { InputIconModule } from 'primeng/inputicon';
import { LayoutService } from '@sw-code/urbo-cms-core';
import { Avatar } from 'primeng/avatar';
import { AppBreadcrumb } from './app.breadcrumb';

@Component({
  // eslint-disable-next-line @angular-eslint/component-selector
  selector: '[app-topbar]',
  standalone: true,
  imports: [
    RouterModule,
    StyleClassModule,
    AppBreadcrumb,
    InputTextModule,
    ButtonModule,
    IconFieldModule,
    InputIconModule,
    Avatar,
  ],
  template: ` <div class="layout-topbar">
    <div class="topbar-start">
      <button
        #menubutton
        type="button"
        class="topbar-menubutton p-link p-trigger hover:cursor-pointer"
        (click)="onMenuButtonClick()">
        <i class="pi pi-bars"></i>
      </button>
      <nav app-breadcrumb class="topbar-breadcrumb"></nav>
    </div>

    <div class="topbar-end">
      <ul class="topbar-menu">
        <li class="topbar-profile">
          <button
            type="button"
            class="p-link hover:cursor-pointer"
            (click)="onProfileButtonClick()">
            <p-avatar icon="pi pi-user" />
          </button>
        </li>
      </ul>
    </div>
  </div>`,
})
export class AppTopbar {
  private readonly layoutService = inject(LayoutService);

  @ViewChild('menubutton') menuButton!: ElementRef;

  onMenuButtonClick() {
    this.layoutService.onMenuToggle();
  }

  onProfileButtonClick() {
    this.layoutService.showProfileSidebar();
  }

  onConfigButtonClick() {
    this.layoutService.showConfigSidebar();
  }
}
