import { Component, inject } from '@angular/core';
import { TranslocoDirective } from '@jsverse/transloco';
import { SectionComponent } from '@sw-code/urbo-ui';
import { FunfairBookmarkService } from '../../services/funfair-bookmark.service';
import { map, of } from 'rxjs';
import { FunfairCardComponent } from '../funfair-card/funfair-card.component';
import { FunfairInfoCardComponent } from '../funfair-info-card/funfair-info-card.component';
import { FunfairVisibilityCardComponent } from '../funfair-visibility-card/funfair-visibility-card.component';
import { FunfairMapCardComponent } from '../funfair-map-card/funfair-map-card.component';
import { FunfairFavoritesCardComponent } from '../funfair-favorites-for-you-card/funfair-favorites-card.component';
import { FunfairVisualStateService } from '../../services/funfair-visual-state.service';
import { FUNFAIR_MODULE_INFO } from '../../feature-funfair-module';
import { ModuleInfo } from '@sw-code/urbo-core';

@Component({
  selector: 'lib-funfair-section',
  templateUrl: './funfair-section.component.html',
  imports: [TranslocoDirective, SectionComponent],
})
export class FunfairSectionComponent {
  private readonly funfairBookmarkService = inject(FunfairBookmarkService);
  private readonly favorites$ = this.funfairBookmarkService
    .getBookmarkedPOIs$()
    .pipe(map((favorites) => favorites.length > 0));
  private readonly visualState = inject(FunfairVisualStateService);
  private readonly moduleInfo: ModuleInfo = inject(FUNFAIR_MODULE_INFO);

  protected readonly icon: string = this.moduleInfo.icon;

  items = [
    { component: FunfairCardComponent, visible$: of(this.visualState.targetTimeSet) },
    { component: FunfairMapCardComponent },
    {
      component: FunfairFavoritesCardComponent,
      visible$: this.favorites$,
    },
    { component: FunfairInfoCardComponent },
    { component: FunfairVisibilityCardComponent },
  ];
}
