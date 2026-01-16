import * as maplibregl from 'maplibre-gl';

type Padding = Required<maplibregl.PaddingOptions>;

const MODAL_OVERHANG_PX = 12;
const EXTRA_TOP_SPACE_PX = 40;
const MIN_STRIP_HEIGHT_PX = 120;

function cssPx(varName: string): number {
  const v = getComputedStyle(document.documentElement).getPropertyValue(varName);
  const n = Number.parseFloat(v);
  return Number.isFinite(n) ? n : 0;
}

function rectTop(el: Element | null): number | null {
  if (!el) return null;
  const r = (el as HTMLElement).getBoundingClientRect();
  return r.height > 0 ? r.top : null;
}

export function computeTopStripPadding(): Padding {
  const W = window.innerWidth;
  const H = window.innerHeight;

  const safeTop = cssPx('--safe-area-inset-top');
  const safeLeft = cssPx('--safe-area-inset-left');
  const safeRight = cssPx('--safe-area-inset-right');

  const modal = document.querySelector('ion-modal.map-modal');
  const header = document.querySelector('ion-header');
  const mapContainer = document.querySelector('.maplibregl-canvas-container, .maplibregl-map');
  const mapRect = mapContainer?.getBoundingClientRect();

  const headerBottom = header ? header.getBoundingClientRect().bottom : 0;
  let stripTop = Math.max(safeTop, headerBottom, mapRect ? mapRect.top : 0);

  const modalTopRaw = rectTop(modal);
  const modalTop = modalTopRaw ? modalTopRaw - MODAL_OVERHANG_PX : Math.round(H * 0.5);
  let stripBottom = Math.min(modalTop, mapRect ? mapRect.bottom : H);

  if (stripBottom - stripTop < MIN_STRIP_HEIGHT_PX) {
    stripBottom = Math.min(H, stripTop + MIN_STRIP_HEIGHT_PX);
  }

  stripTop += EXTRA_TOP_SPACE_PX;

  const top = Math.max(0, Math.floor(stripTop));
  const bottom = Math.max(0, Math.floor(H - stripBottom - EXTRA_TOP_SPACE_PX));
  const left = Math.max(0, Math.floor(Math.max(safeLeft, mapRect ? mapRect.left : 0)));
  const right = Math.max(0, Math.floor(Math.max(safeRight, mapRect ? W - mapRect.right : 0)));

  return { top, right, bottom, left };
}
