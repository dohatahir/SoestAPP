import { TestBed } from '@angular/core/testing';
import { CORE_MODULE_CONFIG, CoreModuleConfig } from '../../core-module.config';
import { Image } from '../../models/feed-item.model';
import { ImageService } from './image.service';

describe('ImageService', () => {
  let service: ImageService;

  const mockAppConfig: CoreModuleConfig = {
    apiBaseUrl: 'http://test-api.com',
  } as any;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [ImageService, { provide: CORE_MODULE_CONFIG, useValue: mockAppConfig }],
    });

    service = TestBed.inject(ImageService);
  });

  describe('getImageUrl', () => {
    it('should return null when image is null', () => {
      expect(service.getThumbnailImageUrl(null)).toBeNull();
    });

    it('should return null when image is undefined', () => {
      expect(service.getThumbnailImageUrl(undefined)).toBeNull();
    });

    it('should return null when image.fileName is falsy', () => {
      const image: Image = { thumbnail: { filename: '' } } as Image;
      expect(service.getThumbnailImageUrl(image)).toBeNull();
    });

    it('should return the correct URL when image.fileName is truthy', () => {
      const fileName = 'test.jpg';
      const image: Image = {
        thumbnail: { filename: fileName },
        highRes: { filename: fileName },
      } as Image;
      const expectedUrl = `${mockAppConfig.apiBaseUrl}/files/${fileName}`;

      expect(service.getThumbnailImageUrl(image)).toBe(expectedUrl);
      expect(service.getHighResImageUrl(image)).toBe(expectedUrl);
    });

    it('should construct the full resource', () => {
      const fileName = 'test.jpg';

      const image: Image = {
        thumbnail: { filename: undefined, width: 20, height: 20 },
        highRes: { filename: fileName, width: undefined, height: undefined },
      } satisfies Image;

      const expectedUrl = `${mockAppConfig.apiBaseUrl}/files/${fileName}`;

      expect(service.thumbnailResource(image)).toEqual(null);
      expect(service.highResResource(image)).toEqual({
        src: expectedUrl,
        width: undefined,
        height: undefined,
      });
    });
  });
});
