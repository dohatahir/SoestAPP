import { Component } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ShowGeolocationRequestDirective } from './show-geolocation-request.directive';
import { DeviceService, GeolocationService, SimplifiedPermissionState } from '@sw-code/urbo-core';
import { BehaviorSubject } from 'rxjs';

/* eslint-disable @angular-eslint/prefer-standalone */
@Component({
  template:
    '<div id="parent-element"><div id="geolocation-request" *libShowGeolocationRequest>Content to show</div></div>',
  standalone: false,
})
class TestComponent {}

describe('ShowGeolocationRequestDirective', () => {
  let fixture: ComponentFixture<TestComponent>;
  let permissionStateSubject: BehaviorSubject<SimplifiedPermissionState>;
  let isNativePlatformSpy: any;

  beforeEach(async () => {
    permissionStateSubject = new BehaviorSubject<SimplifiedPermissionState>(
      SimplifiedPermissionState.unknown,
    );

    const geolocationServiceMock = {
      permissionState$: permissionStateSubject.asObservable(),
    } as Partial<GeolocationService>;

    isNativePlatformSpy = vi.spyOn(DeviceService, 'isNativePlatform');

    await TestBed.configureTestingModule({
      declarations: [TestComponent],
      imports: [ShowGeolocationRequestDirective],
      providers: [{ provide: GeolocationService, useValue: geolocationServiceMock }],
    }).compileComponents();

    fixture = TestBed.createComponent(TestComponent);
  });

  it('should create the directive', () => {
    expect(fixture.componentInstance).toBeTruthy();
  });

  it('should show content when on native platform and permission is denied', () => {
    isNativePlatformSpy.mockReturnValue(true);
    permissionStateSubject.next(SimplifiedPermissionState.denied);

    fixture.detectChanges();

    const content = fixture.nativeElement.textContent;
    expect(content).toContain('Content to show');
  });

  it('should show content when on native platform and permission is unknown', () => {
    isNativePlatformSpy.mockReturnValue(true);
    permissionStateSubject.next(SimplifiedPermissionState.unknown);

    fixture.detectChanges();

    const content = fixture.nativeElement.textContent;
    expect(content).toContain('Content to show');
  });

  it('should hide content when on native platform and permission is granted', () => {
    isNativePlatformSpy.mockReturnValue(true);
    permissionStateSubject.next(SimplifiedPermissionState.granted);

    fixture.detectChanges();

    const content = fixture.nativeElement.textContent;
    expect(content).not.toContain('Content to show');
    expect(content.trim()).toBe('');
  });

  it('should remove the child element from the DOM', () => {
    isNativePlatformSpy.mockReturnValue(true);

    permissionStateSubject.next(SimplifiedPermissionState.granted);
    fixture.detectChanges();
    expect(getConditionalElement(fixture)).toBeNull();
  });

  it('should add the child element to the DOM', () => {
    isNativePlatformSpy.mockReturnValue(true);

    permissionStateSubject.next(SimplifiedPermissionState.denied);
    fixture.detectChanges();
    expect(getConditionalElement(fixture)).not.toBeNull();

    permissionStateSubject.next(SimplifiedPermissionState.unknown);
    fixture.detectChanges();
    expect(getConditionalElement(fixture)).not.toBeNull();
  });

  it('should not destroy the host component', () => {
    isNativePlatformSpy.mockReturnValue(true);

    permissionStateSubject.next(SimplifiedPermissionState.granted);
    fixture.detectChanges();
    expect(getConditionalElement(fixture)).toBeNull();

    permissionStateSubject.next(SimplifiedPermissionState.denied);
    fixture.detectChanges();
    expect(getConditionalElement(fixture)).not.toBeNull();
  });

  it('should hide content when not on native platform, regardless of permission', () => {
    isNativePlatformSpy.mockReturnValue(false);
    permissionStateSubject.next(SimplifiedPermissionState.denied);

    fixture.detectChanges();

    const content = fixture.nativeElement.textContent;
    expect(content).not.toContain('Content to show');
    expect(content.trim()).toBe('');
  });

  it('should respond to permission state changes', () => {
    isNativePlatformSpy.mockReturnValue(true);
    permissionStateSubject.next(SimplifiedPermissionState.denied);
    fixture.detectChanges();
    expect(fixture.nativeElement.textContent).toContain('Content to show');

    permissionStateSubject.next(SimplifiedPermissionState.granted);
    fixture.detectChanges();

    expect(fixture.nativeElement.textContent).not.toContain('Content to show');
    expect(fixture.nativeElement.textContent.trim()).toBe('');

    permissionStateSubject.next(SimplifiedPermissionState.denied);
    fixture.detectChanges();

    expect(fixture.nativeElement.textContent).toContain('Content to show');
  });

  it('should respond to platform changes', () => {
    isNativePlatformSpy.mockReturnValue(false);
    permissionStateSubject.next(SimplifiedPermissionState.denied);
    fixture.detectChanges();
    expect(fixture.nativeElement.textContent).not.toContain('Content to show');

    isNativePlatformSpy.mockReturnValue(true);
    permissionStateSubject.next(SimplifiedPermissionState.denied);
    fixture.detectChanges();

    expect(fixture.nativeElement.textContent).toContain('Content to show');
  });
});

function getConditionalElement(fixture: ComponentFixture<TestComponent>) {
  const childInsideParentSelector = '#parent-element #geolocation-request';
  return fixture.nativeElement.querySelector(childInsideParentSelector);
}
