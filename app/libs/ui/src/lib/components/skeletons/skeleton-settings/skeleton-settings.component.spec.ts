import { ComponentFixture, TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { SkeletonSettingsComponent } from './skeleton-settings.component';

describe('SkeletonSettingsComponent', () => {
  let component: SkeletonSettingsComponent;
  let fixture: ComponentFixture<SkeletonSettingsComponent>;

  beforeEach(() => {
    void TestBed.configureTestingModule({
      imports: [SkeletonSettingsComponent],
      providers: [],
    }).compileComponents();

    fixture = TestBed.createComponent(SkeletonSettingsComponent);
    component = fixture.componentInstance;

    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should render correct amount of ion-skeleton-text elements based on skeletonCount', () => {
    const testCount = 5;
    component.skeletonCount = testCount;
    fixture.detectChanges();

    const skeletonElements = fixture.debugElement.queryAll(By.css('ion-skeleton-text'));

    expect(skeletonElements.length).toBe(testCount);
  });
});
