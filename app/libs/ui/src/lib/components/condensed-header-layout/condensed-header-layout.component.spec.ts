import { ComponentFixture, TestBed } from '@angular/core/testing';
import { CondensedHeaderLayoutComponent } from './condensed-header-layout.component';
import { getTranslocoModule } from '../../../transloco-testing.module';
import { MenuController } from '@ionic/angular/standalone';
import { ScrollCustomEvent } from '@ionic/angular';
import { ActivatedRoute } from '@angular/router';
import { DesignConfigService } from '@sw-code/urbo-core';

describe('CondensedHeaderLayoutComponent', () => {
  let component: CondensedHeaderLayoutComponent;
  let fixture: ComponentFixture<CondensedHeaderLayoutComponent>;
  const mockMenuController = {
    open: vi.fn(),
  };

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [CondensedHeaderLayoutComponent, getTranslocoModule()],
      providers: [
        { provide: MenuController, useValue: mockMenuController },
        DesignConfigService,
        { provide: ActivatedRoute, useValue: {} },
      ],
    });

    fixture = TestBed.createComponent(CondensedHeaderLayoutComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  describe('onContentScroll', () => {
    it('should set isScrolled to true when scrolled past threshold', () => {
      component.onContentScroll(<ScrollCustomEvent>{ detail: { scrollTop: 50 } });
      expect(component.isScrolled).toBe(true);
    });

    it('should set isScrolled to false when not scrolled past threshold', () => {
      component.onContentScroll(<ScrollCustomEvent>{ detail: { scrollTop: 0 } });
      expect(component.isScrolled).toBe(false);
    });
  });
});
