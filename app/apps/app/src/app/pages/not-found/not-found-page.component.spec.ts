import { NotFoundPageComponent } from './not-found-page.component';
import { NavigationService } from '@sw-code/urbo-core';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { Component } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { getTranslocoModule } from '../../../test/transloco-testing.module';

@Component({
  selector: 'lib-notification-card',
  standalone: true,
  template: '',
})
class MockNotificationCardComponent {}

@Component({
  selector: 'lib-custom-vertical-button',
  standalone: true,
  template: '',
})
class MockCustomVerticalButtonComponent {}

@Component({
  selector: 'lib-condensed-header-layout',
  standalone: true,
  template: '<ng-content></ng-content>',
})
class MockCondensedHeaderLayoutComponent {}

describe('NotFoundPageComponent', () => {
  let component: NotFoundPageComponent;
  let fixture: ComponentFixture<NotFoundPageComponent>;
  let navigationService: ReturnType<typeof createMockNavigationService>;

  const createMockNavigationService = () => ({
    navigateToSearchTab: vi.fn().mockResolvedValue(true),
    navigateToForYou: vi.fn().mockResolvedValue(true),
  });

  beforeEach(() => {
    navigationService = createMockNavigationService();

    TestBed.configureTestingModule({
      imports: [
        NotFoundPageComponent,
        MockNotificationCardComponent,
        MockCustomVerticalButtonComponent,
        MockCondensedHeaderLayoutComponent,
        getTranslocoModule(),
      ],
      providers: [{ provide: NavigationService, useValue: navigationService }],
    }).overrideComponent(NotFoundPageComponent, {
      add: {
        imports: [
          MockNotificationCardComponent,
          MockCustomVerticalButtonComponent,
          MockCondensedHeaderLayoutComponent,
        ],
      },
    });

    fixture = TestBed.createComponent(NotFoundPageComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should navigate to search tab when notification button is selected', async () => {
    await component.notificationButtons[0].onSelect();
    expect(navigationService.navigateToSearchTab).toHaveBeenCalledWith(true);
  });

  it('should navigate to ForYou page when goToApp is called', async () => {
    await component.goToApp();
    expect(navigationService.navigateToForYou).toHaveBeenCalledWith(true);
  });
});
