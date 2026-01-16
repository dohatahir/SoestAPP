import { inject, Injectable, OnDestroy } from '@angular/core';
import { Keyboard } from '@capacitor/keyboard';
import { DeviceService } from '../device/device.service';

@Injectable()
export class KeyboardService implements OnDestroy {
  private readonly deviceService = inject(DeviceService);
  private keyboardOpen = false;

  get isKeyboardOpen(): boolean {
    return this.keyboardOpen;
  }

  async initialize() {
    await this.initKeyboardListener();
  }

  async ngOnDestroy() {
    if (DeviceService.isNativePlatform()) {
      await Keyboard.removeAllListeners();
    }
  }

  async hideKeyboard() {
    if (DeviceService.isNativePlatform()) {
      await Keyboard.hide();
    }
  }

  private async initKeyboardListener() {
    if (DeviceService.isNativePlatform()) {
      await Keyboard.addListener('keyboardWillShow', () => {
        this.keyboardOpen = true;
        document.body.classList.add('keyboard-open');
      });

      await Keyboard.addListener('keyboardWillHide', () => {
        this.keyboardOpen = false;
        document.body.classList.remove('keyboard-open');
      });
    }
  }
}
