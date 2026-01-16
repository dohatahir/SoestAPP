import { Component, ElementRef, ViewChild, OnInit, inject } from '@angular/core';
import { BreadcrumbComponent } from '../breadcrumb/breadcrumb.component';
import { KeycloakAuthService, LayoutService } from '@sw-code/urbo-cms-core';
import { Button } from 'primeng/button';

@Component({
  // eslint-disable-next-line @angular-eslint/component-selector
  selector: '[urbo-cms-ui-topbar]',
  templateUrl: './topbar.component.html',
  imports: [BreadcrumbComponent, Button],
})
export class TopbarComponent implements OnInit {
  layoutService = inject(LayoutService);
  private readonly keycloakAuthService = inject(KeycloakAuthService);

  public isLoggedIn = false;
  @ViewChild('menubutton') menuButton!: ElementRef;

  async ngOnInit(): Promise<void> {
    this.isLoggedIn = this.keycloakAuthService.isAuthenticated();
  }

  onMenuButtonClick() {
    this.layoutService.onMenuToggle();
  }

  onProfileButtonClick() {
    this.layoutService.showProfileSidebar();
  }
}
