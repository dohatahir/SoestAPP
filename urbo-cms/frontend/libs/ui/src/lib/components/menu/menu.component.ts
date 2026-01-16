import { Component, DestroyRef, OnInit, inject } from '@angular/core';
import { UIModule } from '../../ui.module';
import { MenuItem, MenuService, UserAccessService } from '@sw-code/urbo-cms-core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { MenuItem as PrimeNGMenuItem } from 'primeng/api';

@Component({
  selector: 'urbo-cms-ui-menu',
  templateUrl: './menu.component.html',
  imports: [UIModule],
})
export class MenuComponent implements OnInit {
  private readonly menuService = inject(MenuService);
  private readonly userAccessService = inject(UserAccessService);
  private readonly destroyRef = inject(DestroyRef);

  model: PrimeNGMenuItem[] = [];

  ngOnInit() {
    this.userAccessService.isInitialized$
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe((isInitialized) => {
        if (isInitialized) {
          this.model = this.menuService.getMenuItems(this.createMenuItem.bind(this));
        }
      });
  }

  createMenuItem(item: MenuItem): PrimeNGMenuItem {
    const menuItem: PrimeNGMenuItem = {
      label: item.title,
      icon: item.icon,
      routerLink: [item.baseRoutingPath],
    };

    if (item.subMenuItems && item.subMenuItems.length > 0) {
      menuItem.items = item.subMenuItems.map((subItem) => this.createMenuItem(subItem));
    }

    return menuItem;
  }
}
