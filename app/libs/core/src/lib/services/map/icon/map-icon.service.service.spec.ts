import { TestBed } from '@angular/core/testing';
import { MapIconService } from './map-icon.service';
import { DesignConfigService } from '../../design/design-config.service';
import { CORE_MODULE_CONFIG } from '../../../core-module.config';

describe('MapIconService', () => {
  let service: MapIconService;
  let themeServiceMock: Partial<DesignConfigService>;

  beforeEach(() => {
    themeServiceMock = {};

    TestBed.configureTestingModule({
      providers: [
        MapIconService,
        DesignConfigService,
        {
          provide: CORE_MODULE_CONFIG,
          useValue: { map: { pixelRatio: 1 } },
        },
        {
          provide: DesignConfigService,
          useValue: themeServiceMock,
        },
      ],
    });

    service = TestBed.inject(MapIconService);
  });

  afterEach(() => {
    vi.resetAllMocks();
    (global as any).fetch = undefined;
  });

  it('should create the service', () => {
    expect(service).toBeTruthy();
  });

  it('should measure text width correctly', () => {
    const text = 'Test';
    const width = (service as any).measureTextPx(text, 14, 600, 'Noto Sans');
    expect(typeof width).toBe('number');
    expect(width).toBeGreaterThan(0);
  });

  it('should ellipsize text that is too long', () => {
    const longText = 'This is a very long text that should be ellipsized';
    const ellipsized = (service as any).ellipsizeToWidth(longText, 50, 14, 600, 'Noto Sans');
    expect(ellipsized).toContain('…');
    expect(ellipsized.length).toBeLessThan(longText.length);
  });

  it('should parse viewBox correctly', () => {
    const parser = new DOMParser();
    const svgDoc = parser.parseFromString('<svg viewBox="0 0 100 200"></svg>', 'image/svg+xml');
    const svgElement = svgDoc.documentElement;

    const viewBox = (service as any).parseViewBox(svgElement);
    expect(viewBox).toEqual({
      vbX: 0,
      vbY: 0,
      vbW: 100,
      vbH: 200,
    });
  });
});
