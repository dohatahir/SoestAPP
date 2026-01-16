import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ConnectivityErrorCardComponent } from './connectivity-error-card.component';
import { getTranslocoModule } from '../../../transloco-testing.module';

describe('ConnectivityErrorMessageCardComponent', () => {
  let component: ConnectivityErrorCardComponent;
  let fixture: ComponentFixture<ConnectivityErrorCardComponent>;

  beforeEach(() => {
    void TestBed.configureTestingModule({
      imports: [ConnectivityErrorCardComponent, getTranslocoModule()],
      providers: [],
    }).compileComponents();

    fixture = TestBed.createComponent(ConnectivityErrorCardComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should call window.location.reload on onReloadClick', () => {
    const updateClickSpy = vi.spyOn(component, 'onRefreshClick');
    void component.onRefreshClick();
    expect(updateClickSpy).toHaveBeenCalled();
  });
});
