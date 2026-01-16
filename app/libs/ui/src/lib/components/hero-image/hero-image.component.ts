import { Component, computed, DestroyRef, inject, input, OnInit, signal } from '@angular/core';
import { LightboxDirective } from '../../directives/lightbox/lightbox.directive';
import { Observable } from 'rxjs';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { ImageResource } from '@sw-code/urbo-core';

@Component({
  selector: 'lib-hero-image',
  standalone: true,
  templateUrl: './hero-image.component.html',
  styleUrls: ['./hero-image.component.scss'],
  imports: [LightboxDirective],
})
export class HeroImageComponent implements OnInit {
  readonly thumbnail = input.required<ImageResource | null>();
  readonly image = input.required<ImageResource>();

  readonly description = input.required<string>();
  readonly goFullscreenOnTap = input<boolean>(false);

  protected readonly isHighResAvailable = signal<boolean>(false);

  protected readonly currentImg = computed(() => {
    const preview = this.thumbnail() ?? this.image();
    return this.isHighResAvailable() ? this.image() : preview;
  });

  private readonly destroyRef = inject(DestroyRef);

  ngOnInit(): void {
    preloadImageAsync(this.image().src)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe(() => this.isHighResAvailable.set(true));
  }
}

function preloadImageAsync(src: string): Observable<void> {
  return new Observable<void>((subscriber) => {
    const tmpImageElement = new Image();

    tmpImageElement.onload = () => {
      subscriber.next();
      subscriber.complete();
    };

    tmpImageElement.onerror = (err) => {
      subscriber.error(err);
    };

    tmpImageElement.src = src;

    return function teardown() {
      tmpImageElement.onload = null;
      tmpImageElement.onerror = null;
      tmpImageElement.src = '';
    };
  });
}
