import { TestBed } from '@angular/core/testing';
import { CitizenParticipationShareService } from './citizen-participation-share.service';
import { BaseShareService, BrowserService } from '@sw-code/urbo-core';
import { TranslocoService } from '@jsverse/transloco';
import { getTranslocoModule } from '../../../transloco-testing.module';

describe('CitizenParticipationShareService', () => {
  let service: CitizenParticipationShareService;
  let baseShareServiceMock: Pick<BaseShareService, 'share'>;
  let translocoService: TranslocoService;

  beforeEach(() => {
    baseShareServiceMock = {
      share: vi.fn(),
    };

    TestBed.configureTestingModule({
      imports: [getTranslocoModule()],
      providers: [
        BrowserService,
        CitizenParticipationShareService,
        { provide: BaseShareService, useValue: baseShareServiceMock },
      ],
    });

    service = TestBed.inject(CitizenParticipationShareService);
    translocoService = TestBed.inject(TranslocoService);

    vi.spyOn(translocoService, 'translate')
      .mockImplementationOnce(() => 'Report a defect')
      .mockImplementationOnce(() => 'Report details here');
  });

  it('should share with correct title, message, and URL', async () => {
    await service.shareDefectIdeasReport();

    expect(baseShareServiceMock.share).toHaveBeenCalledWith(
      'Report a defect',
      'Report details here',
      window.location.href,
    );
  });

  it('should call TranslocoService with correct keys', async () => {
    await service.shareDefectIdeasReport();

    expect(translocoService.translate).toHaveBeenCalledWith(
      'feature_citizen_participation.dashboard.DefectsIdeas',
    );
    expect(translocoService.translate).toHaveBeenCalledWith(
      'feature_citizen_participation.dashboard.DefectIdeasDescription',
      { url: window.location.href },
    );
  });
});
