import { DestroyRef, inject, Injectable } from '@angular/core';
import { CORE_MODULE_CONFIG } from '../../../core-module.config';
import { MapService } from '../map.service';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { enumerate } from '../../../util/array';
import { DesignConfigService } from '../../design/design-config.service';

@Injectable({ providedIn: 'root' })
export class MapIconService {
  private readonly mapService = inject(MapService);
  private readonly loadingIcons: Set<string> = new Set();
  private readonly config = inject(CORE_MODULE_CONFIG);
  private readonly destroyRef = inject(DestroyRef);
  private readonly designConfigService = inject(DesignConfigService);
  private readonly familyFont = `'Open Sans Regular', 'Noto Sans Regular', 'Arial'`;

  setupIconHandling(): void {
    this.mapService.onMapReady.pipe(takeUntilDestroyed(this.destroyRef)).subscribe(() => {
      const map = this.mapService.getMap();
      map.on('styleimagemissing', async (e) => this.handleMissingIcon(e));
    });
  }

  // eslint-disable-next-line
  private async handleMissingIcon(e: any): Promise<void> {
    if (e.id === 'atm_11') return;

    const missingIconId = e.id;

    const isSimpleMarker = missingIconId.startsWith('simple_');
    const isClusterMarker = missingIconId.startsWith('cluster_');

    const baseIconId =
      isSimpleMarker || isClusterMarker
        ? missingIconId.substring(missingIconId.indexOf('_') + 1)
        : missingIconId;

    let baseUrl = baseIconId;
    let color = this.defaultAccentColor();
    let title = '';

    const separatorIndex = baseIconId.indexOf('|');
    if (separatorIndex !== -1) {
      const parts = baseIconId.split('|');

      baseUrl = parts[0];

      if (parts.length === 2) {
        if (isSimpleMarker || isClusterMarker) {
          color = parts[1] ?? this.defaultAccentColor();
          title = '';
        } else {
          color = this.defaultAccentColor();
          title = parts[1];
        }
      } else if (parts.length >= 3) {
        color = parts[1] ?? this.defaultAccentColor();
        title = parts[2] ?? '';
      }
    }

    await this.loadIcon(missingIconId, baseUrl, title, color, isSimpleMarker, isClusterMarker);
  }

  async loadIcon(
    iconId: string,
    iconUrl: string,
    title: string,
    accentColor?: string,
    isSimpleMarker: boolean = false,
    isClusterMarker: boolean = false,
  ): Promise<void> {
    const map = this.mapService.getMap();
    let image: HTMLImageElement;

    if (!map.hasImage(iconId) && !this.loadingIcons.has(iconId)) {
      this.loadingIcons.add(iconId);
      try {
        if (iconUrl.startsWith('blob:') || iconUrl.startsWith('http')) {
          const response = await fetch(iconUrl);
          const text = await response.text();
          const treatedSvg = text.trim().startsWith('<svg') ? text : undefined;

          const modifiedSvg = this.modifySvg(
            treatedSvg ?? '',
            !!treatedSvg,
            title,
            accentColor,
            isSimpleMarker,
            isClusterMarker,
          );

          image = await this.svgToImage(modifiedSvg ?? text);
        } else {
          const svgUrl = this.getMaterialSymbolSvgUrl(iconUrl);
          const svgText = await this.fetchSvg(svgUrl);

          const modifiedSvg = this.modifySvg(
            svgText,
            false,
            title ?? '',
            accentColor,
            isSimpleMarker,
            isClusterMarker,
          );

          image = await this.svgToImage(modifiedSvg);
        }

        await this.registerIconWithMap(iconId, image, map);
      } catch (error) {
        console.error(`Error processing icon ${iconId}:`, error);
      } finally {
        this.loadingIcons.delete(iconId);
      }
    }
  }

  private async registerIconWithMap(
    iconKey: string,
    image: HTMLImageElement,
    map: maplibregl.Map,
  ): Promise<void> {
    try {
      map.addImage(iconKey, image, { pixelRatio: this.config.map.pixelRatio });
    } catch (error) {
      console.error(`Error adding icon ${iconKey} to the map:`, error);
      throw error;
    }
  }

