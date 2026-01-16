import { Directive, ElementRef, inject, Input, OnChanges, Renderer2 } from '@angular/core';

@Directive({
  selector: 'img[libTintSvg]',
  standalone: true,
})
export class TintSvgDirective implements OnChanges {
  @Input() tintHex?: string;

  private readonly el = inject<ElementRef<HTMLImageElement>>(ElementRef);
  private readonly renderer = inject(Renderer2);

  async ngOnChanges(): Promise<void> {
    const img = this.el.nativeElement;
    if (!this.tintHex || !this.isSvgSrc(img.src)) return;

    try {
      const svgText = await this.fetchText(img.src);
      const tinted = this.tintSvg(svgText, this.tintHex);
      const wrapper = this.renderer.createElement('span');
      wrapper.innerHTML = tinted;
      const svg = wrapper.firstElementChild as SVGElement | null;
      if (!svg) return;

      if (img.className) svg.setAttribute('class', img.className);
      const w = img.getAttribute('width');
      const h = img.getAttribute('height');
      if (w) svg.setAttribute('width', w);
      if (h) svg.setAttribute('height', h);

      const parent = img.parentNode;
      if (!parent) return;
      parent.replaceChild(svg, img);
    } catch (err) {
      console.error('TintSvgDirective: failed to tint SVG', err);
    }
  }

  private isSvgSrc(src: string): boolean {
    return src.startsWith('blob:') || src.endsWith('.svg') || src.startsWith('data:image/svg+xml');
  }

  private async fetchText(url: string): Promise<string> {
    const res = await fetch(url);
    if (!res.ok) throw new Error('Fetch failed');
    return res.text();
  }

  private tintSvg(svgText: string, hex: string): string {
    const doc = new DOMParser().parseFromString(svgText, 'image/svg+xml');
    const svg = doc.documentElement;

    svg.querySelectorAll('[style]').forEach((n) => n.removeAttribute('style'));

    const colorize = (el: Element) => {
      const fill = el.getAttribute('fill');
      if (!fill || fill.toLowerCase() !== 'none') el.setAttribute('fill', hex);
      const stroke = el.getAttribute('stroke');
      if (stroke && stroke.toLowerCase() !== 'none') el.setAttribute('stroke', hex);
    };
    svg.querySelectorAll('*').forEach(colorize);

    return new XMLSerializer().serializeToString(svg);
  }
}
