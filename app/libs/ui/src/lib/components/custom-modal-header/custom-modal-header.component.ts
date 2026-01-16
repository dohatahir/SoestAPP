import { NgClass } from '@angular/common';
import {
  AfterViewInit,
  ChangeDetectorRef,
  Component,
  EventEmitter,
  inject,
  Input,
  OnChanges,
  OnInit,
  Output,
  signal,
  SimpleChanges,
  ViewChild,
} from '@angular/core';
import { IonSearchbar } from '@ionic/angular/standalone';
import { TranslocoDirective } from '@jsverse/transloco';
import { MapNavigationService, ModalBreakpointService } from '@sw-code/urbo-core';
import { filter, take } from 'rxjs';
import {
  DragEndEvent,
  LibOnDragDirective,
} from '../../directives/drag-action/drag-action.directive';
import {
  CustomButtonColorScheme,
  CustomButtonType,
} from '../../enums/custom-button-schemes.types.enum';
import { IconFontSize } from '../../enums/custom-icon.enums';
import { CustomHorizontalButtonComponent } from '../custom-horizontal-button/custom-horizontal-button.component';
import { GeneralIconComponent } from '../general-icon/general-icon.component';
import { RoundedIconButtonComponent } from '../rounded-icon-button/rounded-icon-button.component';

@Component({
  selector: 'lib-custom-modal-header',
  templateUrl: 'custom-modal-header.component.html',
  styleUrls: ['custom-modal-header.component.scss'],
  imports: [
    TranslocoDirective,
    NgClass,
    CustomHorizontalButtonComponent,
    IonSearchbar,
    RoundedIconButtonComponent,
    GeneralIconComponent,
    LibOnDragDirective,
  ],
})
export class CustomModalHeaderComponent implements OnInit, AfterViewInit, OnChanges {
  @ViewChild('searchbar', { static: false }) searchbar?: IonSearchbar;

  @Input() title = '';
  @Input() backgroundColor: 'primary-background' | 'transparent-background' = 'primary-background';
  @Input() filterPage: boolean = false;
  @Input() focusSearchOnInit: boolean = false;

  @Input() searchTerm: string = '';

  @Output() backNavigationClick = new EventEmitter<void>();
  @Output() searchChange = new EventEmitter<string>();
  @Output() toggleSearch = new EventEmitter<boolean>();

  public showBackButton = true;
  public internalSearchTerm = '';

  public readonly canActivateSearch = signal<boolean>(true);

  private lastEmittedTerm = '';

  protected readonly iconFontSize = IconFontSize;
  protected readonly customButtonType = CustomButtonType;
  protected readonly customButtonColorScheme = CustomButtonColorScheme;

  public readonly modalBreakpointService: ModalBreakpointService = inject(ModalBreakpointService);
  private readonly mapNavigationService: MapNavigationService = inject(MapNavigationService);

  private readonly cdr = inject(ChangeDetectorRef);

  ngOnInit(): void {
    this.showBackButton = this.backNavigationClick.observed;
    this.applyIncomingSearchTerm(this.searchTerm);
  }

  async ngAfterViewInit(): Promise<void> {
    if (this.focusSearchOnInit) {
      await this.modalBreakpointService.open();
      setTimeout(async () => {
        await this.searchbar?.setFocus();
      }, 300);
    }
  }

  ngOnChanges(changes: SimpleChanges): void {
    if ('searchTerm' in changes && !changes['searchTerm'].firstChange) {
      this.applyIncomingSearchTerm(changes['searchTerm'].currentValue ?? '');
    }
  }

  async changeBreakpoint() {
    try {
      this.mapNavigationService.isOnCategoryDetailsPage$
        .pipe(take(1))
        .subscribe(async (isOnCategoryDetailsPage) => {
          await this.modalBreakpointService?.toggle();
          if (!isOnCategoryDetailsPage) {
            this.modalBreakpointService.setModalToggled();
          }
        });
    } catch {
      console.warn('Could not change modal breakpoint');
    }
  }

  onBackNavigationClick(): void {
    this.backNavigationClick.emit();
  }

  readonly searchValue = signal<string>('');
  async onSearchInput(ev: Event): Promise<void> {
    const target = ev.target as HTMLIonSearchbarElement | null;
    const value = target?.value ?? '';
    this.searchChange.emit(String(value).trim());
    this.searchValue.set(value);
  }

  onSearchCleared(): void {
    this.searchChange.emit('');
  }

  enableSearchDelayed(event: DragEndEvent) {
    const threshold = 5;
    const delay = 100;
    if (event.distance < threshold) {
      this.canActivateSearch.set(true);
    } else {
      setTimeout(() => {
        this.canActivateSearch.set(true);
      }, delay);
    }
  }

  disableSearch() {
    this.canActivateSearch.set(false);
  }

  openSearchbar(): void {
    if (this.canActivateSearch()) {
      this.toggleSearch.emit(true);
    }
  }

  closeSearchbar(): void {
    this.searchChange.emit('');
  }

  onSearchClick(event: PointerEvent): void {
    event.stopPropagation();
    event.preventDefault();
    void this.modalBreakpointService
      ?.open()
      .then(() => {
        void this.searchbar?.setFocus();
      })
      .catch();
  }

  private applyIncomingSearchTerm(incomingRaw: string): void {
    const incoming = incomingRaw.trim();
    this.internalSearchTerm = incoming;
    if (incoming !== this.lastEmittedTerm) {
      this.lastEmittedTerm = incoming;
      this.searchChange.emit(incoming);
    }
    this.cdr.markForCheck();
  }

  protected readonly filter = filter;
}
