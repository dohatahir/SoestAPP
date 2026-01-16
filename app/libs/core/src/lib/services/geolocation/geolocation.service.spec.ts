import { GeolocationService } from './geolocation.service';
import { AlertService } from '../alert.service';
import { DeviceService } from '../device/device.service';
import { GeolocationAdapter } from './geolocation.adapter';
import { firstValueFrom } from 'rxjs';
import { SimplifiedPermissionState } from '../../enums/simplified-permission-state.enum';
import { GeoLocation } from './geolocation.model';
import { TestBed } from '@angular/core/testing';

vi.mock('./geolocation.adapter');
vi.mock('../device/device.service');
vi.mock('../alert.service');

describe('GeolocationService', () => {
  let sut: GeolocationService;
  const geolocationAdapter = new GeolocationAdapter();
  const deviceService = new DeviceService();

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        { provide: GeolocationAdapter, useValue: geolocationAdapter },
        { provide: DeviceService, useValue: deviceService },
        { provide: AlertService, useValue: new AlertService() },
      ],
    });
    vi.spyOn(DeviceService, 'isNativePlatform').mockReturnValue(true);
    sut = TestBed.inject(GeolocationService);
  });

  describe('current location with timeout', () => {
    it('before expires', async () => {
      const expectedGeoLocation = new GeoLocation(50, 8);
      vi.spyOn(geolocationAdapter, 'watchPosition').mockResolvedValue('42');
      vi.spyOn(geolocationAdapter, 'checkPermissions').mockResolvedValue(
        SimplifiedPermissionState.granted,
      );
      vi.spyOn(geolocationAdapter, 'getCurrentPosition').mockReturnValue(
        new Promise((resolve) => {
          setTimeout(() => resolve(expectedGeoLocation), 100);
        }),
      );
      await sut.initializePermissionStatus();
      const actual = await sut.getCurrentLocation();
      expect(actual).toStrictEqual({
        lat: expectedGeoLocation.latitude,
        long: expectedGeoLocation.longitude,
      });
    });
  });

  describe('permissions', () => {
    it('should set permissionState to granted when location permission is granted', async () => {
      vi.spyOn(geolocationAdapter, 'checkPermissions').mockResolvedValue(
        SimplifiedPermissionState.granted,
      );
      await sut.requestPermissions();
      expect(await firstValueFrom(sut.permissionState$)).toBe(SimplifiedPermissionState.granted);
    });

    it('should set permissionState to denied when permission is denied', async () => {
      vi.spyOn(geolocationAdapter, 'checkPermissions').mockResolvedValue(
        SimplifiedPermissionState.denied,
      );
      await sut.requestPermissions();
      expect(await firstValueFrom(sut.permissionState$)).toBe(SimplifiedPermissionState.denied);
    });

    it('should set permissionState when state is unknown', async () => {
      vi.spyOn(geolocationAdapter, 'checkPermissions').mockResolvedValue(
        SimplifiedPermissionState.unknown,
      );
      vi.spyOn(geolocationAdapter, 'requestPermissions').mockResolvedValue(
        SimplifiedPermissionState.granted,
      );
      await sut.requestPermissions();
      expect(await firstValueFrom(sut.permissionState$)).toBe(SimplifiedPermissionState.granted);
    });
  });
});
