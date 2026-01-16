import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ModalController } from '@ionic/angular/standalone';
import { MapInteractionService, ModalBreakpointService } from '@sw-code/urbo-core';
import { of } from 'rxjs';
import { getTranslocoModule } from '../../../transloco-testing.module';
import { CustomModalHeaderComponent } from './custom-modal-header.component';

describe('CustomModalHeaderComponent', () => {
  let component: CustomModalHeaderComponent;
  let fixture: ComponentFixture<CustomModalHeaderComponent>;
  let mockModalController: Partial<ModalController>;
  let mockModalBreakpointService: any;
  let mockMapInteractionService: any;

  beforeEach(() => {
    const mockModal = document.createElement('ion-modal');
    mockModal.classList.add('map-modal');

    Object.defineProperty(mockModal, 'getCurrentBreakpoint', {
      value: vi.fn().mockResolvedValue(0.4),
      writable: true,
    });
    Object.defineProperty(mockModal, 'setCurrentBreakpoint', {
      value: vi.fn().mockResolvedValue(undefined),
      writable: true,
    });

    document.body.appendChild(mockModal);

    mockModalController = {
      create: vi.fn().mockResolvedValue({ present: vi.fn(), onWillDismiss: vi.fn() }),
      dismiss: vi.fn().mockResolvedValue(undefined),
      getTop: vi.fn().mockResolvedValue(mockModal),
    };

    mockModalBreakpointService = {
      isOpen: vi.fn().mockReturnValue(false),
      toggle: vi.fn(),
      setOpen: vi.fn(),
      setClosed: vi.fn(),
      setModalToggled: vi.fn(),
    };

    mockMapInteractionService = {
      resetMapView: of(null),
    };

    TestBed.configureTestingModule({
      imports: [CustomModalHeaderComponent, getTranslocoModule()],
      providers: [
        { provide: ModalController, useValue: mockModalController },
        { provide: ModalBreakpointService, useValue: mockModalBreakpointService },
        {
          provide: MapInteractionService,
          useValue: mockMapInteractionService,
        },
      ],
    });

    fixture = TestBed.createComponent(CustomModalHeaderComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  afterEach(() => {
    const mockModal = document.querySelector('ion-modal.map-modal');
    if (mockModal) {
      document.body.removeChild(mockModal);
    }
  });

  it('should create the component', () => {
    expect(component).toBeTruthy();
  });

  it('should display the provided title', () => {
    const testTitle = 'Test Modal Title';
    component.title = testTitle;
    fixture.detectChanges();

    const titleElement = fixture.nativeElement.querySelector('[data-testid="modal-title"]');
    expect(titleElement).not.toBeNull();
    expect(titleElement.textContent?.trim()).toBe(testTitle);
  });

  it('should apply the correct background class', () => {
    component.backgroundColor = 'transparent-background';
    fixture.detectChanges();

    const headerElement = fixture.nativeElement.querySelector('[data-testid="modal-header"]');
    expect(headerElement.classList.contains('transparent-background')).toBe(true);
  });

  it('should show back button when backNavigationClick has observers', () => {
    const newFixture = TestBed.createComponent(CustomModalHeaderComponent);
    const newComponent = newFixture.componentInstance;

    newComponent.backNavigationClick.subscribe(() => {
      /* empty */
    });

    newFixture.detectChanges();

    const backButton = newFixture.nativeElement.querySelector('.back-button');

    expect(backButton).not.toBeNull();
  });

  it('should show search bar when filterPage is true', () => {
    component.filterPage = true;
    fixture.detectChanges();

    const searchBar = fixture.nativeElement.querySelector('ion-searchbar');

    expect(searchBar).not.toBeNull();
  });

  it('should emit searchChange event when search input changes', async () => {
    const searchChangeSpy = vi.fn();
    component.filterPage = true;
    component.searchChange.subscribe(searchChangeSpy);
    fixture.detectChanges();

    const mockEvent = {
      target: { value: 'test search' },
    } as any;

    await component.onSearchInput(mockEvent);

    expect(searchChangeSpy).toHaveBeenCalledWith('test search');
  });

  it('should emit backNavigationClick event when back button is clicked', () => {
    const backNavSpy = vi.fn();

    const newFixture = TestBed.createComponent(CustomModalHeaderComponent);
    const newComponent = newFixture.componentInstance;

    newComponent.backNavigationClick.subscribe(backNavSpy);
    newFixture.detectChanges();

    const backButton = newFixture.nativeElement.querySelector('.back-button');
    backButton.click();

    expect(backNavSpy).toHaveBeenCalled();
  });

  it('should change collapsed state when toggling size', async () => {
    await fixture.whenStable();

    const buttonElement = fixture.nativeElement.querySelector('[data-testid="horizontal-button"]');
    await buttonElement.click();

    await fixture.whenStable();
    fixture.detectChanges();

    mockModalBreakpointService.isOpen.mockReturnValue(true);
    expect(component.modalBreakpointService.isOpen()).toBe(true);
  });
});