  private getMaterialSymbolSvgUrl(iconKey: string): string {
    const baseIconKey = iconKey.split('-')[0];
    return `/assets/map/icons/${baseIconKey}.svg`;
  }

  private async fetchSvg(url: string): Promise<string> {
    const response = await fetch(url);
    if (!response.ok) {
      throw new Error(`Failed to fetch SVG from ${url}`);
    }
    return response.text();
  }

  private modifySvg(
    svgText: string,
    customIcon: boolean,
    title: string,
    accentColor?: string,
    isSimpleMarker: boolean = false,
    isClusterMarker: boolean = false,
  ): string {
    if (accentColor && !CSS.supports('color', accentColor)) {
      accentColor = undefined;
    }

    if (isClusterMarker) {
      return this.createClusterIcon(svgText, accentColor);
    } else if (isSimpleMarker) {
      return this.createSimpleRoundedIcon(svgText, accentColor);
    } else {
      return this.createIconWithText(svgText, customIcon, title, accentColor);
    }
  }

  private createClusterIcon(svgText: string, accentColor?: string): string {
    const parser = new DOMParser();
    const pictogramDoc = parser.parseFromString(svgText, 'image/svg+xml');
    const pictogramSvg = pictogramDoc.documentElement;

    const pixelRatio = Math.max(1, this.config.map.pixelRatio ?? 1);

    const cardFill = this.mainBackground();
    const mainForeground = this.mainForeground();
    const foreground = accentColor ?? mainForeground;
    const pictColor = foreground;
    const borderColor = foreground;

    const STROKE_WIDTH = 2;

    const CARD_W = 36,
      CARD_H = 36,
      R = 18;

    const DUPLICATION_WIDTH = 10; // scatter three cards along this distance

    const W = CARD_W + DUPLICATION_WIDTH;
    const H = CARD_H;

    const outDoc = document.implementation.createDocument(
      'http://www.w3.org/2000/svg',
      'svg',
      null,
    );

    const root = outDoc.documentElement;

    const visualScale = 2;
    const bleed = 1;
    root.setAttribute('xmlns', 'http://www.w3.org/2000/svg');
    root.setAttribute('viewBox', `${-bleed} ${-bleed} ${W + 2 * bleed} ${H + 2 * bleed}`);
    root.setAttribute('width', String(W * pixelRatio * visualScale));
    root.setAttribute('height', String(H * pixelRatio * visualScale));
    root.setAttribute('shape-rendering', 'geometricPrecision');
    root.setAttribute('text-rendering', 'geometricPrecision');
    root.setAttribute('image-rendering', 'optimizeQuality');

    const addCard = (
      x: number,
      y: number,
      w: number,
      h: number,
      r: number,
      fill: string,
      stroke: string,
    ) => {
      const g = outDoc.createElementNS('http://www.w3.org/2000/svg', 'g');
      const rect = outDoc.createElementNS('http://www.w3.org/2000/svg', 'rect');
      rect.setAttribute('x', String(x + STROKE_WIDTH));
      rect.setAttribute('y', String(y + STROKE_WIDTH));
      rect.setAttribute('width', String(w - STROKE_WIDTH * 2)); // stroke is left and right, thus *2
      rect.setAttribute('height', String(h - STROKE_WIDTH * 2)); // stroke is left and right, thus *2
      rect.setAttribute('rx', String(r));
      rect.setAttribute('ry', String(r));
      rect.setAttribute('fill', fill);
      rect.setAttribute('stroke', stroke);
      rect.setAttribute('stroke-width', String(STROKE_WIDTH));
      g.appendChild(rect);
      return g;
    };

    const stackSize = 3;

    const stack = enumerate(stackSize).map((index) => {
      const percentage = index / (stackSize - 1);
      return { x: DUPLICATION_WIDTH * percentage, y: 0 };
    });

    stack.forEach(({ x, y }) => {
      root.appendChild(addCard(x, y, CARD_W, CARD_H, R, cardFill, borderColor));
    });

    const parseViewBox = (el: Element) => {
      let vbX = 0,
        vbY = 0,
        vbW = 24,
        vbH = 24;
      const vbAttr = el.getAttribute('viewBox');
      if (vbAttr) {
        const parts = vbAttr.split(/\s+|,/);
        if (parts.length === 4) {
          vbX = Number.parseFloat(parts[0]);
          vbY = Number.parseFloat(parts[1]);
          vbW = Number.parseFloat(parts[2]);
          vbH = Number.parseFloat(parts[3]);
        }
      } else {
        const w = Number.parseFloat(el.getAttribute('width') ?? '') || 24;
        const h = Number.parseFloat(el.getAttribute('height') ?? '') || 24;
        vbW = w;
        vbH = h;
      }
      return { vbX, vbY, vbW, vbH };
    };

    const { vbX, vbY, vbW, vbH } = parseViewBox(pictogramSvg);
    const ICON_MAX = 20;
    const scale = ICON_MAX / Math.max(vbW || 24, vbH || 24);

    const top = stack.at(-1) || { x: 0, y: 0 };
    const iconX = top.x + (CARD_W - vbW * scale) / 2 - vbX * scale;
    const iconY = top.y + (CARD_H - vbH * scale) / 2 - vbY * scale;

    const gIcon = outDoc.createElementNS('http://www.w3.org/2000/svg', 'g');
    gIcon.setAttribute('transform', `translate(${iconX}, ${iconY}) scale(${scale})`);

    pictogramDoc.querySelectorAll('path, rect, circle, ellipse, polygon, polyline').forEach((p) => {
      const cp = p.cloneNode(true) as Element;
      cp.setAttribute('fill', pictColor);
      cp.setAttribute('vector-effect', 'non-scaling-stroke');
      if (cp.getAttribute('stroke')) cp.setAttribute('stroke', 'none');
      gIcon.appendChild(cp);
    });

    root.appendChild(gIcon);

    const serializer = new XMLSerializer();
    return serializer.serializeToString(root);
  }

