import { TestBed } from '@angular/core/testing';
import { ImageUploadHandler } from './image-upload-handler.service';
import { firstValueFrom, of } from 'rxjs';
import { CoreAdapter } from '../../core.adapter';

describe('ImageUploadHandler', () => {
  let service: ImageUploadHandler;
  let coreAdapterMock: Partial<CoreAdapter>;

  beforeEach(() => {
    global.URL.createObjectURL = vi.fn(() => 'http://mocked.url/objectURL');

    coreAdapterMock = {
      uploadSingleImage: vi.fn().mockImplementation(() => of('mockUploadedFilename')),
    };

    TestBed.configureTestingModule({
      providers: [ImageUploadHandler, { provide: CoreAdapter, useValue: coreAdapterMock }],
    });

    service = TestBed.inject(ImageUploadHandler);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  it('should add files correctly', async () => {
    const file = new File(['content'], 'test.png', { type: 'image/png' });
    const mockFileList: FileList = [file] as unknown as FileList;

    service.addFiles(mockFileList);

    const images = await firstValueFrom(service.images$);
    expect(images.length).toBe(1);
    expect(images[0].file.name).toBe('test.png');
  });

  it('should remove an image correctly', async () => {
    const file = new File(['content'], 'test.png', { type: 'image/png' });
    service.addFiles([file] as unknown as FileList);
    service.removeImage(0);

    const images = await firstValueFrom(service.images$);
    expect(images.length).toBe(0);
  });
});
