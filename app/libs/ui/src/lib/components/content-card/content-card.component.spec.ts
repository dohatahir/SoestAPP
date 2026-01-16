import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ContentCardComponent } from './content-card.component';
import { provideRouter } from '@angular/router';
import { By } from '@angular/platform-browser';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { getTranslocoModule } from '../../../transloco-testing.module';
import { DesignConfigService } from '@sw-code/urbo-core';

describe('ContentCardComponent', () => {
  let component: ContentCardComponent;
  let fixture: ComponentFixture<ContentCardComponent>;
  let themeService: { select: ReturnType<typeof vi.fn> };

  beforeEach(async () => {
    themeService = {
      select: vi.fn(),
    };

    await TestBed.configureTestingModule({
      imports: [ContentCardComponent, getTranslocoModule()],
      providers: [provideRouter([]), { provide: DesignConfigService, useValue: themeService }],
    }).compileComponents();

    fixture = TestBed.createComponent(ContentCardComponent);
    component = fixture.componentInstance;
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  describe('required inputs', () => {
    it('should accept contentId input', () => {
      component.contentId = 'test-content-id';
      expect(component.contentId).toBe('test-content-id');
    });

    it('should accept title input', () => {
      component.title = 'Test Title';
      expect(component.title).toBe('Test Title');
    });
  });

  describe('optional inputs', () => {
    it('should accept subtitle input', () => {
      component.subtitle = 'Test Subtitle';
      expect(component.subtitle).toBe('Test Subtitle');
    });

    it('should accept route input', () => {
      const route = ['/test', 'path'];
      component.route = route;
      expect(component.route).toBe(route);
    });

    it('should accept null route input', () => {
      component.route = null;
      expect(component.route).toBeNull();
    });

    it('should accept imageUrl input', () => {
      component.imageUrl = 'https://example.com/image.jpg';
      expect(component.imageUrl).toBe('https://example.com/image.jpg');
    });

    it('should accept null imageUrl input', () => {
      component.imageUrl = null;
      expect(component.imageUrl).toBeNull();
    });

    it('should accept imageWidth input', () => {
      component.imageWidth = 300;
      expect(component.imageWidth).toBe(300);
    });

    it('should accept null imageWidth input', () => {
      component.imageWidth = null;
      expect(component.imageWidth).toBeNull();
    });

    it('should accept imageHeight input', () => {
      component.imageHeight = 200;
      expect(component.imageHeight).toBe(200);
    });

    it('should accept null imageHeight input', () => {
      component.imageHeight = null;
      expect(component.imageHeight).toBeNull();
    });
  });

  describe('defaultImage getter', () => {
    it('should return dark mode image when theme is dark', () => {
      themeService.select.mockImplementation((options) => options.dark);
      expect(component.defaultImage).toBe('/assets/default_image_dark.svg');
    });

    it('should return light mode image when theme is light', () => {
      themeService.select.mockImplementation((options) => options.light);
      expect(component.defaultImage).toBe('/assets/default_image_light.svg');
    });
  });

  describe('template rendering', () => {
    beforeEach(() => {
      component.contentId = 'test-id';
      component.title = 'Test Title';
      component.subtitle = 'Test Subtitle';
      component.route = ['/test'];
    });

    it('should render title with correct id', () => {
      fixture.detectChanges();
      const titleElement = fixture.debugElement.query(By.css('h4'));
      expect(titleElement.nativeElement.id).toBe('test-id-title');
      expect(titleElement.nativeElement.innerHTML).toBe('Test Title');
    });

    it('should render subtitle', () => {
      fixture.detectChanges();
      const subtitleElement = fixture.debugElement.query(By.css('p.hint-regular'));
      expect(subtitleElement.nativeElement.textContent).toBe('Test Subtitle');
    });

    it('should set aria attributes on link', () => {
      fixture.detectChanges();
      const linkElement = fixture.debugElement.query(By.css('a'));
      expect(linkElement.nativeElement.getAttribute('aria-labelledby')).toBe('test-id-title');
      expect(linkElement.nativeElement.getAttribute('aria-describedby')).toBe(
        'test-id-description',
      );
    });

    it('should render custom image when imageUrl is provided', () => {
      component.imageUrl = 'https://example.com/test.jpg';
      component.imageWidth = 400;
      component.imageHeight = 300;
      fixture.detectChanges();

      const imgElement = fixture.debugElement.query(By.css('.card-image'));
      expect(imgElement.nativeElement.src).toContain('https://example.com/test.jpg');
      expect(imgElement.nativeElement.width).toBe(400);
      expect(imgElement.nativeElement.height).toBe(300);
      expect(imgElement.nativeElement.alt).toBe('Test Title');
    });

    it('should render default image when imageUrl is null', () => {
      component.imageUrl = null;
      themeService.select.mockImplementation((options) => options.light);
      fixture.detectChanges();

      const imgElement = fixture.debugElement.query(By.css('.card-image'));
      expect(imgElement.nativeElement.src).toContain('/assets/default_image_light.svg');
    });

    it('should render dark default image when imageUrl is null and dark mode is active', () => {
      component.imageUrl = null;
      themeService.select.mockImplementation((options) => options.dark);
      fixture.detectChanges();

      const imgElement = fixture.debugElement.query(By.css('.card-image'));
      expect(imgElement.nativeElement.src).toContain('/assets/default_image_dark.svg');
    });

    it('should update default image when theme changes', () => {
      component.imageUrl = null;
      themeService.select.mockImplementation((options) => options.light);
      fixture.detectChanges();

      let imgElement = fixture.debugElement.query(By.css('.card-image'));
      expect(imgElement.nativeElement.src).toContain('/assets/default_image_light.svg');

      themeService.select.mockImplementation((options) => options.dark);
      fixture.detectChanges();

      imgElement = fixture.debugElement.query(By.css('.card-image'));
      expect(imgElement.nativeElement.src).toContain('/assets/default_image_dark.svg');
    });

    it('should have correct CSS classes', () => {
      fixture.detectChanges();
      const cardElement = fixture.debugElement.query(By.css('.card'));
      const textContainer = fixture.debugElement.query(By.css('.text-container'));
      const imageBanner = fixture.debugElement.query(By.css('.image-banner'));

      expect(cardElement).toBeTruthy();
      expect(textContainer).toBeTruthy();
      expect(imageBanner).toBeTruthy();
    });

    it('should render with empty string alt when title is empty and no imageUrl', () => {
      component.title = '';
      component.imageUrl = null;
      themeService.select.mockImplementation((options) => options.light);
      fixture.detectChanges();

      const imgElement = fixture.debugElement.query(By.css('.card-image'));
      expect(imgElement.nativeElement.alt).toBe('');
    });
  });
});
