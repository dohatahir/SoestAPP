import { TestBed } from '@angular/core/testing';
import { ErrorHandlingService } from './error-handling.service';
import { ErrorType } from '../../enums/error-type';
import { ModuleCategory, ModuleInfo } from '../../models/menu.model';
import { firstValueFrom } from 'rxjs';

describe('ErrorHandlingService', () => {
  let service: ErrorHandlingService;

  const moduleInfo1: ModuleInfo = {
    id: 'moduleId1',
    name: 'module1',
    category: ModuleCategory.information,
    icon: 'moduleIcon1',
    baseRoutingPath: '/module1',
    defaultVisibility: true,
    settingsPageAvailable: false,
    isAboutAppItself: false,
    relevancy: 0.5,
    forYouRelevant: true,
    showInCategoriesPage: true,
    orderInCategory: 1,
  };

  const moduleInfo2: ModuleInfo = {
    id: 'moduleId2',
    name: 'module2',
    category: ModuleCategory.information,
    icon: 'moduleIcon2',
    baseRoutingPath: '/module2',
    defaultVisibility: true,
    settingsPageAvailable: false,
    isAboutAppItself: false,
    relevancy: 0.5,
    forYouRelevant: true,
    showInCategoriesPage: true,
    orderInCategory: 1,
  };

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [ErrorHandlingService],
    });
    service = TestBed.inject(ErrorHandlingService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  describe('setErrorState', () => {
    it('should add error info to the specified module', async () => {
      service.setErrorState(moduleInfo1, true, ErrorType.MODULE_API_ERROR, '1');
      service.setErrorState(moduleInfo2, true, ErrorType.MODULE_API_ERROR, '2');

      const errors = await firstValueFrom(service.getErrorState());

      expect(errors['module1']).toHaveLength(1);
      expect(errors['module1'][0]).toEqual({
        hasError: true,
        errorType: ErrorType.MODULE_API_ERROR,
        id: '1',
      });
      expect(errors['module2'][0]).toEqual({
        hasError: true,
        errorType: ErrorType.MODULE_API_ERROR,
        id: '2',
      });
    });
  });

  describe('getErrorState', () => {
    it('should return an Observable of the current error state', async () => {
      const errors = await firstValueFrom(service.getErrorState());
      expect(errors).toEqual({});
    });
  });

  describe('singleModuleErrored', () => {
    it('should return false if the specified module has no MODULE_API_ERROR', async () => {
      service.setErrorState(moduleInfo1, true, ErrorType.MODULE_API_ERROR, '1');
      service.setErrorState(moduleInfo2, false, ErrorType.MODULE_API_ERROR, '2');

      const errored = await firstValueFrom(service.hasErrorInSpecificModule(moduleInfo2));
      expect(errored).toBe(false);
    });
  });

  it('should return false if the specified module does not have a MODULE_API_ERROR', async () => {
    service.setErrorState(moduleInfo1, false, ErrorType.MODULE_API_ERROR);
    service.setErrorState(moduleInfo2, true, ErrorType.MODULE_API_ERROR);

    const errored = await firstValueFrom(service.hasErrorInSpecificModule(moduleInfo1));
    expect(errored).toBe(false);
  });

  describe('hasErrorInAnyModule', () => {
    it('should return true if any module has a MODULE_API_ERROR', async () => {
      service.setErrorState(moduleInfo1, true, ErrorType.MODULE_API_ERROR);
      service.setErrorState(moduleInfo2, false, ErrorType.MODULE_API_ERROR);

      const errored = await firstValueFrom(service.hasErrorInAnyModule());
      expect(errored).toBe(true);
    });

    it('should return false if no module has a MODULE_API_ERROR', async () => {
      service.setErrorState(moduleInfo1, false, ErrorType.MODULE_API_ERROR);
      service.setErrorState(moduleInfo2, false, ErrorType.MODULE_API_ERROR);

      const errored = await firstValueFrom(service.hasErrorInAnyModule());
      expect(errored).toBe(false);
    });
  });

  describe('hasErrorInSpecificModule', () => {
    it('should return true if the specified module has a MODULE_API_ERROR', async () => {
      service.setErrorState(moduleInfo1, false, ErrorType.MODULE_API_ERROR);
      service.setErrorState(moduleInfo2, true, ErrorType.MODULE_API_ERROR);

      const errored = await firstValueFrom(service.hasErrorInSpecificModule(moduleInfo2));
      expect(errored).toBe(true);
    });

    it('should return false if the specified module does not have a MODULE_API_ERROR', async () => {
      service.setErrorState(moduleInfo1, false, ErrorType.MODULE_API_ERROR);
      service.setErrorState(moduleInfo2, true, ErrorType.MODULE_API_ERROR);

      const errored = await firstValueFrom(service.hasErrorInSpecificModule(moduleInfo1));
      expect(errored).toBe(false);
    });
  });

  describe('hasErrorInDetails', () => {
    it('should return true if the specified module has a DETAILS_API_ERROR', async () => {
      service.setErrorState(moduleInfo1, false, ErrorType.DETAILS_API_ERROR, '1');
      service.setErrorState(moduleInfo2, true, ErrorType.DETAILS_API_ERROR, '2');

      const errored = await firstValueFrom(service.hasErrorInDetails(moduleInfo2, '2'));
      expect(errored).toBe(true);
    });

    it('should return false if the specified module does not have a DETAILS_API_ERROR', async () => {
      service.setErrorState(moduleInfo1, false, ErrorType.DETAILS_API_ERROR, '1');
      service.setErrorState(moduleInfo2, true, ErrorType.DETAILS_API_ERROR, '2');

      const errored = await firstValueFrom(service.hasErrorInDetails(moduleInfo1, '1'));
      expect(errored).toBe(false);
    });
  });

  describe('hasErrorInAllModules', () => {
    it('should return true if all modules have a MODULE_API_ERROR', async () => {
      service.setErrorState(moduleInfo1, true, ErrorType.MODULE_API_ERROR);
      service.setErrorState(moduleInfo2, true, ErrorType.MODULE_API_ERROR);

      const allErrored = await firstValueFrom(service.hasErrorInAllModules());
      expect(allErrored).toBe(true);
    });

    it('should return false if not all modules have a MODULE_API_ERROR', async () => {
      service.setErrorState(moduleInfo1, true, ErrorType.MODULE_API_ERROR);
      service.setErrorState(moduleInfo2, false, ErrorType.MODULE_API_ERROR);

      const allErrored = await firstValueFrom(service.hasErrorInAllModules());
      expect(allErrored).toBe(false);
    });
  });
});
