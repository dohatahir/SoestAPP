import { TestBed, TestModuleMetadata } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { CustomSettingsListComponent } from './custom-settings-list.component';
import {
  FeedUpdateService,
  JsonParsingService,
  ModuleSettings,
  SettingsPersistenceService,
} from '@sw-code/urbo-core';
import { getTranslocoModule } from '../../../transloco-testing.module';

describe('CustomSettingsListComponent', () => {
  it('should display the last known state when opening the component', async () => {
    const sandbox = await setupComponent({ news: true, events: false, news2: true }, [
      'news',
      'events',
      'news2',
    ]);

    const checkboxes = sandbox.getCheckboxStates();
    expect(checkboxes.length).toBe(3);
    checkboxes.forEach(({ checked, settingsKey }) => {
      expect(checked).toBe(sandbox.initialState[settingsKey]);
    });
  });

  it('should save state on setting toggle', async () => {
    const sandbox = await setupComponent({ news: true, events: false, parking: true }, [
      'news',
      'events',
      'parking',
    ]);

    await sandbox.getCheckboxStates()[0].toggle();
    sandbox.expectSavedSettings({
      news: false,
      events: false,
      parking: true,
    });
  });

  it("should save all settings as false when 'disableAll' is clicked", async () => {
    const sandbox = await setupComponent({ news: true, events: false }, ['news', 'events']);

    await sandbox.click('disable-all');

    sandbox.expectSavedSettings({
      news: false,
      events: false,
    });

    expect(sandbox.getCheckboxStates().every((c) => !c.checked)).toBe(true);
  });

  it("should save all settings as true when 'enableAll' is clicked", async () => {
    const sandbox = await setupComponent({ news: true, events: false }, ['news', 'events']);

    await sandbox.click('enable-all');

    sandbox.expectSavedSettings({
      news: true,
      events: true,
    });

    expect(sandbox.getCheckboxStates().every((c) => c.checked)).toBe(true);
  });

  async function setupComponent(state: Record<string, boolean>, items: string[]) {
    const saveSettingsSpy = vi.fn();

    const settingsPersistenceMock: Partial<SettingsPersistenceService> = {
      getSettings: vi.fn().mockResolvedValue(state),
      saveSettings: saveSettingsSpy,
    };

    const feedUpdateMock: Partial<FeedUpdateService> = {
      notifyFeedUpdate: vi.fn(),
    };

    const testModule: TestModuleMetadata = {
      imports: [CustomSettingsListComponent, getTranslocoModule()],
      providers: [
        JsonParsingService,
        { provide: FeedUpdateService, useValue: feedUpdateMock },
        { provide: SettingsPersistenceService, useValue: settingsPersistenceMock },
      ],
    };

    TestBed.configureTestingModule(testModule);

    const fixture = TestBed.createComponent(CustomSettingsListComponent);
    const component = fixture.componentInstance;

    component.isLoading = false;
    component.items = items.map((name) => ({ name, id: name }) as ModuleSettings);
    component.settings = { ...state };

    component.ngOnInit();
    fixture.detectChanges();
    await fixture.whenStable();
    fixture.detectChanges();

    /* utility helpers returned to each individual test */
    return {
      initialState: state,
      component,
      fixture,

      click: async (action: string) => {
        if (action === 'disable-all') {
          await component.deactivateAllSettings();
        } else if (action === 'enable-all') {
          await component.activateAllSettings();
        }
        fixture.detectChanges();
        await fixture.whenStable();
        fixture.detectChanges();
      },

      expectSavedSettings: (expected: Record<string, boolean>) => {
        expect(saveSettingsSpy).toHaveBeenLastCalledWith(undefined, undefined, expected);
      },

      getCheckboxStates: () => {
        const buttons = fixture.debugElement.queryAll(By.css('.category-item'));
        return buttons.map((debugEl, index) => {
          const itemName = items[index];
          const isSelected = component.settings[itemName];

          return {
            settingsKey: itemName,
            checked: isSelected,
            toggle: async () => {
              await component.switchCheckbox({ name: itemName, id: itemName });
              fixture.detectChanges();
              await fixture.whenStable();
              fixture.detectChanges();
            },
          };
        });
      },
    };
  }
});
