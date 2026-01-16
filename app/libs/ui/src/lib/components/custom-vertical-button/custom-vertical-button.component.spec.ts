import { ComponentFixture, TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { CustomVerticalButtonComponent } from './custom-vertical-button.component';
import {
  CustomButtonColorScheme,
  CustomButtonType,
} from '../../enums/custom-button-schemes.types.enum';
import { provideRouter, RouterLink } from '@angular/router';

describe('CustomVerticalButtonComponent', () => {
  let component: CustomVerticalButtonComponent;
  let fixture: ComponentFixture<CustomVerticalButtonComponent>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [CustomVerticalButtonComponent, RouterLink],
      providers: [provideRouter([{ path: 'mock-href', component: CustomVerticalButtonComponent }])],
    });

    fixture = TestBed.createComponent(CustomVerticalButtonComponent);
    component = fixture.componentInstance;

    component.title = 'Test Button';
    component.colorScheme = CustomButtonColorScheme.strong;
    component.startIcon = 'start_icon';
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should render an anchor tag when buttonType is link', () => {
    component.buttonType = CustomButtonType.link;
    component.routerLink = ['mock-href'];
    fixture.detectChanges();

    const linkDe = fixture.debugElement.query(By.directive(RouterLink));
    const buttonDe = fixture.debugElement.query(By.css('button'));

    expect(linkDe).toBeTruthy();
    expect(buttonDe).toBeNull();
    expect(linkDe.nativeElement.getAttribute('href')).toEqual('/mock-href');
  });

  it('should render a button tag when buttonType is button', () => {
    component.buttonType = CustomButtonType.button;
    fixture.detectChanges();

    const anchor = fixture.debugElement.query(By.css('a'));
    const button = fixture.debugElement.query(By.css('button'));

    expect(button).toBeTruthy();
    expect(anchor).toBeNull();
  });
});
