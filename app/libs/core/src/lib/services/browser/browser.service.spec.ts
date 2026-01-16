import { BrowserService } from './browser.service';
import { Browser } from '@capacitor/browser';
import { AppLauncher } from '@capacitor/app-launcher';
import { DeviceService } from '../device/device.service';
import { beforeEach, describe, expect, it, vi } from 'vitest';

vi.mock('@capacitor/browser', () => ({
  Browser: {
    open: vi.fn(),
    close: vi.fn(),
    addListener: vi.fn(),
    removeAllListeners: vi.fn(),
  },
}));

vi.mock('@capacitor/app-launcher', () => ({
  AppLauncher: {
    openUrl: vi.fn(),
  },
}));

vi.mock('@angular/core', () => ({
  inject: vi.fn(),
  Injectable: vi.fn(),
}));

describe('BrowserService (no TestBed)', () => {
  let service: BrowserService;

  const mockDeviceService: DeviceService = {
    isWebPlatform: vi.fn(() => false),
  } as unknown as DeviceService;

  const mockListener = { remove: vi.fn() };

  beforeEach(() => {
    vi.clearAllMocks();

    vi.spyOn(console, 'error').mockImplementation(() => vi.fn());
    vi.mocked(AppLauncher.openUrl).mockResolvedValue({ completed: true });
    vi.mocked(Browser.open).mockResolvedValue(undefined);
    vi.mocked(Browser.close).mockResolvedValue(undefined);
    vi.mocked(Browser.removeAllListeners).mockResolvedValue(undefined);
    vi.mocked(Browser.addListener).mockResolvedValue(mockListener);

    service = new BrowserService();
    (service as any).deviceService = mockDeviceService;
  });

  it('should open a URL in external browser', async () => {
    const url = 'https://example.com';
    await service.openInExternalBrowser(url);
    expect(vi.mocked(AppLauncher.openUrl)).toHaveBeenCalledWith({ url });
  });

  it('should throw if openInExternalBrowser fails', async () => {
    const err = new Error('fail');
    vi.mocked(AppLauncher.openUrl).mockRejectedValueOnce(err);
    await expect(service.openInExternalBrowser('https://fail')).rejects.toThrow('fail');
  });

  it('should open a URL in app browser', async () => {
    const url = 'https://example.com';
    await service.openBrowser(url);
    expect(vi.mocked(AppLauncher.openUrl)).toHaveBeenCalledWith({
      url,
    });
  });

  it('should close the browser', async () => {
    await service.closeBrowser();
    expect(vi.mocked(Browser.close)).toHaveBeenCalled();
  });

  it('should throw if closeBrowser fails', async () => {
    vi.mocked(Browser.close).mockRejectedValueOnce(new Error('fail'));
    await expect(service.closeBrowser()).rejects.toThrow('fail');
  });

  it('should add listener for browserFinished', async () => {
    const listener = await service.addListenerForBrowserFinished();
    expect(vi.mocked(Browser.addListener)).toHaveBeenCalledWith(
      'browserFinished',
      expect.any(Function),
    );
    expect(listener).toEqual(mockListener);
  });

  it('should throw if addListenerForBrowserFinished fails', async () => {
    vi.mocked(Browser.addListener).mockRejectedValueOnce(new Error('fail'));
    await expect(service.addListenerForBrowserFinished()).rejects.toThrow('fail');
  });

  it('should add listener for browserPageLoaded', async () => {
    const listener = await service.addListenerForPageLoaded();
    expect(vi.mocked(Browser.addListener)).toHaveBeenCalledWith(
      'browserPageLoaded',
      expect.any(Function),
    );
    expect(listener).toEqual(mockListener);
  });

  it('should throw if addListenerForPageLoaded fails', async () => {
    vi.mocked(Browser.addListener).mockRejectedValueOnce(new Error('fail'));
    await expect(service.addListenerForPageLoaded()).rejects.toThrow('fail');
  });

  it('should remove all listeners', async () => {
    await service.removeAllListeners();
    expect(vi.mocked(Browser.removeAllListeners)).toHaveBeenCalled();
  });

  it('should throw if removeAllListeners fails', async () => {
    vi.mocked(Browser.removeAllListeners).mockRejectedValueOnce(new Error('fail'));
    await expect(service.removeAllListeners()).rejects.toThrow('fail');
  });
});
