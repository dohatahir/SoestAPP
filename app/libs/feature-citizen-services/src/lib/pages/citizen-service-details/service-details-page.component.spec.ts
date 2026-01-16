import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ServiceDetailsPageComponent } from './service-details-page.component';
import { ActivatedRoute } from '@angular/router';
import { of } from 'rxjs';
import { getTranslocoModule } from '../../../transloco-testing.module';
import { mockCitizenService } from '../../shared/testing/citizen-services-test-utils';
import {
  BrowserService,
  DeviceService,
  ConnectivityService,
  TitleService,
} from '@sw-code/urbo-core';
import { CitizenServiceService } from '../../services/citizen-service.service';
import { CitizenServiceShareService } from '../../services/share/citizen-service-share.service';

describe('ServiceDetailsPageComponent', () => {
  let fixture: ComponentFixture<ServiceDetailsPageComponent>;
  let component: ServiceDetailsPageComponent;

  const citizenServiceMock = mockCitizenService();

  const mockCitizenServiceService = {
    getById: vi.fn().mockReturnValue(of(citizenServiceMock)),
  };

  const mockDeviceService = {
    isWebPlatform: vi.fn().mockReturnValue(false),
    isNativePlatform: vi.fn().mockReturnValue(true),
  };

  const mockBrowserService = {
    openInExternalBrowser: vi.fn(),
    openInAppBrowser: vi.fn(),
    openBrowser: vi.fn(),
  };

  const mockShareService = {
    shareCitizenService: vi.fn(),
  };

  const mockConnectivityService = {
    checkOnlineStatus: vi.fn().mockResolvedValue(true),
  };

  const mockTitleService = {
    setTitle: vi.fn(),
  };

  const mockActivatedRoute = {
    snapshot: {
      paramMap: {
        get: vi.fn().mockReturnValue('mock-id'),
      },
    },
  };

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [ServiceDetailsPageComponent, getTranslocoModule()],
      providers: [
        { provide: ActivatedRoute, useValue: mockActivatedRoute },
        { provide: CitizenServiceService, useValue: mockCitizenServiceService },
        { provide: DeviceService, useValue: mockDeviceService },
        { provide: BrowserService, useValue: mockBrowserService },
        { provide: CitizenServiceShareService, useValue: mockShareService },
        { provide: ConnectivityService, useValue: mockConnectivityService },
        { provide: TitleService, useValue: mockTitleService },
      ],
    });

    fixture = TestBed.createComponent(ServiceDetailsPageComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create and load service details', () => {
    expect(component).toBeTruthy();
    expect(mockCitizenServiceService.getById).toHaveBeenCalledWith('mock-id');
  });

  it('should call openBrowser with correct URL on openService', async () => {
    const event = { preventDefault: vi.fn() } as any;
    component.citizenService = citizenServiceMock;

    await component.openService(event, citizenServiceMock);

    expect(event.preventDefault).toHaveBeenCalled();
    expect(mockBrowserService.openBrowser).toHaveBeenCalledWith(citizenServiceMock.url);
  });

  it('should also call openBrowser on openService if web platform', async () => {
    mockDeviceService.isWebPlatform.mockReturnValue(true);
    const event = { preventDefault: vi.fn() } as never;
    component.citizenService = citizenServiceMock;

    await component.openService(event, citizenServiceMock);

    expect(mockBrowserService.openBrowser).toHaveBeenCalledWith(citizenServiceMock.url);
  });

  it('should call openBrowser on openInBrowser', async () => {
    component.citizenService = citizenServiceMock;

    await component.openInBrowser();

    expect(mockBrowserService.openBrowser).toHaveBeenCalledWith(citizenServiceMock.url);
  });

  it('should call shareCitizenService', async () => {
    component.citizenService = citizenServiceMock;

    await component.shareCitizenService();

    expect(mockShareService.shareCitizenService).toHaveBeenCalledWith(citizenServiceMock);
  });
});
