import { Component, inject } from '@angular/core';
import { TranslocoDirective } from '@jsverse/transloco';
import {
  CondensedHeaderLayoutComponent,
  CustomButtonColorScheme,
  CustomButtonType,
  MenuItem,
  NavigationListComponent,
  NavigationListData,
} from '@sw-code/urbo-ui';
import { FunfairMapCardComponent } from '../components/funfair-map-card/funfair-map-card.component';
import { FunfairOpeningTimesCardComponent } from '../components/funfair-opening-times-card/funfair-opening-times-card.component';
import { FunfairPoweredByCardComponent } from '../components/funfair-powered-by-card/funfair-powered-by-card.component';
import { FunfairDisclaimerCardComponent } from '../components/funfair-disclaimer-card/funfair-disclaimer-card.component';
import { FunfairFavoritesCardComponent } from '../components/funfair-favorites-for-you-card/funfair-favorites-card.component';
import { FUNFAIR_CONFIG, FunfairConfig } from '../funfair-tokens';

@Component({
  selector: 'lib-funfair',
  templateUrl: './funfair-page.component.html',
  styleUrls: ['./funfair-page.component.scss'],
  imports: [
    TranslocoDirective,
    CondensedHeaderLayoutComponent,
    NavigationListComponent,
    FunfairMapCardComponent,
    FunfairOpeningTimesCardComponent,
    FunfairPoweredByCardComponent,
    FunfairDisclaimerCardComponent,
    FunfairFavoritesCardComponent,
  ],
})
export class FunfairPageComponent {
  private readonly funfairConfig: FunfairConfig = inject(FUNFAIR_CONFIG);

  protected readonly customButtonType = CustomButtonType;
  protected readonly customButtonColorScheme = CustomButtonColorScheme;

  menuItemGroups: NavigationListData[] = [
    {
      menuItems: [
        {
          baseRoutingPath: 'events',
          icon: 'event',
          title: 'feature_funfair.category.events',
        },
        ...this.extractMenuItemsFromConfig(),
      ],
      category: 'feature_funfair.category.information',
    },
  ];

  private extractMenuItemsFromConfig(): MenuItem[] {
    return Object.values(this.funfairConfig.contentPages).map((page) => {
      return {
        baseRoutingPath: page.route,
        icon: page.icon,
        title: page.title,
      };
    });
  }
}
