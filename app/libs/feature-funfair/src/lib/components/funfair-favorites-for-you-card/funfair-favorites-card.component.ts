import {
  Component,
  DestroyRef,
  ElementRef,
  EventEmitter,
  inject,
  Input,
  OnInit,
  Output,
  Renderer2,
} from '@angular/core';
import { TranslocoDirective, TranslocoService } from '@jsverse/transloco';
import { Properties } from '../../models/feature.model';
import { Feature, Geometry } from 'geojson';
import { FunfairBookmarkService } from '../../services/funfair-bookmark.service';
import { firstValueFrom } from 'rxjs';
import { PredefinedCategory } from '../../models/funfair-category.model';
import { ContentCardComponent, IconColor, IconFontSize } from '@sw-code/urbo-ui';
import { FunfairPoiListPageComponent } from '../funfair-poi-list/funfair-poi-list-page.component';
import { Router } from '@angular/router';
import { NavService } from '@sw-code/urbo-core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';

@Component({
  selector: 'lib-funfair-favorites-card',
  templateUrl: './funfair-favorites-card.component.html',
  imports: [TranslocoDirective, ContentCardComponent],
})
export class FunfairFavoritesCardComponent implements OnInit {
  @Input() customButtonAction: boolean = false;
  @Output() buttonClick: EventEmitter<void> = new EventEmitter<void>();

  nextPage = FunfairPoiListPageComponent;
  savedFavorites: Feature<Geometry, Properties>[] = [];
  favoritesSubtitle = 0;
  favoritesContent = '';
  hasFavorites = false;
  readonly favoritesQueryParams = {
    mode: 'special',
    category: PredefinedCategory.favorites,
    pageType: 'poiList',
    deeplinking: 'true',
  };
  private readonly funfairBookmarkService = inject(FunfairBookmarkService);
  private readonly el: ElementRef = inject(ElementRef);
  private readonly renderer: Renderer2 = inject(Renderer2);
  private readonly translocoService = inject(TranslocoService);
  private readonly nav = inject(NavService);
  private readonly router = inject(Router);
  private readonly destroyRef = inject(DestroyRef);

  protected readonly iconFontSize = IconFontSize;
  protected readonly iconColor = IconColor;

  ngOnInit(): void {
    this.subscribeToFavorites();
  }

  private subscribeToFavorites() {
    this.funfairBookmarkService
      .getBookmarkedPOIs$()
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe((bookmarks) => {
        this.savedFavorites = bookmarks;
        this.hasFavorites = this.savedFavorites.length > 0;
        this.favoritesSubtitle = this.savedFavorites.length;
        this.favoritesContent = this.savedFavorites
          .map((feature) => feature.properties['name'] || 'Unknown')
          .join(', ');
        this.addOrRemoveFromDOM(this.hasFavorites);
      });
  }

  private addOrRemoveFromDOM(hasFavorites: boolean) {
    if (hasFavorites) {
      this.renderer.removeStyle(this.el.nativeElement, 'display');
    } else {
      this.renderer.setStyle(this.el.nativeElement, 'display', 'none');
    }
  }

  async buttonClicked() {
    const favouriteCategoryText = await firstValueFrom(
      this.translocoService.selectTranslate(
        'feature_funfair.map.category_list.categories.favorites',
        {},
      ),
    );
    if (this.customButtonAction) {
      await this.nav?.pushPage(
        this.nextPage,
        {
          isFromBookmark: true,
          categoryName: PredefinedCategory.favorites,
          categoryId: favouriteCategoryText,
          categories: [],
        },
        { animated: true },
      );
    } else {
      const favoritesQueryParams = {
        mode: 'special',
        category: PredefinedCategory.favorites,
        pageType: 'poiList',
        deeplinking: 'true',
      };

      await this.router.navigate(['/map'], {
        queryParams: favoritesQueryParams,
        replaceUrl: true,
      });
    }
  }
}
