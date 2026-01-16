import { Directive, ElementRef, inject, Input, OnInit } from '@angular/core';
import PhotoSwipe, { SlideData } from 'photoswipe';

@Directive({
  selector: '[libLightbox]',
  standalone: true,
})
export class LightboxDirective implements OnInit {
  @Input() images: SlideData[] = [];
  lightbox?: PhotoSwipe;
  private readonly el = inject(ElementRef);

  ngOnInit() {
    this.el.nativeElement.addEventListener('click', () => {
      this.openLightbox();
    });
  }

  openLightbox(index = 0) {
    const normalizedImages: SlideData[] = this.images.map((img) => ({
      ...img,
      width: img.width ?? img.w ?? 4000,
      height: img.height ?? img.h ?? 4000,
    }));

    const options = {
      index,
      zoom: false,
      arrowPrev: true,
      arrowNext: true,
      bgOpacity: 1,
      dataSource: normalizedImages,
    };

    this.lightbox = new PhotoSwipe(options);
    this.lightbox.init();
  }
}