  private createSimpleRoundedIcon(svgText: string, accentColor?: string): string {
    const parser = new DOMParser();
    const svgDoc = parser.parseFromString(svgText, 'image/svg+xml');
    const svgElement = svgDoc.documentElement;

    const pixelRatio = this.config.map.pixelRatio ?? 1;

    const PILL_HEIGHT = 40;
    const ICON_SIZE = 24;
    const STROKE_WIDTH = 2;

    const circleDiameter = PILL_HEIGHT;
    const totalSize = circleDiameter + STROKE_WIDTH;

    const { vbX, vbY, vbW, vbH } = this.parseViewBox(svgElement);
    const scale = ICON_SIZE / Math.max(vbW || 24, vbH || 24);

    svgElement.removeAttribute('width');
    svgElement.removeAttribute('height');

    while (svgElement.firstChild) {
      svgElement.removeChild(svgElement.firstChild);
    }

    const maximumBackground = this.mainBackground();
    const foreground = accentColor ?? this.mainForeground();
    const pictogramColor = foreground;
    const borderColor = foreground;

    const STROKE = 2;
    const GAP = 0;
    const STEM = 8;
    const R = 6;
    const BOTTOM_PAD = 4;

    const center = totalSize / 2;
    const circleRadius = (circleDiameter - STROKE_WIDTH) / 2;

    const stemY1 = totalSize + GAP;
    const stemY2 = stemY1 + STEM;
    const cy = stemY2 + R + STROKE / 2;
    const extra = cy + R + STROKE / 2 - totalSize + BOTTOM_PAD;
    const totalHeight = totalSize + extra;

    const circle = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
    circle.setAttribute('cx', String(center));
    circle.setAttribute('cy', String(center));
    circle.setAttribute('r', String(circleRadius));
    circle.setAttribute('fill', maximumBackground);
    circle.setAttribute('stroke', borderColor);
    circle.setAttribute('stroke-width', String(STROKE_WIDTH));
    svgElement.appendChild(circle);

    const line = document.createElementNS('http://www.w3.org/2000/svg', 'line');
    line.setAttribute('x1', String(center));
    line.setAttribute('y1', String(stemY1));
    line.setAttribute('x2', String(center));
    line.setAttribute('y2', String(stemY2));
    line.setAttribute('stroke', borderColor);
    line.setAttribute('stroke-width', String(STROKE));
    line.setAttribute('stroke-linecap', 'round');
    svgElement.appendChild(line);

    const ring = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
    ring.setAttribute('cx', String(center));
    ring.setAttribute('cy', String(cy));
    ring.setAttribute('r', String(R));
    ring.setAttribute('fill', maximumBackground);
    ring.setAttribute('stroke', borderColor);
    ring.setAttribute('stroke-width', String(STROKE));
    svgElement.appendChild(ring);

    const g = document.createElementNS('http://www.w3.org/2000/svg', 'g');

    const iconX = center - (vbW * scale) / 2 - vbX * scale;
    const iconY = center - (vbH * scale) / 2 - vbY * scale;

    g.setAttribute('transform', `translate(${iconX}, ${iconY}) scale(${scale})`);

    const originalDoc = parser.parseFromString(svgText, 'image/svg+xml');
    const originalPaths = originalDoc.querySelectorAll('path');
    originalPaths.forEach((path) => {
      const clonedPath = path.cloneNode(true) as Element;
      clonedPath.setAttribute('fill', pictogramColor);
      g.appendChild(clonedPath);
    });

    svgElement.appendChild(g);

    const bbox = document.createElementNS('http://www.w3.org/2000/svg', 'rect');
    bbox.setAttribute('x', '0');
    bbox.setAttribute('y', '0');
    bbox.setAttribute('width', String(totalSize));
    bbox.setAttribute('height', String(totalHeight));
    bbox.setAttribute('fill', 'none');
    bbox.setAttribute('stroke', 'none');
    svgElement.insertBefore(bbox, svgElement.firstChild);

    svgElement.setAttribute('viewBox', `0 0 ${totalSize} ${totalHeight}`);
    svgElement.setAttribute('width', String(totalSize * pixelRatio));
    svgElement.setAttribute('height', String(totalHeight * pixelRatio));

    const serializer = new XMLSerializer();
    return serializer.serializeToString(svgElement);
  }

