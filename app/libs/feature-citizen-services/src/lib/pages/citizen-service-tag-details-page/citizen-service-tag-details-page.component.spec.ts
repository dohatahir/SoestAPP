import { ComponentFixture, TestBed } from '@angular/core/testing';
import { CategoryDetailsPageComponent } from './citizen-service-tag-details-page.component';
import { CitizenServiceService } from '../../services/citizen-service.service';
import { ActivatedRoute } from '@angular/router';
import { getTranslocoModule } from '../../../transloco-testing.module';
import { mockCitizenService, mockTag } from '../../shared/testing/citizen-services-test-utils';
import { of, throwError } from 'rxjs';
import { TitleService, TranslationService } from '@sw-code/urbo-core';

describe('CategoryDetailsPageComponent', () => {
  let fixture: ComponentFixture<CategoryDetailsPageComponent>;
  let component: CategoryDetailsPageComponent;

  const mockServices = [mockCitizenService(), mockCitizenService()];
  const mockTagData = mockTag({ id: 'test-id' });

  const citizenServiceServiceMock: Partial<CitizenServiceService> = {
    getCitizenServices: vi.fn().mockReturnValue(of(mockServices)),
    getTagById: vi.fn().mockReturnValue(of(mockTagData)),
  };

  const activatedRouteMock = {
    snapshot: {
      paramMap: {
        get: vi.fn().mockReturnValue('test-id'),
      },
      queryParams: { title: 'test-title' },
    },
  };

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [CategoryDetailsPageComponent, getTranslocoModule()],
      providers: [
        { provide: CitizenServiceService, useValue: citizenServiceServiceMock },
        { provide: ActivatedRoute, useValue: activatedRouteMock },
        TitleService,
        TranslationService,
      ],
    });

    fixture = TestBed.createComponent(CategoryDetailsPageComponent);
    component = fixture.componentInstance;
  });

  it('should create the component', () => {
    expect(component).toBeTruthy();
  });

  it('should load tag and services on init', () => {
    fixture.detectChanges();

    expect(component.tagId).toBe('test-id');
    expect(citizenServiceServiceMock.getCitizenServices).toHaveBeenCalledWith('test-id');
    expect(component.citizenServices).toEqual(mockServices);
    expect(component.tag).toEqual(mockTagData);
  });

  it('should log error if service loading fails', () => {
    // eslint-disable-next-line @typescript-eslint/no-empty-function
    vi.spyOn(console, 'error').mockImplementation(() => {});
    (citizenServiceServiceMock.getCitizenServices as any).mockReturnValueOnce(
      throwError(() => new Error('Service load error')),
    );

    fixture.detectChanges();

    expect(console.error).toHaveBeenCalledWith(new Error('Service load error'));
  });
});
