import { ToastController } from '@ionic/angular/standalone';
import { TestBed } from '@angular/core/testing';
import { Clipboard } from '@capacitor/clipboard';
import { TranslocoService } from '@jsverse/transloco';
import { BaseShareService } from './base-share.service';
import { DeviceService } from '../device/device.service';
import { Mock, MockInstance } from 'vitest';

vi.mock('@capacitor/clipboard', () => ({
  Clipboard: {
    write: vi.fn(),
  },
}));

vi.mock('../device/device.service', () => ({
  DeviceService: {
    isNativePlatform: vi.fn(),
  },
}));

describe('ShareService', () => {
  let service: BaseShareService;
  let toastController: ToastController;
  let toastSpy: MockInstance;

  beforeEach(() => {
    const mockTranslocoService = {
      translate: vi.fn().mockReturnValue('Link copied to clipboard'),
    };

    Clipboard.write = vi.fn().mockImplementation(() => Promise.resolve());

    TestBed.configureTestingModule({
      providers: [
        BaseShareService,
        ToastController,
        { provide: TranslocoService, useValue: mockTranslocoService },
        { provide: DeviceService, useValue: {} },
      ],
    });

    service = TestBed.inject(BaseShareService);
    toastController = TestBed.inject(ToastController);

    toastSpy = vi.spyOn(toastController, 'create').mockImplementation(() =>
      Promise.resolve({
        present: vi.fn(),
      } as any),
    );

    (DeviceService.isNativePlatform as Mock).mockReturnValue(true);
  });

  it('should successfully share when share is supported', async () => {
    navigator.share = vi.fn().mockResolvedValueOnce(undefined);

    await expect(service.share('title', 'text', 'url')).resolves.toBeUndefined();
    expect(navigator.share).toHaveBeenCalledWith({
      title: 'title',
      text: 'text',
    });
  });

  it('should handle errors when sharing fails', async () => {
    const consoleErrorMock = vi.spyOn(console, 'error').mockImplementation(vi.fn());
    navigator.share = vi.fn().mockRejectedValueOnce(new Error('Share failed'));

    await service.share('title', 'text', 'url');
    expect(consoleErrorMock).toHaveBeenCalledWith('Error sharing:', new Error('Share failed'));

    consoleErrorMock.mockRestore();
  });

  it('should call copy to clipboard when web platform', async () => {
    navigator.share = vi.fn().mockResolvedValueOnce(undefined);
    (DeviceService.isNativePlatform as Mock).mockReturnValue(false);

    await service.share('title', 'text', 'url');
    expect(Clipboard.write).toHaveBeenCalled();
  });

  describe('copyToClipboard', () => {
    it('should write the URL to the clipboard and show a toast', async () => {
      await service.copyToClipboard('test-url');

      expect(Clipboard.write).toHaveBeenCalledWith({ string: 'test-url' });
      expect(toastSpy).toHaveBeenCalled();
    });
  });
});
