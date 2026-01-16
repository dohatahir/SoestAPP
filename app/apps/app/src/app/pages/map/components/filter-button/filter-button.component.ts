import {
  Component,
  DestroyRef,
  EventEmitter,
  HostBinding,
  inject,
  Input,
  OnInit,
  Output,
} from '@angular/core';
import { GeneralIconComponent, IconFontSize, IconType } from '@sw-code/urbo-ui';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { NgStyle } from '@angular/common';
import { DesignConfigService, PerTheme, selectByTheme } from '@sw-code/urbo-core';

@Component({
  selector: 'app-filter-button',
  templateUrl: './filter-button.component.html',
  styleUrls: ['./filter-button.component.scss'],
  imports: [GeneralIconComponent, NgStyle],
})
export class FilterButtonComponent implements OnInit {
  @Input() selected: boolean = false;
  @Input() title: string = '';
  @Input() iconConfig!: { icon: string; color: PerTheme<string | undefined> };
  @Output() toggleSelection = new EventEmitter<void>();

  protected readonly iconFontSize = IconFontSize;
  protected readonly iconType = IconType;

  private readonly themeService = inject(DesignConfigService);
  private readonly destroyRef: DestroyRef = inject(DestroyRef);

  @HostBinding('style.--category-icon-color')
  resolvedIconColor?: string;

  @HostBinding('attr.data-selected')
  get dataSelected(): string {
    return this.selected ? 'true' : 'false';
  }

  ngOnInit(): void {
    this.subscribeToDarkModeChanges();
  }

  getMaskedSvgStyle(iconUrl: string): Record<string, string> {
    const color = this.effectiveIconColor;
    return {
      WebkitMaskImage: `url(${iconUrl})`,
      maskImage: `url(${iconUrl})`,
      WebkitMaskRepeat: 'no-repeat',
      maskRepeat: 'no-repeat',
      WebkitMaskPosition: 'center',
      maskPosition: 'center',
      WebkitMaskSize: 'contain',
      maskSize: 'contain',
      backgroundColor: color,
      width: '1.5rem',
      height: '1.75rem',
      display: 'inline-block',
    };
  }

  get effectiveIconColor(): string {
    if (!this.selected) {
      return 'var(--Main-Foreground, rgba(0, 0, 0, 0.7))';
    }
    return this.resolvedIconColor || 'var(--Main-Foreground, #000)';
  }

  private subscribeToDarkModeChanges(): void {
    this.themeService.themeName$.pipe(takeUntilDestroyed(this.destroyRef)).subscribe((theme) => {
      this.resolvedIconColor = selectByTheme(theme, this.iconConfig.color);
    });
  }

  isBlobUrl(url: string): boolean {
    return url.startsWith('blob:');
  }
}
