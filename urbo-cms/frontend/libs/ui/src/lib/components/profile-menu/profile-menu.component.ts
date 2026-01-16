import { Component, computed, OnInit, inject } from '@angular/core';
import { KeycloakAuthService, LayoutService } from '@sw-code/urbo-cms-core';
import { Drawer } from 'primeng/drawer';

@Component({
  // eslint-disable-next-line @angular-eslint/component-selector
  selector: '[urbo-cms-ui-profile-menu]',
  templateUrl: './profile-menu.component.html',
  styleUrls: ['./profile-menu.component.scss'],
  imports: [Drawer],
})
export class ProfileMenuComponent implements OnInit {
  layoutService = inject(LayoutService);
  private readonly keycloakAuthService = inject(KeycloakAuthService);

  username?: string;

  ngOnInit(): void {
    this.keycloakAuthService
      .loadUserProfileUsername()
      .then((username) => {
        this.username = username;
      })
      .catch((error) => {
        console.error('Failed to load username:', error);
      });
  }

  visible = computed(() => this.layoutService.layoutState().profileSidebarVisible);

  async logout() {
    await this.keycloakAuthService.logout();
  }

  onDrawerHide() {
    this.layoutService.layoutState.update((state) => ({
      ...state,
      profileSidebarVisible: false,
    }));
  }
}