  private createIconWithText(
    svgText: string,
    customIcon: boolean,
    title: string,
    accentColor?: string,
  ): string {
    const parser = new DOMParser();
    const svgDoc = parser.parseFromString(svgText, 'image/svg+xml');
    const svgElement = svgDoc.documentElement;

    const pixelRatio = this.config.map.pixelRatio ?? 1;
    const H = 40;
    const PAD_L = 12;
    const PAD_R = 12;
    const GAP = 8;
    const ICON_H = customIcon ? 18 : 20;
    const MAX_W = 220;

    const FONT_SIZE = 14;
    const FONT_WEIGHT = 600;
    const contentFont = this.familyFont;
    const SAFETY = 10;

    const { vbX, vbY, vbW, vbH } = this.parseViewBox(svgElement);
    const scale = ICON_H / Math.max(vbW || 24, vbH || 24);

    svgElement.removeAttribute('width');
    svgElement.removeAttribute('height');

    const kids = Array.from(svgElement.childNodes);
    const g = document.createElementNS('http://www.w3.org/2000/svg', 'g');
    kids.forEach((c) => g.appendChild(c));
    svgElement.appendChild(g);

    const iconX = PAD_L - vbX * scale;
    const iconY = (H - vbH * scale) / 2 - vbY * scale;
    g.setAttribute('transform', `translate(${iconX}, ${iconY}) scale(${scale})`);

    const maximumBackground = this.mainBackground();
    const mainForeground = this.mainForeground();
    const foreground = accentColor ?? mainForeground;
    const pictogramColor = foreground;
    const borderColor = foreground;

    g.querySelectorAll('path').forEach((p) => p.setAttribute('fill', pictogramColor));

    const rawText = title ?? '';
    const textX = PAD_L + ICON_H + GAP;
    const textY = H / 2;

    const maxTextWidth = Math.max(0, MAX_W - (PAD_L + ICON_H + GAP + PAD_R) - SAFETY);

    const textDisplay = this.ellipsizeToWidth(
      rawText,
      maxTextWidth,
      FONT_SIZE,
      FONT_WEIGHT,
      contentFont,
    );
    const textWidth = this.measureTextPx(textDisplay, FONT_SIZE, FONT_WEIGHT, contentFont);
    const pillW = Math.min(MAX_W, PAD_L + ICON_H + GAP + textWidth + PAD_R + SAFETY);

    this.addPillBackground(svgElement, pillW, H, maximumBackground, borderColor);

    const { totalHeight } = this.addBottomPin(svgElement, pillW, H, borderColor, maximumBackground);

    svgElement.setAttribute('viewBox', `0 0 ${pillW} ${totalHeight}`);
    svgElement.setAttribute('width', String(pillW * pixelRatio));
    svgElement.setAttribute('height', String(totalHeight * pixelRatio));

    this.addInlineText(
      svgElement,
      textDisplay,
      textX,
      textY,
      FONT_SIZE,
      mainForeground,
      String(FONT_WEIGHT),
      contentFont,
    );

    const serializer = new XMLSerializer();
    return serializer.serializeToString(svgElement);
  }

