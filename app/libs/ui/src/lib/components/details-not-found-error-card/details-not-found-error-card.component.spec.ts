import { ComponentFixture, TestBed } from '@angular/core/testing';
import { DetailsNotFoundErrorCardComponent } from './details-not-found-error-card.component';
import { ErrorHandlingService } from '@sw-code/urbo-core';
import { getTranslocoModule } from '../../../transloco-testing.module';
import { of } from 'rxjs';

describe('DetailsNotFoundErrorCardComponent', () => {
  let fixture: ComponentFixture<DetailsNotFoundErrorCardComponent>;
  let component: DetailsNotFoundErrorCardComponent;

  const mockErrorService = {
    hasErrorInDetails: vi.fn(),
  };

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [DetailsNotFoundErrorCardComponent, getTranslocoModule()],
      providers: [{ provide: ErrorHandlingService, useValue: mockErrorService }],
    });

    fixture = TestBed.createComponent(DetailsNotFoundErrorCardComponent);
    component = fixture.componentInstance;
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  const setup = (hasFeedItems: boolean, errorExists: boolean) => {
    component.hasFeedItems$ = of(hasFeedItems);
    mockErrorService.hasErrorInDetails.mockReturnValue(of(errorExists));
    component.ngOnInit();
  };

  it('should show card when feed exists and error is present', () => {
    setup(true, true);
    expect(component.show).toBe(true);
  });

  it('should not show card when feed exists but no error', () => {
    setup(true, false);
    expect(component.show).toBe(false);
  });

  it('should not show card when no feed but error exists', () => {
    setup(false, true);
    expect(component.show).toBe(false);
  });

  it('should not show card when no feed and no error', () => {
    setup(false, false);
    expect(component.show).toBe(false);
  });

  it('should call onRefreshClick', () => {
    const spy = vi.spyOn(component, 'onRefreshClick');
    void component.onRefreshClick();
    expect(spy).toHaveBeenCalled();
  });
});