  private parseViewBox(svgElement: Element): {
    vbX: number;
    vbY: number;
    vbW: number;
    vbH: number;
  } {
    let vbX = 0,
      vbY = 0,
      vbW = 960,
      vbH = 960;
    const vbAttr = svgElement.getAttribute('viewBox');
    if (vbAttr) {
      const parts = vbAttr.split(/\s+|,/);
      if (parts.length === 4) {
        vbX = Number.parseFloat(parts[0]);
        vbY = Number.parseFloat(parts[1]);
        vbW = Number.parseFloat(parts[2]);
        vbH = Number.parseFloat(parts[3]);
      }
    }
    return { vbX, vbY, vbW, vbH };
  }

  private measureTextPx(
    text: string,
    fontSize = 14,
    fontWeight = 600,
    fontFamily = this.familyFont,
  ): number {
    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d');
    if (!ctx) return text.length * fontSize * 0.6;
    ctx.font = `${fontWeight} ${fontSize}px ${fontFamily}`;
    return ctx.measureText(text).width;
  }

  private ellipsizeToWidth(
    text: string,
    maxWidthPx: number,
    fontSize = 14,
    fontWeight = 600,
    fontFamily = this.familyFont,
  ): string {
    const measure = (s: string) => this.measureTextPx(s, fontSize, fontWeight, fontFamily);
    if (measure(text) <= maxWidthPx) return text;

    const ellipsis = '…';
    if (measure(ellipsis) > maxWidthPx) return '';

    let lo = 0,
      hi = text.length;
    while (lo < hi) {
      const mid = Math.floor((lo + hi) / 2);
      const candidate = text.slice(0, mid) + ellipsis;
      if (measure(candidate) <= maxWidthPx) lo = mid + 1;
      else hi = mid;
    }
    return text.slice(0, Math.max(0, lo - 1)) + ellipsis;
  }

  private addPillBackground(
    svgElement: Element,
    width: number,
    height: number,
    fill: string,
    stroke: string,
  ): void {
    const rx = height / 2;
    const rect = document.createElementNS('http://www.w3.org/2000/svg', 'rect');
    rect.setAttribute('x', '1');
    rect.setAttribute('y', '1');
    rect.setAttribute('width', String(width - 2));
    rect.setAttribute('height', String(height - 2));
    rect.setAttribute('rx', String(rx));
    rect.setAttribute('ry', String(rx));
    rect.setAttribute('fill', fill);
    rect.setAttribute('stroke', stroke);
    rect.setAttribute('stroke-width', '2');

    const first = svgElement.firstChild;
    if (first) {
      svgElement.insertBefore(rect, first);
    } else {
      svgElement.appendChild(rect);
    }
  }

  private addBottomPin(
    svgElement: Element,
    pillWidth: number,
    pillHeight: number,
    strokeColor: string,
    fillColor: string,
  ): { totalHeight: number } {
    const STROKE = 2;
    const GAP = 0;
    const STEM = 8;
    const R = 6;
    const BOTTOM_PAD = 4;

    const cx = pillWidth / 2;

    const stemY1 = pillHeight + GAP;
    const stemY2 = stemY1 + STEM;
    const cy = stemY2 + R + STROKE / 2;

    const line = document.createElementNS('http://www.w3.org/2000/svg', 'line');
    line.setAttribute('x1', String(cx));
    line.setAttribute('y1', String(stemY1));
    line.setAttribute('x2', String(cx));
    line.setAttribute('y2', String(stemY2));
    line.setAttribute('stroke', strokeColor);
    line.setAttribute('stroke-width', String(STROKE));
    line.setAttribute('stroke-linecap', 'round');
    svgElement.appendChild(line);

    const ring = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
    ring.setAttribute('cx', String(cx));
    ring.setAttribute('cy', String(cy));
    ring.setAttribute('r', String(R));
    ring.setAttribute('fill', fillColor);
    ring.setAttribute('stroke', strokeColor);
    ring.setAttribute('stroke-width', String(STROKE));
    svgElement.appendChild(ring);

    const extra = cy + R + STROKE / 2 - pillHeight + BOTTOM_PAD;

    const bbox = document.createElementNS('http://www.w3.org/2000/svg', 'rect');
    bbox.setAttribute('x', '0');
    bbox.setAttribute('y', '0');
    bbox.setAttribute('width', String(pillWidth));
    bbox.setAttribute('height', String(pillHeight + extra));
    bbox.setAttribute('fill', 'none');
    bbox.setAttribute('stroke', 'none');
    const first = svgElement.firstChild;
    if (first) svgElement.insertBefore(bbox, first);

    return { totalHeight: pillHeight + extra };
  }

  private addInlineText(
    svgElement: Element,
    textValue: string,
    x: number,
    y: number,
    fontSizePx: number,
    color: string,
    weight: string,
    fontFamily?: string,
  ): void {
    const contentFont = fontFamily || 'Noto Sans';

    const text = document.createElementNS('http://www.w3.org/2000/svg', 'text');
    text.setAttribute('x', String(x));
    text.setAttribute('y', String(y));
    text.setAttribute('text-anchor', 'start');
    text.setAttribute('dominant-baseline', 'central');

    text.setAttribute('font-size', String(fontSizePx));
    text.setAttribute('font-family', contentFont);
    text.setAttribute('font-weight', weight);
    text.setAttribute('font-style', 'normal');

    text.setAttribute('fill', color);

    text.textContent = textValue;
    svgElement.appendChild(text);
  }

  private async svgToImage(svgData: string): Promise<HTMLImageElement> {
    return new Promise((resolve, reject) => {
      const image = new Image();
      const blob = new Blob([svgData], { type: 'image/svg+xml' });
      const url = URL.createObjectURL(blob);

      image.onload = () => {
        resolve(image);
        URL.revokeObjectURL(url);
      };
      image.onerror = () => {
        reject(new Error('Failed to load SVG image'));
        URL.revokeObjectURL(url);
      };

      image.src = url;
    });
  }

  private mainBackground(): string {
    return this.designConfigService.getColors().background?.layer4 || '#000';
  }

  private mainForeground(): string {
    return this.designConfigService.getColors().foreground?.main || '#FFF';
  }

  private defaultAccentColor(): string {
    return this.designConfigService.getColors()?.accent?.grey ?? '#000';
  }
}
